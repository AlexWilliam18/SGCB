<?php
/**
 * Cadastro de manutenção: contêiner (unidade física), tipo, prioridade, data prevista,
 * responsável e descrição.
 * Por enquanto só front-end: as opções e o salvamento dependem de
 * /api/manutencoes/opcoes e /api/manutencoes, que virão na etapa de back-end.
 */

require __DIR__ . '/../../../src/bootstrap.php';

Autenticacao::exigirLogin();

$titulo      = 'Nova manutenção';
$css         = ['dashboard.css', 'cadastro-manutencao.css'];
$js          = ['painel.js', 'descartar.js', 'cadastro-manutencao.js'];
$classeBody  = 'maintenance-form-page';   // ajustes de layout do cadastro-manutencao.css
$paginaAtual = 'manutencoes';             // o cadastro pertence ao módulo Manutenções no menu

// Caminhos já escapados; a URL da listagem também vai para o JS via data-*.
$img      = htmlspecialchars(BASE_URL . 'assets/img/');
$urlLista = htmlspecialchars(BASE_URL . 'admin/manutencoes/index.php');

require __DIR__ . '/../../../includes/head.php';
?>
  <a class="skip-link" href="#maintenance-main">Ir para o formulário</a>
<?php require __DIR__ . '/../../../includes/nav.php'; ?>
  <div class="workspace">
    <header class="page-header"><button class="menu-toggle" id="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-sidebar" aria-label="Abrir menu"><span></span><span></span><span></span></button><div class="page-heading"><h1>Cadastro de Manutenções</h1><p>Inclua ou edite as manutenções disponíveis</p></div><div class="date-pill"><img src="<?= $icones ?>calendario.svg" alt="" width="13" height="13"><time id="today"></time></div></header>
    <main class="maintenance-main" id="maintenance-main" data-lista-url="<?= $urlLista ?>" tabindex="-1">
      <div class="maintenance-intro"><div><h2>Nova Manutenção</h2><div class="intro-subtitle" aria-hidden="true"></div></div><a class="outline-button" href="<?= $urlLista ?>"><img class="icone" src="<?= $icones ?>voltar.svg" alt="" width="16" height="16">Voltar</a></div>
      <!-- Aviso de erro/configuração e mensagem de sucesso (cadastro-manutencao.js) -->
      <div class="data-notice" id="maintenance-notice" role="status" hidden><p id="notice-text"></p><button id="retry-options" type="button" hidden>Tentar novamente</button></div>
      <div class="maintenance-success" id="maintenance-success" role="status" hidden></div>
      <form class="card maintenance-card" id="maintenance-form" novalidate>
        <section class="maintenance-section" aria-labelledby="maintenance-title">
          <h3 id="maintenance-title">Dados da manutenção</h3>
          <!-- 1ª linha: contêiner, tipo e prioridade (as opções vêm da API) -->
          <div class="maintenance-first-grid">
            <div class="maintenance-field field-unidade_id"><label for="unidade_id">Contêiner <span aria-hidden="true">*</span></label><div class="maintenance-control"><select id="unidade_id" name="unidade_id" required><option value="">Selecione o Contêiner</option></select><img class="icone icone--seta" src="<?= $icones ?>seta-baixo.svg" alt="" width="10" height="6"></div><p class="field-error" id="error-unidade_id" hidden></p></div>
            <div class="maintenance-field field-tipo"><label for="tipo">Tipo de manutenção <span aria-hidden="true">*</span></label><div class="maintenance-control"><select id="tipo" name="tipo" required><option value="">Selecione o Tipo</option></select><img class="icone icone--seta" src="<?= $icones ?>seta-baixo.svg" alt="" width="10" height="6"></div><p class="field-error" id="error-tipo" hidden></p></div>
            <div class="maintenance-field field-prioridade"><label for="prioridade">Prioridade <span aria-hidden="true">*</span></label><div class="maintenance-control priority-control"><select id="prioridade" name="prioridade" required><option value="">Selecione</option></select><img class="icone icone--seta" src="<?= $icones ?>seta-baixo.svg" alt="" width="10" height="6"></div><p class="field-error" id="error-prioridade" hidden></p></div>
          </div>
          <!-- 2ª linha: saída e previsão de retorno (o ícone abre o calendário) e responsável.
               O contêiner fica bloqueado na agenda da saída até o fim do dia do retorno. -->
          <div class="maintenance-second-grid">
            <div class="maintenance-field field-data_prevista"><label for="data_prevista">Saída para manutenção <span aria-hidden="true">*</span></label><div class="date-control"><button type="button" class="choose-date" data-date-input="data_prevista" aria-label="Abrir calendário da saída" aria-controls="data_prevista"><img src="<?= $icones ?>calendario-relogio.png" alt="" width="30" height="30"></button><input type="date" id="data_prevista" name="data_prevista" min="1000-01-01" max="9999-12-31" required aria-describedby="hint-data_prevista"></div><p class="field-hint" id="hint-data_prevista">Quando o contêiner sai do pátio.</p><p class="field-error" id="error-data_prevista" hidden></p></div>
            <div class="maintenance-field field-previsao_retorno"><label for="previsao_retorno">Previsão de retorno <span aria-hidden="true">*</span></label><div class="date-control"><button type="button" class="choose-date" data-date-input="previsao_retorno" aria-label="Abrir calendário do retorno" aria-controls="previsao_retorno"><img src="<?= $icones ?>calendario-relogio.png" alt="" width="30" height="30"></button><input type="date" id="previsao_retorno" name="previsao_retorno" min="1000-01-01" max="9999-12-31" required aria-describedby="hint-previsao_retorno"></div><p class="field-hint" id="hint-previsao_retorno">Quando ele volta a ficar disponível.</p><p class="field-error" id="error-previsao_retorno" hidden></p></div>
            <div class="maintenance-field field-responsavel_usuario_id"><label for="responsavel_usuario_id">Responsável</label><div class="maintenance-control"><select id="responsavel_usuario_id" name="responsavel_usuario_id" aria-describedby="hint-responsavel_usuario_id"><option value="">Selecione o responsável</option></select><img class="icone icone--seta" src="<?= $icones ?>seta-baixo.svg" alt="" width="10" height="6"></div><p class="field-hint" id="hint-responsavel_usuario_id">Se não selecionar, será usado o responsável pelo cadastro.</p><p class="field-error" id="error-responsavel_usuario_id" hidden></p></div>
          </div>
          <!-- Descrição livre (até 5.000 caracteres) -->
          <div class="maintenance-description"><div class="maintenance-field field-descricao"><label for="descricao">Descreva o que precisa ser feito</label><textarea id="descricao" name="descricao" maxlength="5000" placeholder="Informe os detalhes da manutenção..."></textarea><p class="field-error" id="error-descricao" hidden></p></div></div>
        </section>
        <footer class="maintenance-actions"><a class="outline-button" href="<?= $urlLista ?>">Cancelar</a><button class="save-maintenance" id="save-maintenance" type="submit" disabled><img src="<?= $img ?>cadastro-manutencao/dbcb8.svg" alt="" width="15" height="15"><span>Salvar manutenção</span></button></footer>
      </form>
    </main>
  </div>
<?php require __DIR__ . '/../../../includes/dialogo-descartar.php'; ?>
<?php require __DIR__ . '/../../../includes/footer.php'; ?>
