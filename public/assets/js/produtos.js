'use strict';
/*
 * Listagem de produtos: filtros, paginação e diálogo de detalhes.
 * Os dados vêm de /api/produtos (atendidos por public/api/index.php → src/Controllers). A lista é recarregada
 * quando o categorias.js dispara o evento "categoria:alterada" (categoria cadastrada, editada ou desativada).
 */
(() => {
  const $ = id => document.getElementById(id),
    url = new URLSearchParams(location.search);
  // Caminho das imagens, vindo do data-img-url do <main>.
  const imgUrl = $('products-main').dataset.imgUrl;
  // Estado dos filtros e da página, lido da URL para manter a pesquisa ao recarregar.
  const state = {
    q: url.get('q') || '',
    status: url.get('status') || '',
    categoria: url.get('categoria') || '',
    // Ordem de cadastro: 'recentes' ou vazio (vazio = mais antigo → mais recente).
    ordem: url.get('ordem') === 'recentes' ? 'recentes' : '',
    page: Math.max(1, Number(url.get('page')) || 1),
    pages: 1,
  };
  // Máximo de unidades por "Ajustar estoque" (mesmo valor de Produto::LIMITE_AJUSTE_ESTOQUE no PHP).
  const LIMITE_AJUSTE = 1000;
  // Valores em reais; sem preço cadastrado mostra "—".
  const money = value =>
    value === null || value === undefined
      ? '—'
      : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value));
  // Valor digitado no formato brasileiro ("22.500,00", "R$ 22500") → "22500.00" para a API; null se inválido.
  // Sem isso, "22.500" seria lido pelo servidor como 22,5 (o ponto vira decimal quando não há vírgula).
  const parseMoney = text => {
    const limpo = String(text || '').replace(/[R$\s ]/g, '').replace(/\./g, '').replace(',', '.');
    return /^\d+(\.\d{1,2})?$/.test(limpo) ? Number(limpo).toFixed(2) : null;
  };
  // Data AAAA-MM-DD → DD/MM/AAAA.
  const dateBr = value => (/^\d{4}-\d{2}-\d{2}/.test(value || '') ? value.slice(0, 10).split('-').reverse().join('/') : '—');
  // Fornecedores ativos (GET /api/produtos/opcoes), buscados uma vez para o "Ajustar estoque".
  let supplierRequest = null;
  const loadSuppliers = () =>
    (supplierRequest ??= fetch(window.SGCB_API + 'produtos/opcoes', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => (Array.isArray(data.fornecedores) ? data.fornecedores : []))
      .catch(() => {
        supplierRequest = null; // tenta de novo na próxima abertura
        return [];
      }));
  $('product-search').value = state.q;
  $('product-status').value = state.status;
  $('product-order').value = state.ordem;
  // Linha única de aviso na tabela (carregando, vazio ou erro).
  function emptyRow(text) {
    const tr = document.createElement('tr'),
      td = document.createElement('td'),
      box = document.createElement('div'),
      img = document.createElement('img'),
      p = document.createElement('p');
    td.colSpan = 8;
    td.className = 'clients-empty';
    img.src = imgUrl + 'produtos/sem-produtos.svg';
    img.width = 32;
    img.height = 32;
    img.alt = '';
    p.textContent = text;
    box.append(img, p);
    td.append(box);
    tr.append(td);
    $('product-rows').replaceChildren(tr);
  }
  // Opções do filtro de categoria; mantém a categoria da URL mesmo se ela não vier na lista.
  function fillCategories(categories) {
    const select = $('product-category');
    select.replaceChildren(new Option('Todas as categorias', ''));
    categories.forEach(c => select.append(new Option(c.nome + (c.ativo ? '' : ' (inativa)'), String(c.id))));
    if (state.categoria && ![...select.options].some(o => o.value === state.categoria))
      select.append(new Option('Categoria #' + state.categoria, state.categoria));
    select.value = state.categoria;
  }
  // Uma linha por produto: nome + código, categoria, diária, estoque, status e botão "Ver produto".
  function renderRows(items) {
    if (!items.length) {
      emptyRow('Nenhum produto encontrado.');
      return;
    }
    $('product-rows').replaceChildren();
    items.forEach(product => {
      const tr = document.createElement('tr');
      [
        product.nome,
        product.categoria,
        money(product.diaria),
        product.total,
        product.disponivel,
        product.alugado,
      ].forEach((value, index) => {
        const td = document.createElement('td');
        td.textContent = String(value ?? '—');
        if (index === 0) {
          td.title = product.nome;
          const code = document.createElement('span');
          code.className = 'product-code';
          code.textContent = product.codigo;
          td.append(code);
        }
        if (index >= 3) td.className = 'stock-number';
        tr.append(td);
      });
      const status = document.createElement('td'),
        badge = document.createElement('span');
      badge.className = 'product-status-badge' + (product.ativo ? '' : ' inactive');
      badge.textContent = product.ativo ? 'Ativo' : 'Inativo';
      status.append(badge);
      const action = document.createElement('td'),
        button = document.createElement('button');
      button.type = 'button';
      button.className = 'view-client';
      button.textContent = 'Ver produto';
      button.setAttribute('aria-label', 'Ver produto ' + product.nome);
      button.addEventListener('click', () => showProduct(product.id));
      action.append(button);
      tr.append(status, action);
      $('product-rows').append(tr);
    });
  }
  // Até 5 números de página em volta da atual.
  function renderPages() {
    const box = $('page-numbers');
    box.replaceChildren();
    const start = Math.max(1, Math.min(state.page - 2, state.pages - 4));
    for (let p = start; p <= Math.min(state.pages, start + 4); p++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = p;
      button.setAttribute('aria-label', 'Página ' + p);
      if (p === state.page) {
        button.className = 'selected';
        button.setAttribute('aria-current', 'page');
        button.disabled = true;
      } else
        button.addEventListener('click', () => {
          state.page = p;
          loadProducts();
        });
      box.append(button);
    }
    $('previous-page').disabled = state.page <= 1;
    $('next-page').disabled = state.page >= state.pages;
  }
  // Busca na API; requisições antigas são canceladas e ignoradas (requestId).
  let activeController = null,
    requestId = 0,
    debounce;
  async function loadProducts() {
    const id = ++requestId;
    if (activeController) activeController.abort();
    const controller = (activeController = new AbortController()),
      timeout = setTimeout(() => controller.abort(), 15000);
    $('products-main').setAttribute('aria-busy', 'true');
    $('retry-products').disabled = true;
    $('previous-page').disabled = true;
    $('next-page').disabled = true;
    $('page-numbers')
      .querySelectorAll('button')
      .forEach(b => (b.disabled = true));
    try {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(state))
        if (key !== 'pages' && value !== '' && (key !== 'page' || value !== 1)) params.set(key, value);
      const response = await fetch(window.SGCB_API + 'produtos?' + params, {
        signal: controller.signal,
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        const problem = await response.json().catch(() => ({}));
        throw Error(problem.error || 'Não foi possível carregar os produtos.');
      }
      const data = await response.json();
      if (
        !Array.isArray(data.items) ||
        !Array.isArray(data.categories) ||
        !Number.isInteger(data.total) ||
        !Number.isInteger(data.pages) ||
        !Number.isInteger(data.page)
      )
        throw Error('O servidor retornou dados inválidos. Tente novamente.');
      if (id !== requestId) return;
      state.page = data.page;
      state.pages = data.pages;
      renderRows(data.items);
      fillCategories(data.categories);
      renderPages();
      $('page-summary').textContent = `${data.total} produto(s) • página ${state.page} de ${state.pages}`;
      $('products-notice').hidden = true;
      if (state.page === 1) params.delete('page');
      else params.set('page', state.page);
      const search = params.toString();
      history.replaceState(null, '', location.pathname + (search ? '?' + search : ''));
    } catch (error) {
      if (id !== requestId) return;
      emptyRow('Não foi possível carregar os produtos.');
      $('products-message').textContent =
        error.name === 'AbortError'
          ? 'A consulta demorou mais que o esperado. Tente novamente.'
          : error.message || 'Verifique a conexão com o banco e tente novamente.';
      $('products-notice').hidden = false;
      $('page-summary').textContent = 'Dados indisponíveis';
      $('page-numbers').replaceChildren();
    } finally {
      clearTimeout(timeout);
      if (id === requestId) {
        $('products-main').setAttribute('aria-busy', 'false');
        $('retry-products').disabled = false;
      }
    }
  }
  // Filtros: pesquisa com espera de 350 ms; seleções recarregam na hora.
  function readFilters() {
    state.q = $('product-search').value.trim();
    state.status = $('product-status').value;
    state.categoria = $('product-category').value;
    state.ordem = $('product-order').value;
    state.page = 1;
  }
  $('product-filters').addEventListener('submit', event => {
    event.preventDefault();
    clearTimeout(debounce);
    readFilters();
    loadProducts();
  });
  $('product-search').addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      readFilters();
      loadProducts();
    }, 350);
  });
  ['product-status', 'product-category', 'product-order'].forEach(id =>
    $(id).addEventListener('change', () => {
      clearTimeout(debounce);
      readFilters();
      loadProducts();
    })
  );
  $('clear-filters').addEventListener('click', () => {
    clearTimeout(debounce);
    $('product-filters').reset();
    Object.assign(state, { q: '', status: '', categoria: '', ordem: '', page: 1 });
    loadProducts();
    $('product-search').focus();
  });
  $('previous-page').addEventListener('click', () => {
    if (state.page > 1) {
      state.page--;
      loadProducts();
    }
  });
  $('next-page').addEventListener('click', () => {
    if (state.page < state.pages) {
      state.page++;
      loadProducts();
    }
  });
  $('retry-products').addEventListener('click', loadProducts);
  // Diálogo "Dados do produto": estoque por situação e preços por periodicidade.
  let detailRequest = 0,
    detailController;
  async function showProduct(id) {
    const current = ++detailRequest;
    if (detailController) detailController.abort();
    const controller = (detailController = new AbortController()),
      timeout = setTimeout(() => controller.abort(), 15000),
      container = $('product-detail');
    container.textContent = 'Carregando produto…';
    if (!$('product-dialog').open) $('product-dialog').showModal();
    try {
      const response = await fetch(window.SGCB_API + 'produtos/' + encodeURIComponent(id), {
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!response.ok) throw Error();
      const product = await response.json();
      if (current !== detailRequest || !$('product-dialog').open) return;
      container.replaceChildren();
      const dl = document.createElement('dl');
      dl.className = 'detail-grid';
      const fields = [
        ['Produto', product.nome],
        ['Código', product.codigo],
        ['Categoria', product.categoria],
        ['Status', product.ativo ? 'Ativo' : 'Inativo'],
        ['Total de unidades', product.total],
        ['Disponíveis', product.disponivel],
        ['Alugadas', product.alugado],
        ['Com reserva futura', product.reservado],
        ['Em manutenção', product.manutencao],
        ['Unidades inativas', product.inativa],
      ];
      const periods = { DIARIA: 'Diária', QUINZENAL: 'Quinzenal', MENSAL: 'Mensal' };
      (product.precos || []).forEach(p => fields.push([periods[p.periodicidade] || p.periodicidade, money(p.valor)]));
      fields.forEach(([label, value]) => {
        const div = document.createElement('div'),
          dt = document.createElement('dt'),
          dd = document.createElement('dd');
        dt.textContent = label;
        dd.textContent = String(value ?? '—');
        div.append(dt, dd);
        dl.append(div);
      });
      container.append(dl);
      // Origem dos contêineres: cada entrada de estoque com fornecedor, valor pago e quantidade.
      if (product.origens?.length) {
        const section = document.createElement('section'),
          title = document.createElement('h3'),
          table = document.createElement('table'),
          head = table.createTHead().insertRow(),
          body = table.createTBody();
        section.className = 'product-origins';
        title.textContent = 'Origem dos contêineres';
        ['Entrada', 'Compra', 'Fornecedor', 'Valor pago (cada)', 'Contêineres'].forEach(text => {
          const th = document.createElement('th');
          th.scope = 'col';
          th.textContent = text;
          head.append(th);
        });
        product.origens.forEach(o => {
          const row = body.insertRow();
          const qtd = o.ativas < o.quantidade ? `${o.quantidade} (${o.ativas} ativos)` : String(o.quantidade);
          // "Compra" = data da compra informada (opcional); sem ela, mostra "—".
          [dateBr(o.entrada), dateBr(o.data_compra), o.fornecedor || 'Não informado', money(o.valor_compra), qtd].forEach(
            text => (row.insertCell().textContent = text)
          );
        });
        section.append(title, table);
        container.append(section);
      }
      SGCBDisponibilidade.upcoming(container, id);
      if (!product.precos?.length) {
        const p = document.createElement('p');
        p.className = 'product-stock-note';
        p.textContent = 'Nenhum preço cadastrado.';
        container.append(p);
      }
      if (product.descricao) {
        const p = document.createElement('p');
        p.className = 'product-description';
        p.textContent = product.descricao;
        container.append(p);
      }
      const p = document.createElement('p');
      p.className = 'product-stock-note';
      // Texto alinhado à fórmula real (relatório de testes, "Disponível e reservado"): Disponível é o
      // estado de hoje; uma unidade com reserva futura segue no pátio e conta nos dois números.
      p.textContent =
        'Disponíveis = contêineres no pátio hoje. Uma unidade com reserva futura continua em Disponíveis até a entrega e também aparece em "Com reserva futura". Consulte a disponibilidade na página Contratos de Locação para conferir todo o período.';
      container.append(p);
      // Ações do produto (acoes.js). Depois de gravar, recarrega a lista e reabre os dados atualizados.
      const atualizar = () => {
        loadProducts();
        showProduct(id);
      };
      // Ajuste de estoque: + cria contêineres novos (códigos CÓDIGO-001, -002…); − tira do estoque
      // (ficam INATIVOS, com histórico) só unidades disponíveis e sem reserva. Confere e confirma antes de gravar.
      const ajuste = SGCBAcoes.formulario(
        container,
        'Ajustar estoque',
        [
          { nome: 'quantidade', rotulo: 'Unidades (+ entram, − saem)', tipo: 'number', placeholder: 'Ex.: 2 ou -1', obrigatorio: true },
          // Só na entrada: de quem os contêineres foram comprados (fornecedores do cadastro de Clientes) e quanto custou cada um.
          { nome: 'fornecedor_id', rotulo: 'Fornecedor (entrada)', tipo: 'select', opcoes: [['', 'Carregando fornecedores…']] },
          { nome: 'valor_compra', rotulo: 'Valor pago por contêiner (entrada)', placeholder: 'R$ 0,00' },
          { nome: 'data_compra', rotulo: 'Data da compra (opcional)', tipo: 'date' },
        ],
        'Aplicar',
        async dados => {
          const texto = String(dados.quantidade).trim();
          if (!/^[+-]?\d+$/.test(texto)) throw Error('Informe um número inteiro, sem vírgula. Ex.: 2 para incluir ou -1 para retirar.');
          const quantidade = Number(texto);
          if (!quantidade) throw Error('Informe quantas unidades entram (positivo) ou saem (negativo).');
          if (Math.abs(quantidade) > LIMITE_AJUSTE) throw Error(`Ajuste no máximo ${LIMITE_AJUSTE} unidades por vez.`);
          const n = Math.abs(quantidade);
          const plural = n === 1 ? 'contêiner' : 'contêineres';
          const envio = { quantidade };
          let pergunta;
          if (quantidade > 0) {
            // Entrada: fornecedor e valor pago são obrigatórios (o servidor confere de novo).
            if (!dados.fornecedor_id) throw Error('Selecione o fornecedor dos contêineres que entram.');
            const valor = parseMoney(dados.valor_compra);
            if (!valor || Number(valor) <= 0) throw Error('Informe o valor pago por contêiner. Ex.: 22.500,00');
            envio.fornecedor_id = Number(dados.fornecedor_id);
            envio.valor_compra = valor;
            if (dados.data_compra) envio.data_compra = dados.data_compra; // opcional
            const nomeFornecedor = campoFornecedor.selectedOptions[0]?.textContent || 'o fornecedor';
            pergunta = `Incluir ${n} ${plural} novo(s) em ${product.nome}, comprado(s) de ${nomeFornecedor} por ${money(valor)} cada? Eles entram como disponíveis, com códigos ${product.codigo}-NNN.`;
          } else {
            pergunta = `Retirar ${n} ${plural} de ${product.nome} do estoque? Saem só unidades disponíveis e sem reserva; elas ficam inativas e o histórico é mantido.`;
          }
          if (!confirm(pergunta)) return;
          await SGCBAcoes.executar('produtos/' + encodeURIComponent(id) + '/estoque', envio);
          atualizar();
        }
      );
      // Fornecedores no select (o primeiro item pede a escolha). Fornecedor e valor só valem para a entrada:
      // com quantidade negativa (retirada) os dois campos ficam desativados.
      const campoFornecedor = ajuste.querySelector('[name=fornecedor_id]'),
        campoValor = ajuste.querySelector('[name=valor_compra]'),
        campoData = ajuste.querySelector('[name=data_compra]');
      campoValor.inputMode = 'decimal';
      loadSuppliers().then(lista => {
        campoFornecedor.replaceChildren(new Option(lista.length ? 'Selecione o fornecedor' : 'Nenhum fornecedor ativo cadastrado', ''));
        lista.forEach(f => campoFornecedor.append(new Option(f.nome, f.id)));
      });
      const alternarOrigem = () => {
        const saida = /^\s*-/.test(ajuste.querySelector('[name=quantidade]').value);
        campoFornecedor.disabled = saida;
        campoValor.disabled = saida;
        campoData.disabled = saida;
      };
      ajuste.querySelector('[name=quantidade]').addEventListener('input', alternarOrigem);
      const campoQuantidade = ajuste.querySelector('[name=quantidade]');
      campoQuantidade.step = '1';
      campoQuantidade.min = String(-LIMITE_AJUSTE);
      campoQuantidade.max = String(LIMITE_AJUSTE);
      const ajuda = document.createElement('p');
      ajuda.className = 'product-stock-note';
      ajuda.textContent = `Ativas hoje: ${product.total - product.inativa}${product.maximo_estoque ? ` de no máximo ${product.maximo_estoque}` : ''}. Retirar só é possível com unidades disponíveis e sem reserva.`;
      ajuste.querySelector('h3').after(ajuda);
      SGCBAcoes.barra(container, [
        {
          texto: product.ativo ? 'Inativar' : 'Reativar',
          classe: product.ativo ? 'perigo' : '',
          confirmar: product.ativo ? 'Inativar ' + product.nome + '? Ele não poderá entrar em contratos novos.' : null,
          acao: async () => {
            await SGCBAcoes.executar('produtos/' + encodeURIComponent(id) + '/status');
            atualizar();
          },
        },
        { texto: 'Editar produto', classe: 'primaria', href: 'cadastro.php?id=' + encodeURIComponent(id) },
      ]);
    } catch (_) {
      if (current === detailRequest && $('product-dialog').open) {
        container.textContent = 'Não foi possível abrir o produto. ';
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'view-client';
        retry.textContent = 'Tentar novamente';
        retry.addEventListener('click', () => showProduct(id));
        container.append(retry);
      }
    } finally {
      clearTimeout(timeout);
    }
  }
  $('product-dialog').addEventListener('close', () => {
    detailRequest++;
    detailController?.abort();
  });
  // Categoria cadastrada, editada ou desativada no diálogo (categorias.js): mostra o aviso e recarrega os filtros.
  document.addEventListener('categoria:alterada', event => {
    $('category-success').textContent = event.detail.mensagem;
    $('category-success').hidden = false;
    loadProducts();
  });
  // Aviso de produto cadastrado, gravado no sessionStorage pelo cadastro-produto.js após salvar.
  try {
    const created = JSON.parse(sessionStorage.getItem('produto-criado') || 'null');
    if (created) {
      // "editado" vem da edição do produto (cadastro-produto.js com ?id=).
      // "entrada" vem do Novo produto com um modelo já existente (contêineres incluídos nesse modelo).
      $('category-success').textContent = created.editado
        ? 'Produto “' + created.nome + '” atualizado com sucesso.'
        : created.entrada
          ? 'Entrada registrada: ' + created.unidades + ' contêiner(es) incluído(s) em “' + created.nome + '”.'
          : 'Produto “' + created.nome + '” cadastrado com sucesso. ' + created.unidades + ' unidade(s) criada(s).';
      $('category-success').hidden = false;
      sessionStorage.removeItem('produto-criado');
    }
  } catch (_) {
    sessionStorage.removeItem('produto-criado');
  }
  loadProducts();
})();
