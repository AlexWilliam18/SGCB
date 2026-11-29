'use strict';
/*
 * Cadastro de produto: carrega categorias/fornecedores, valida, formata valores em R$ e
 * avisa sobre alterações não salvas. As opções vêm de /api/produtos/opcoes e o salvamento
 * faz POST em /api/produtos (atendidos por public/api/index.php → src/Controllers).
 */
(() => {
  // URL da listagem de produtos, vinda do data-lista-url do <main>.
  const listaUrl = document.getElementById('product-main').dataset.listaUrl;
  const $ = id => document.getElementById(id),
    form = $('product-form'),
    fields = () => form.querySelectorAll('input,select,textarea');
  // Edição: cadastro.php?id=3 abre o produto 3 preenchido e salva em POST /api/produtos/3.
  const editParam = new URLSearchParams(location.search).get('id'),
    editId = /^\d+$/.test(editParam || '') ? editParam : null,
    saveLabel = editId ? 'Salvar alterações' : 'Salvar produto';
  let loaded = !editId, // na edição, só libera o Salvar depois de carregar o produto
    csrf = '',
    ready = false, // opções carregadas e usuário responsável configurado
    busy = false, // salvamento em andamento
    dirty = false, // há dados digitados ainda não salvos
    leaving = false; // saída já confirmada (não pergunta de novo)

  // Aviso no topo do formulário; "retry" mostra o botão "Tentar novamente".
  function notice(text, retry = false) {
    $('form-message').textContent = text;
    $('form-notice').hidden = false;
    $('retry-options').hidden = !retry;
  }
  function updateSave() {
    $('save-product').disabled = !ready || busy || !loaded;
  }

  // Modo edição: textos da tela e campos que só existem no cadastro novo.
  if (editId) {
    document.querySelector('.product-intro h2').textContent = 'Editar produto';
    document.querySelector('.product-intro p').textContent = 'Altere os dados, os preços e os limites do produto.';
    $('save-product').textContent = saveLabel;
    document.title = document.title.replace('Novo produto', 'Editar produto');
    // Quantidade e status inicial geram as unidades só no cadastro; na edição o estoque muda por "Ajustar estoque".
    ['quantidade', 'estado_operacional'].forEach(name => {
      $(name).required = false;
      $(name).closest('.field').hidden = true;
    });
    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.textContent = 'Para incluir ou retirar contêineres, use "Ajustar estoque" nos dados do produto (tela de Produtos).';
    document.querySelector('.stock-grid').before(hint);
    // Na edição não se escolhe modelo (o código é o do próprio produto) nem se informa data de compra
    // (ela é de cada entrada de contêineres, não do produto).
    $('modelo_existente').closest('.select-control').hidden = true;
    $('hint-modelo').hidden = true;
    $('data_compra').closest('.field').hidden = true;
  }

  // ---------------------------------------------------------------------------
  // Modelo existente (só no cadastro novo): escolher um código já cadastrado (ex.: CB-A) puxa nome,
  // categoria, descrição, preços e limites do modelo e trava esses campos. A pessoa informa só o
  // fornecedor, o valor pago, a quantidade, o status e a data da compra (opcional), e o Salvar dá
  // entrada nos contêineres desse modelo (POST /api/produtos/{id}/estoque) em vez de criar outro produto.
  // ---------------------------------------------------------------------------
  let modeloId = null; // id do modelo escolhido; null = novo modelo
  const travados = ['nome', 'descricao', 'diaria', 'quinzenal', 'mensal', 'limite_inicial', 'limite_maximo', 'maximo_estoque'];
  // Textos originais dos rótulos que mudam no modo "modelo existente".
  const rotulo = id => form.querySelector(`label[for="${id}"]`);
  const textosOriginais = {
    valor: rotulo('valor_total_bem').textContent,
    quantidade: rotulo('quantidade').textContent,
    dicaQuantidade: $('hint-quantidade').textContent,
  };

  // Trava (ou destrava) os campos que vêm do modelo. Chamado de novo depois de salvar, porque o
  // envio desativa e reativa todos os campos do formulário.
  function aplicarTrava() {
    const travar = modeloId !== null;
    travados.forEach(id => ($(id).readOnly = travar));
    $('categoria_id').disabled = travar;
    $('codigo').hidden = travar;
  }

  async function escolherModelo(id) {
    if (!id) {
      // Volta para "Novo modelo": destrava e limpa os dados que vieram do modelo.
      modeloId = null;
      aplicarTrava();
      travados.forEach(campo => ($(campo).value = ['limite_inicial', 'limite_maximo', 'maximo_estoque'].includes(campo) ? '0' : ''));
      $('codigo').value = '';
      $('description-count').textContent = '0/500';
      rotulo('valor_total_bem').textContent = textosOriginais.valor;
      rotulo('quantidade').textContent = textosOriginais.quantidade;
      $('hint-quantidade').textContent = textosOriginais.dicaQuantidade;
      $('model-notice').hidden = true;
      $('save-product').textContent = saveLabel;
      return;
    }
    // Busca o modelo (GET /api/produtos/{id}) e preenche os campos com o padrão dele.
    const response = await fetch(window.SGCB_API + 'produtos/' + encodeURIComponent(id), { cache: 'no-store' });
    const product = await readJson(response);
    if (!response.ok || !product) {
      notice(product?.error || 'Não foi possível carregar o modelo escolhido.');
      $('modelo_existente').value = '';
      return;
    }
    modeloId = String(product.id);
    $('nome').value = product.nome || '';
    $('codigo').value = product.codigo || '';
    $('descricao').value = product.descricao || '';
    $('description-count').textContent = $('descricao').value.length + '/500';
    selectValue('categoria_id', product.categoria_id, product.categoria);
    const fieldsByPeriod = { DIARIA: 'diaria', QUINZENAL: 'quinzenal', MENSAL: 'mensal' };
    (product.precos || []).forEach(price => {
      if (fieldsByPeriod[price.periodicidade]) $(fieldsByPeriod[price.periodicidade]).value = money(price.valor);
    });
    ['limite_inicial', 'limite_maximo', 'maximo_estoque'].forEach(name => ($(name).value = product[name] ?? 0));
    // Fornecedor e valor pago são desta compra: começam vazios para a pessoa informar.
    $('fornecedor_id').value = '';
    $('valor_total_bem').value = '';
    rotulo('valor_total_bem').textContent = 'Valor pago por contêiner *';
    rotulo('quantidade').textContent = 'Quantidade de contêineres comprados *';
    $('hint-quantidade').textContent = `Eles entram com os códigos ${product.codigo}-NNN.`;
    const ativos = product.total - product.inativa;
    $('model-notice').textContent =
      `Entrada de contêineres no modelo ${product.codigo} (${ativos} ativo(s) hoje` +
      (product.maximo_estoque ? `, máximo ${product.maximo_estoque}` : '') +
      '). Nome, descrição, preços e limites são os do modelo e não mudam aqui; para alterá-los, use "Editar produto".';
    $('model-notice').hidden = false;
    $('save-product').textContent = 'Salvar entrada';
    aplicarTrava();
  }
  $('modelo_existente').addEventListener('change', event => escolherModelo(event.target.value));

  // Valor numérico → "R$ 1.234,56" (mesmo formato do blur dos campos de dinheiro).
  const money = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value) || 0);

  // Seleciona o valor no select; se a opção não existir (fornecedor inativo), cria a opção.
  // Categoria inativa já vem na lista desabilitada: a do próprio produto é liberada para continuar
  // selecionada (e ser enviada no salvar); as outras inativas seguem sem poder ser escolhidas.
  // Categoria e fornecedor que o produto em edição já tem ({ value, label }), mesmo que inativos.
  const vinculoAtual = {};
  function selectValue(id, value, label) {
    if (!value) return;
    const select = $(id);
    let option = [...select.options].find(item => item.value === String(value));
    if (!option) select.append((option = new Option((label || '#' + value) + ' (inativo)', String(value))));
    option.disabled = false;
    select.value = String(value);
  }

  // Edição: busca o produto (GET /api/produtos/{id}) e preenche o formulário.
  async function loadRecord() {
    const response = await fetch(window.SGCB_API + 'produtos/' + encodeURIComponent(editId), { cache: 'no-store' });
    const product = await readJson(response);
    if (!response.ok || !product) throw Error(product?.error || 'Não foi possível carregar o produto para edição.');

    $('nome').value = product.nome || '';
    $('codigo').value = product.codigo || '';
    $('descricao').value = product.descricao || '';
    $('description-count').textContent = $('descricao').value.length + '/500';
    // Guarda o vínculo atual: se as opções forem recarregadas ("Tentar novamente"), ele é mantido.
    vinculoAtual.categoria_id = { value: product.categoria_id, label: product.categoria };
    vinculoAtual.fornecedor_id = { value: product.fornecedor_id, label: product.fornecedor };
    selectValue('categoria_id', product.categoria_id, product.categoria);
    selectValue('fornecedor_id', product.fornecedor_id, product.fornecedor);
    $('valor_total_bem').value = money(product.valor_total_bem);
    // Preços por periodicidade → campos diaria, quinzenal e mensal.
    const fieldsByPeriod = { DIARIA: 'diaria', QUINZENAL: 'quinzenal', MENSAL: 'mensal' };
    (product.precos || []).forEach(price => {
      if (fieldsByPeriod[price.periodicidade]) $(fieldsByPeriod[price.periodicidade]).value = money(price.valor);
    });
    ['limite_inicial', 'limite_maximo', 'maximo_estoque'].forEach(name => ($(name).value = product[name] ?? 0));
    loaded = true;
    dirty = false;
  }

  // Preenche um select com os itens da API, mantendo a opção já escolhida.
  // Item com ativo === false (categoria inativa) aparece com "(inativa)" e desabilitado: visível, mas não selecionável.
  // Na categoria, pré-seleciona "Contêiner" (se ativa) quando o usuário ainda não mexeu no formulário.
  function fill(id, items, placeholder) {
    const select = $(id),
      previous = select.value;
    select.replaceChildren(new Option(placeholder, ''));
    items.forEach(item => {
      const option = new Option(item.nome + (item.ativo === false ? ' (inativa)' : ''), String(item.id));
      option.disabled = item.ativo === false;
      select.append(option);
    });
    const atual = vinculoAtual[id];
    if (previous && [...select.options].some(option => option.value === previous && !option.disabled)) select.value = previous;
    // Edição: a categoria/fornecedor atual continua selecionável mesmo inativo (o servidor aceita mantê-lo).
    else if (atual && (!previous || previous === String(atual.value))) selectValue(id, atual.value, atual.label);
    else if (id === 'categoria_id' && !dirty && !editId) {
      const container = items.find(item => item.ativo !== false && item.nome.toLocaleLowerCase('pt-BR') === 'contêiner');
      if (container) select.value = String(container.id);
    }
  }

  // Lê o corpo da resposta como JSON. Se o servidor devolver HTML (ex.: página 404 enquanto a
  // API não existe), retorna null em vez de deixar o erro "Unexpected token '<'" chegar à tela.
  function readJson(response) {
    return response.json().catch(() => null);
  }

  // Busca categorias, fornecedores e o token CSRF. Só libera o "Salvar" se houver
  // usuário responsável, pelo menos uma categoria e um fornecedor ativos.
  async function loadOptions() {
    const controller = new AbortController(),
      timeout = setTimeout(() => controller.abort(), 15000);
    ready = false;
    updateSave();
    $('retry-options').disabled = true;
    try {
      const response = await fetch(window.SGCB_API + 'produtos/opcoes', { cache: 'no-store', signal: controller.signal });
      const data = await readJson(response);
      if (!response.ok || !data)
        throw Error(data?.error || 'Não foi possível carregar as opções. Verifique a conexão com o banco e tente novamente.');
      if (!Array.isArray(data.categorias) || !Array.isArray(data.fornecedores) || !data.csrf_token)
        throw Error('O servidor retornou opções inválidas.');
      csrf = data.csrf_token;
      fill('categoria_id', data.categorias, 'Selecione a categoria');
      fill('fornecedor_id', data.fornecedores, 'Selecione o fornecedor');
      // Códigos dos modelos já cadastrados (ex.: "CB-A — Contêiner Modelo A (2,00 m)"), mantendo a escolha atual.
      if (Array.isArray(data.modelos)) {
        const escolhido = $('modelo_existente').value;
        $('modelo_existente').replaceChildren(new Option('Novo modelo (digitar código)', ''));
        data.modelos.forEach(m => $('modelo_existente').append(new Option(`${m.codigo} — ${m.nome}`, String(m.id))));
        $('modelo_existente').value = escolhido;
      }
      const activeCategories = data.categorias.filter(category => category.ativo !== false).length;
      // Cadastro novo precisa de categoria e fornecedor ativos para escolher. Na edição não: o produto
      // já tem os seus e o servidor aceita mantê-los mesmo inativos (achado A06), então o Salvar
      // não pode ficar travado só porque não sobrou outra categoria/fornecedor ativo.
      const temOpcoes = editId || (activeCategories && data.fornecedores.length);
      ready = Boolean(data.responsavel_configurado && temOpcoes);
      if (!data.responsavel_configurado)
        notice('Configure um usuário responsável ativo no servidor para salvar produtos.', true);
      else if (!editId && !activeCategories) notice('Cadastre uma categoria ativa na tela de Produtos para continuar.', true);
      else if (!editId && !data.fornecedores.length)
        notice('Cadastre um fornecedor ativo em Clientes e fornecedores para continuar.', true);
      else $('form-notice').hidden = true;
      // Edição: com as opções prontas, carrega o produto (uma vez só).
      if (editId && !loaded) await loadRecord();
    } catch (error) {
      notice(
        error.name === 'AbortError'
          ? 'A consulta demorou mais que o esperado. Tente novamente.'
          : error.message || 'Não foi possível carregar as opções.',
        true
      );
    } finally {
      clearTimeout(timeout);
      updateSave();
      $('retry-options').disabled = false;
    }
  }

  // Erros por campo: aria-invalid + mensagem abaixo do campo. O aria-describedby original
  // (dica ou contador) fica guardado em data-describedby para ser restaurado depois.
  function clearErrors() {
    form.querySelectorAll('[aria-invalid]').forEach(el => {
      el.removeAttribute('aria-invalid');
      if (el.dataset.describedby) el.setAttribute('aria-describedby', el.dataset.describedby);
      else el.removeAttribute('aria-describedby');
    });
    form.querySelectorAll('.field-error').forEach(el => {
      el.hidden = true;
      el.textContent = '';
    });
  }
  function fieldError(name, text) {
    const input = $(name),
      output = $('error-' + name);
    if (!input || !output) return;
    input.dataset.describedby ??= input.getAttribute('aria-describedby') || '';
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', (output.id + ' ' + input.dataset.describedby).trim());
    output.textContent = text;
    output.hidden = false;
  }

  // Converte "R$ 1.234,56", "1234,5" ou "1234.56" para "1234.56" (formato enviado à API).
  // Retorna null se o valor não for um número monetário válido.
  function decimal(value) {
    let text = value.trim().replace(/^R\$\s*/, '').replace(/\s/g, '');
    if (text.includes(',')) {
      if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+),\d{1,2}$/.test(text)) return null;
      text = text.replace(/\./g, '').replace(',', '.');
    }
    if (!/^\d{1,12}(?:\.\d{1,2})?$/.test(text)) return null;
    return Number(text).toFixed(2);
  }

  // Campos de valor formatam a cada número digitado: 5 → R$ 0,05 … 150000 → R$ 1.500,00 (validacao.js).
  // vazioPermitido: campo obrigatório que ficou vazio continua vazio, para o Salvar acusar "Preencha".
  form.querySelectorAll('[data-money]').forEach(input =>
    window.Validacao.ligarMoeda(input, { comReais: true, vazioPermitido: true })
  );

  // Qualquer alteração marca o formulário como "sujo"; o contador da descrição é atualizado.
  form.addEventListener('input', () => {
    dirty = true;
    $('description-count').textContent = $('descricao').value.length + '/500';
  });
  form.addEventListener('change', () => {
    dirty = true;
  });

  // Salvar: valida no navegador, converte os valores e envia para a API.
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || !ready) return;
    clearErrors();
    const data = Object.fromEntries(new FormData(form));
    fields().forEach(input => {
      if (!input.checkValidity() || (input.required && !input.value.trim()))
        fieldError(input.name, input.validationMessage || 'Preencha este campo.');
    });
    form.querySelectorAll('[data-money]').forEach(input => {
      const value = decimal(input.value);
      if (value === null) fieldError(input.name, 'Informe um valor monetário válido.');
      else data[input.name] = value;
    });
    // Regras entre campos (0 = sem limite): inicial ≤ máximo e tudo cabe no máximo de estoque.
    const low = Number(data.limite_inicial),
      high = Number(data.limite_maximo),
      cap = Number(data.maximo_estoque);
    if (high && low > high) fieldError('limite_maximo', 'O limite máximo deve ser maior ou igual ao limite inicial.');
    // No modelo existente o teto considera os contêineres que ele já tem: o servidor confere.
    if (!modeloId && cap && (low > cap || high > cap || (!editId && Number(data.quantidade) > cap)))
      fieldError('maximo_estoque', 'O máximo de estoque deve comportar os limites e a quantidade inicial.');
    // Data da compra (opcional) não pode ser depois de hoje (o servidor confere de novo).
    const hoje = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    if (data.data_compra && data.data_compra > hoje) fieldError('data_compra', 'A data da compra não pode ser depois de hoje.');
    const firstInvalid = form.querySelector('[aria-invalid=true]');
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    busy = true;
    updateSave();
    $('save-product').textContent = 'Salvando…';
    form.setAttribute('aria-busy', 'true');
    fields().forEach(el => (el.disabled = true));
    const controller = new AbortController(),
      timeout = setTimeout(() => controller.abort(), 30000);
    try {
      // Cadastro novo: POST produtos; edição: POST produtos/{id};
      // modelo existente: entrada de contêineres em POST produtos/{id}/estoque (fornecedor, valor pago e data da compra).
      const rota = modeloId
        ? 'produtos/' + encodeURIComponent(modeloId) + '/estoque'
        : editId
          ? 'produtos/' + encodeURIComponent(editId)
          : 'produtos';
      const corpo = modeloId
        ? {
            quantidade: Number(data.quantidade),
            fornecedor_id: data.fornecedor_id,
            valor_compra: data.valor_total_bem,
            data_compra: data.data_compra,
            estado_operacional: data.estado_operacional,
          }
        : data;
      const response = await fetch(window.SGCB_API + rota, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify(corpo),
        signal: controller.signal,
      });
      const result = (await readJson(response)) || {};
      if (!response.ok) {
        // A API pode devolver erros por campo em "fields"; 403 = token CSRF inválido/expirado.
        // Na entrada em modelo existente o servidor chama o valor pago de "valor_compra": o campo da tela é valor_total_bem.
        Object.entries(result.fields || {}).forEach(([key, value]) => fieldError(key === 'valor_compra' ? 'valor_total_bem' : key, value));
        if (response.status === 403) ready = false;
        throw Error(result.error || 'Não foi possível salvar o produto.');
      }
      // Resposta 2xx sem JSON: não dá para confirmar o cadastro (cai no aviso do catch).
      if (!result.nome) throw Error();
      // Sucesso: grava o aviso que a listagem (produtos.js) mostra e volta para ela.
      dirty = false;
      leaving = true;
      try {
        sessionStorage.setItem(
          'produto-criado',
          JSON.stringify({
            nome: result.nome,
            // A entrada em modelo existente devolve "afetadas"; o cadastro novo, "unidades_criadas".
            unidades: modeloId ? result.afetadas : result.unidades_criadas,
            editado: Boolean(editId),
            entrada: Boolean(modeloId),
          })
        );
      } catch (_) {
        /* O cadastro já foi confirmado pelo servidor; só o aviso na listagem não aparece. */
      }
      location.assign(listaUrl);
    } catch (error) {
      notice(
        error.name === 'AbortError'
          ? 'Não foi possível confirmar o salvamento. Consulte a lista de produtos antes de reenviar.'
          : error.message || 'Não foi possível confirmar o salvamento. Consulte a lista antes de reenviar.',
        !ready
      );
    } finally {
      clearTimeout(timeout);
      busy = false;
      form.removeAttribute('aria-busy');
      fields().forEach(el => (el.disabled = false));
      aplicarTrava(); // a categoria volta a ficar travada no modo "modelo existente"
      $('save-product').textContent = modeloId ? 'Salvar entrada' : saveLabel;
      updateSave();
      const invalid = form.querySelector('[aria-invalid=true]');
      if (invalid) invalid.focus();
      else if (!leaving) $('form-notice').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  });

  // Links da página (menu, Voltar, Cancelar, Sair): com dados não salvos, pergunta antes de sair.
  document.querySelectorAll('a[href]').forEach(link =>
    link.addEventListener('click', event => {
      if (busy) {
        event.preventDefault();
        return;
      }
      if (!dirty || leaving || event.ctrlKey || event.metaKey || event.shiftKey || link.getAttribute('href').startsWith('#'))
        return;
      event.preventDefault();
      // Diálogo padrão (descartar.js): "Descartar e sair" marca a saída como confirmada.
      SgcbDescartar.abrir(link.href, () => (leaving = true));
    })
  );
  // Fechar a aba ou recarregar com dados não salvos: confirmação nativa do navegador.
  window.addEventListener('beforeunload', event => {
    if ((dirty || busy) && !leaving) {
      event.preventDefault();
      event.returnValue = '';
    }
  });

  $('retry-options').addEventListener('click', loadOptions);
  loadOptions();
})();
