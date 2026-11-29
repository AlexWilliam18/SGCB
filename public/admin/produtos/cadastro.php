<?php
/**
 * Cadastro de produto: dados, informações de compra, valores de locação, estoque e limites.
 * Com ?id=3 abre em modo edição (cadastro-produto.js carrega o produto e salva em /api/produtos/3).
 */

require __DIR__ . '/../../../src/bootstrap.php';

Autenticacao::exigirLogin();

$titulo       = 'Novo produto';
$css          = ['dashboard.css', 'cadastro-produto.css'];
$js           = ['painel.js', 'descartar.js', 'validacao.js', 'cadastro-produto.js'];
$fontesExtras = ['Inter:wght@400;600;700'];   // usada nos campos do formulário
$classeBody   = 'product-form-page';           // ajustes de layout do cadastro-produto.css
$paginaAtual  = 'produtos';                    // o cadastro pertence ao módulo Produtos no menu

// Caminhos já escapados; a URL da listagem também vai para o JS via data-*.
$img      = htmlspecialchars(BASE_URL . 'assets/img/');
$urlLista = htmlspecialchars(BASE_URL . 'admin/produtos/index.php');

require __DIR__ . '/../../../includes/head.php';
?>
  <a class="skip-link" href="#product-main">Ir para o formulário</a>
<?php require __DIR__ . '/../../../includes/nav.php'; ?>
  <div class="workspace">
    <header class="page-header"><button class="menu-toggle" id="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-sidebar" aria-label="Abrir menu"><span></span><span></span><span></span></button><div class="page-heading"><h1>Cadastro de produto</h1><p>Inclua ou edite os produtos disponíveis</p></div><div class="date-pill"><img src="<?= $icones ?>calendario.svg" alt="" width="13" height="13"><time id="today"></time></div></header>
    <main class="product-main" id="product-main" data-lista-url="<?= $urlLista ?>" tabindex="-1">
      <div class="product-intro"><div><h2>Novo produto</h2><p>Cadastre contêineres e outros itens disponíveis para locação.</p></div><a class="outline-button" href="<?= $urlLista ?>"><img class="icone" src="<?= $icones ?>voltar.svg" alt="" width="16" height="16">Voltar</a></div>
      <!-- Aviso de erro/configuração (cadastro-produto.js), com "Tentar novamente" para recarregar as opções -->
      <div class="data-notice" id="form-notice" role="status" hidden><p id="form-message"></p><button type="button" id="retry-options">Tentar novamente</button></div>
      <form id="product-form" novalidate>
        <div class="product-card">
          <!-- 1. Dados do produto: as categorias vêm da API -->
          <section class="form-section product-data" aria-labelledby="data-title"><h3 id="data-title">Dados do produto</h3><div class="data-grid">
            <div class="field field-nome"><label for="nome">Nome *</label><input id="nome" name="nome" type="text" placeholder="Ex.: Contêiner Modelo B (2,50 m)" required maxlength="200" autocomplete="off"><p class="field-error" id="error-nome" hidden></p></div>
            <!-- Código: escolhe um modelo já cadastrado (dá entrada em mais contêineres dele, com os dados e preços do modelo)
                 ou "Novo modelo" e digita o código. Os modelos vêm de /api/produtos/opcoes (cadastro-produto.js). -->
            <div class="field field-codigo"><label for="modelo_existente">Código *</label><div class="select-control model-select"><select id="modelo_existente" aria-describedby="hint-modelo"><option value="">Novo modelo (digitar código)</option></select><img class="icone icone--seta" src="<?= $icones ?>seta-baixo.svg" alt="" width="10" height="6"></div><input id="codigo" name="codigo" type="text" placeholder="Ex.: CB-D" required maxlength="40" autocomplete="off" aria-label="Código do novo modelo"><p class="hint" id="hint-modelo">Escolha um código existente (ex.: CB-A) para incluir mais contêineres dele.</p><p class="field-error" id="error-codigo" hidden></p></div>
            <div class="field field-categoria_id"><label for="categoria_id">Categoria *</label><div class="select-control"><select id="categoria_id" name="categoria_id" required><option value="">Selecione a categoria</option></select><img class="icone icone--seta" src="<?= $icones ?>seta-baixo.svg" alt="" width="10" height="6"></div><p class="field-error" id="error-categoria_id" hidden></p></div>
            <div class="field description-field"><label for="descricao">Descrição</label><div class="textarea-control"><textarea id="descricao" name="descricao" maxlength="500" placeholder="Ex.: Modelo B: contêiner de 2,50 m de comprimento, 1,50 m de largura e 2,20 m de altura, com instalação elétrica, iluminação e porta com fechadura. O uso (escritório, almoxarifado...) é definido no contrato." aria-describedby="description-count"></textarea><span id="description-count">0/500</span></div><p class="field-error" id="error-descricao" hidden></p></div>
          </div><p class="model-notice" id="model-notice" role="status" hidden></p></section>
          <!-- 2. Informações de compra: os fornecedores vêm da API (cadastros do tipo fornecedor em Clientes) -->
          <section class="form-section purchase-section" aria-labelledby="purchase-title"><h3 id="purchase-title">Informações de compra</h3><div class="purchase-grid">
            <div class="field field-fornecedor_id"><label for="fornecedor_id">Fornecedor dos contêineres *</label><div class="select-control"><select id="fornecedor_id" name="fornecedor_id" required><option value="">Selecione o fornecedor</option></select><img class="icone icone--seta" src="<?= $icones ?>seta-baixo.svg" alt="" width="10" height="6"></div><p class="field-error" id="error-fornecedor_id" hidden></p></div>
            <div class="field field-valor_total_bem"><label for="valor_total_bem">Valor total do bem *</label><input id="valor_total_bem" name="valor_total_bem" type="text" placeholder="R$ 0,00" required inputmode="numeric" maxlength="24" data-money><p class="field-error" id="error-valor_total_bem" hidden></p></div>
            <!-- Data da compra: opcional (fica gravada em cada contêiner que entra; não aparece na edição) -->
            <div class="field field-data_compra"><label for="data_compra">Data da compra</label><input id="data_compra" name="data_compra" type="date" min="2000-01-01" max="9999-12-31" aria-describedby="hint-data_compra"><p class="hint" id="hint-data_compra">Opcional.</p><p class="field-error" id="error-data_compra" hidden></p></div>
          </div></section>
          <!-- 3. Valores de locação por período (campos data-money são formatados em R$ pelo JS) -->
          <section class="form-section rental-section" aria-labelledby="rental-title"><h3 id="rental-title">Valores de locação</h3><p class="section-hint">Defina os valores conforme o período de cobrança.</p><div class="rental-grid">
            <div class="field field-diaria"><label for="diaria">Valor da diária *</label><input id="diaria" name="diaria" type="text" placeholder="R$ 0,00" required inputmode="numeric" maxlength="24" data-money><p class="field-error" id="error-diaria" hidden></p></div>
            <div class="field field-quinzenal"><label for="quinzenal">Valor quinzenal *</label><input id="quinzenal" name="quinzenal" type="text" placeholder="R$ 0,00" required inputmode="numeric" maxlength="24" data-money><p class="field-error" id="error-quinzenal" hidden></p></div>
            <div class="field field-mensal"><label for="mensal">Valor mensal *</label><input id="mensal" name="mensal" type="text" placeholder="R$ 0,00" required inputmode="numeric" maxlength="24" data-money><p class="field-error" id="error-mensal" hidden></p></div>
          </div><div class="price-example"><p><strong>Exemplo:</strong> Diária R$ 200 • Quinzenal R$ 1.800 • Mensal R$ 3.000</p><p>Os valores maiores de período podem ser promocionais e não precisam ser apenas a multiplicação da diária.</p></div></section>
          <!-- 4. Estoque e limites: a quantidade inicial gera as unidades físicas no back-end -->
          <section class="form-section stock-section" aria-labelledby="stock-title"><h3 id="stock-title">Estoque e limites</h3><div class="stock-grid">
            <div class="field field-quantidade"><label for="quantidade">Quantidade inicial de unidades *</label><input id="quantidade" name="quantidade" type="number" value="1" required min="1" max="1000" step="1" aria-describedby="hint-quantidade"><p class="hint" id="hint-quantidade">O sistema irá gerar automaticamente as unidades físicas.</p><p class="field-error" id="error-quantidade" hidden></p></div>
            <div class="field field-estado_operacional"><label for="estado_operacional">Status inicial das unidades *</label><div class="select-control"><select id="estado_operacional" name="estado_operacional" required><option value="DISPONIVEL">Disponível</option><option value="MANUTENCAO">Em manutenção</option><option value="INATIVA">Inativa</option></select><img class="icone icone--seta" src="<?= $icones ?>seta-baixo.svg" alt="" width="10" height="6"></div><p class="field-error" id="error-estado_operacional" hidden></p></div>
            <div class="field field-limite_inicial"><label for="limite_inicial">Limite inicial *</label><input id="limite_inicial" name="limite_inicial" type="number" value="0" required min="0" max="4294967295" step="1" aria-describedby="hint-limite_inicial"><p class="hint" id="hint-limite_inicial">Quantidade mínima para alerta de estoque.</p><p class="field-error" id="error-limite_inicial" hidden></p></div>
            <div class="field field-limite_maximo"><label for="limite_maximo">Limite máximo *</label><input id="limite_maximo" name="limite_maximo" type="number" value="0" required min="0" max="4294967295" step="1" aria-describedby="hint-limite_maximo"><p class="hint" id="hint-limite_maximo">Quantidade máxima recomendada em estoque.</p><p class="field-error" id="error-limite_maximo" hidden></p></div>
            <div class="field field-maximo_estoque"><label for="maximo_estoque">Máximo de estoque *</label><input id="maximo_estoque" name="maximo_estoque" type="number" value="0" required min="0" max="4294967295" step="1" aria-describedby="hint-maximo_estoque"><p class="hint" id="hint-maximo_estoque">Quantidade máxima permitida no sistema.</p><p class="field-error" id="error-maximo_estoque" hidden></p></div>
          </div></section>
        </div>
        <footer class="form-actions"><a class="outline-button" href="<?= $urlLista ?>">Cancelar</a><button class="save-product" type="submit" id="save-product" disabled>Salvar produto</button></footer>
      </form>
    </main>
  </div>
<?php require __DIR__ . '/../../../includes/dialogo-descartar.php'; ?>
<?php require __DIR__ . '/../../../includes/footer.php'; ?>
