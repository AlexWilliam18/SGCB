<?php
/**
 * Cadastro de usuário: dados pessoais, senha inicial, status e perfil de acesso (cargo).
 * cadastro-usuario.js valida os campos, busca os cargos em /api/usuarios/opcoes e
 * grava em /api/usuarios (POST) com o token CSRF. A senha vira hash bcrypt no model Usuario.
 * Com ?id=5 abre em modo edição: carrega /api/usuarios/5 e salva em /api/usuarios/5
 * Na edição, a seção de senha só aparece para o Administrador Master: "Redefinir senha" quando edita
 * OUTRO usuário (salva em /api/usuarios/5/senha) e "Alterar minha senha" quando edita a si mesmo
 * (pede a senha atual; salva em /api/conta/senha). Para os demais, ela fica escondida.
 */

require __DIR__ . '/../../../src/bootstrap.php';

Autenticacao::exigirLogin();

// Só quem pode ver Usuários (o Administrador Master) abre esta tela; o Gerente volta para a Visão Geral.
if (!Usuario::temPermissao((int) Autenticacao::usuario()['id'], 'usuarios', 'visualizar')) {
    header('Location: ' . BASE_URL . 'admin/dashboard.php');
    exit;
}

// Id do usuário em edição (0 = cadastro novo).
$idEdicao = max(0, (int) ($_GET['id'] ?? 0));
$editando = $idEdicao > 0;

// Na edição, a seção de senha só aparece para o Administrador Master (cargo ADMIN):
//   - editando OUTRO usuário: "Redefinir senha" (sem a senha atual; API UsuarioController::redefinirSenha);
//   - editando a SI MESMO (link "Perfil" do menu): "Alterar minha senha", que pede a senha atual (API conta/senha).
$logado             = Autenticacao::usuario();
$ehMaster           = ($logado['cargo_codigo'] ?? '') === Usuario::CARGO_ADMIN;
$podeRedefinirSenha = $editando && $ehMaster && (int) $logado['id'] !== $idEdicao;
$trocaPropriaSenha  = $editando && $ehMaster && (int) $logado['id'] === $idEdicao;
$mostrarAcesso      = !$editando || $podeRedefinirSenha || $trocaPropriaSenha;

$titulo       = $editando ? 'Editar usuário' : 'Novo usuário';
$css          = ['dashboard.css', 'cadastro-usuario.css'];
$js           = ['painel.js', 'descartar.js', 'validacao.js', 'cadastro-usuario.js'];
$fontesExtras = ['Inter:wght@400;700'];   // usada nos campos do formulário
$classeBody   = 'user-create-page';        // ajustes de layout do cadastro-usuario.css
$paginaAtual  = 'usuarios';                // o cadastro pertence ao módulo Usuários no menu

// Caminhos já escapados; também vão para o JS via data-*.
$img      = htmlspecialchars(BASE_URL . 'assets/img/');
$urlLista = htmlspecialchars(BASE_URL . 'admin/usuarios/index.php');

require __DIR__ . '/../../../includes/head.php';
?>
  <a class="skip-link" href="#user-create-main">Ir para o formulário</a>
<?php require __DIR__ . '/../../../includes/nav.php'; ?>
  <div class="workspace">
    <!-- Cabeçalho: botão do menu no celular, título e data de hoje (painel.js) -->
    <header class="page-header"><button class="menu-toggle" id="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-sidebar" aria-label="Abrir menu"><span></span><span></span><span></span></button><div class="page-heading"><h1>Controle de Usuários</h1><p>Gerencie as pessoas com acesso ao sistema</p></div><div class="date-pill"><img src="<?= $icones ?>calendario.svg" alt="" width="13" height="13"><time id="today"></time></div></header>
    <!-- data-edit-id: id do usuário em edição (vazio = cadastro novo), lido pelo cadastro-usuario.js -->
    <main class="user-create-main" id="user-create-main" data-lista-url="<?= $urlLista ?>" data-edit-id="<?= $editando ? $idEdicao : '' ?>" tabindex="-1">
      <div class="user-create-content">
        <!-- Título e botão Voltar (o texto muda no modo edição) -->
        <div class="user-create-intro"><div class="user-create-heading"><h2><?= $editando ? 'Editar usuário' : 'Novo usuário' ?></h2><p><?= $editando ? 'Altere os dados e o acesso do usuário ao sistema de locações.' : 'Preencha os dados e defina o acesso ao sistema de locações.' ?></p></div><a class="user-outline" href="<?= $urlLista ?>"><img class="icone" src="<?= $icones ?>voltar.svg" alt="" width="16" height="16">Voltar</a></div>
        <!-- Aviso geral (erro da API, sem permissão, cargos não carregados) -->
        <div class="user-notice" id="user-notice" role="alert" hidden><p id="user-notice-text"></p><button class="user-outline" id="reload-options" type="button" hidden>Tentar novamente</button></div>
        <form id="user-create-form" class="user-create-form" novalidate autocomplete="off">
          <!-- 1. Dados do usuário -->
          <section class="user-create-section" aria-labelledby="user-data-title">
            <h3 id="user-data-title">Dados do usuário</h3>
            <div class="user-form-grid user-identification-grid">
              <div class="user-field"><label for="nome">Nome completo *</label><input id="nome" name="nome" type="text" placeholder="Digite o nome completo" maxlength="150" autocomplete="name" required><p class="user-error" id="error-nome" hidden></p></div>
              <div class="user-field user-email"><label for="email">E-mail *</label><input id="email" name="email" type="email" placeholder="nome@casabarretto.com.br" maxlength="254" autocomplete="email" required><p class="user-error" id="error-email" hidden></p></div>
            </div>
            <div class="user-form-grid user-contact-grid">
              <div class="user-field"><label for="telefone">Telefone</label><input id="telefone" name="telefone" type="tel" placeholder="(00) 00000-0000" maxlength="15" inputmode="numeric" autocomplete="tel"><p class="user-error" id="error-telefone" hidden></p></div>
              <div class="user-field user-state"><label for="status"><?= $editando ? 'Status *' : 'Status inicial *' ?></label><div class="user-select"><select id="status" name="status" required><option value="ativo">Ativo</option><option value="inativo">Inativo</option></select><img class="icone icone--seta" src="<?= $icones ?>seta-baixo.svg" alt="" width="10" height="6"></div><p class="user-error" id="error-status" hidden></p><p class="user-help" id="status-admin-help" hidden>O administrador não pode ser desativado.</p></div>
            </div>
          </section>
          <!-- 2. Dados de acesso. Cadastro: senha inicial (obrigatória). Edição: só o Administrador Master vê,
               como "Redefinir senha" (opcional; em branco mantém a senha atual). A senha vira hash e nunca é exibida. -->
          <section class="user-create-section" aria-labelledby="user-access-title" data-redefinir-senha="<?= $podeRedefinirSenha ? '1' : '' ?>" data-propria-senha="<?= $trocaPropriaSenha ? '1' : '' ?>"<?= $mostrarAcesso ? '' : ' hidden' ?>>
            <h3 id="user-access-title"><?= $trocaPropriaSenha ? 'Alterar minha senha' : ($editando ? 'Redefinir senha' : 'Dados de acesso') ?></h3>
<?php if ($trocaPropriaSenha): ?>
            <p class="user-help user-reset-help">Para trocar a sua senha, digite a senha atual e a nova senha e salve; deixe em branco para manter a atual. Por segurança, os "lembrar de mim" abertos em outros aparelhos são encerrados.</p>
            <!-- Senha atual: só na troca da própria senha (confirma que é o próprio Master quem está trocando) -->
            <div class="user-form-grid user-credentials-grid">
              <div class="user-field"><label for="senha-atual">Senha atual</label><input id="senha-atual" name="senha_atual" type="password" placeholder="Sua senha de hoje" maxlength="72" autocomplete="current-password"><p class="user-error" id="error-senha-atual" hidden></p></div>
            </div>
<?php elseif ($editando): ?>
            <p class="user-help user-reset-help">A senha atual não pode ser exibida (ela é guardada criptografada). Para trocar, digite uma nova senha e salve; deixe em branco para manter a atual. A pessoa sai das sessões "lembrar de mim" abertas.</p>
<?php endif; ?>
            <div class="user-form-grid user-credentials-grid">
              <div class="user-field"><label for="senha"><?= $editando ? 'Nova senha' : 'Senha inicial *' ?></label><input id="senha" name="senha" type="password" placeholder="<?= $editando ? 'Deixe em branco para manter' : 'Digite uma senha' ?>" minlength="8" maxlength="72" autocomplete="new-password" aria-describedby="password-help"<?= $editando ? '' : ' required' ?>><p class="user-error" id="error-senha" hidden></p></div>
              <div class="user-field user-confirm"><label for="confirmar-senha"><?= $editando ? 'Confirmar nova senha' : 'Confirmar senha *' ?></label><input id="confirmar-senha" name="confirmar_senha" type="password" placeholder="Repita a senha" minlength="8" maxlength="72" autocomplete="new-password"<?= $editando ? '' : ' required' ?>><p class="user-error" id="error-confirmar-senha" hidden></p></div>
            </div>
            <p class="user-help" id="password-help">Use de 8 a 72 caracteres, com letras e números. Letras acentuadas contam como 2 caracteres nesse limite.</p>
            <!-- Mostra o que está sendo digitado nos dois campos (troca type password ↔ text no cadastro-usuario.js) -->
            <label class="user-first-access" for="mostrar-senha"><input id="mostrar-senha" type="checkbox"><span>Mostrar senha digitada</span></label>
            <!-- "Senha provisória" não vale para a própria senha (quem troca é a própria pessoa) -->
            <label class="user-first-access" for="alterar-senha"<?= $trocaPropriaSenha ? ' hidden' : '' ?>><input id="alterar-senha" name="alterar_senha" type="checkbox" aria-describedby="first-access-help"<?= $editando ? '' : ' checked' ?>><span>Marcar como senha provisória</span></label><p class="user-help" id="first-access-help"<?= $trocaPropriaSenha ? ' hidden' : '' ?>>Combine com o usuário a troca da senha. Por enquanto o sistema só registra a marcação e não obriga a troca no primeiro acesso.</p>
          </section>
          <!-- 3. Perfil de acesso: data-cargo é o código do cargo; o value (id) vem da API -->
          <section class="user-create-section" aria-labelledby="user-role-title">
            <h3 id="user-role-title">Perfil de acesso</h3>
            <fieldset class="user-role-options"><legend class="sr-only">Escolha o perfil de acesso</legend>
              <label class="user-role-card" for="perfil-operador"><span class="user-role-title"><input id="perfil-operador" type="radio" name="perfil" data-cargo="OPERADOR" value="" checked required><strong>Gerente</strong></span><span class="user-role-description">Acesso a todas as telas, da Visão Geral ao Financeiro. Não acessa Usuários.</span></label>
              <label class="user-role-card user-admin-card" for="perfil-administrador"><span class="user-role-title"><input id="perfil-administrador" type="radio" name="perfil" data-cargo="ADMIN" value="" required><strong>Administrador Master</strong></span><span class="user-role-description">Acesso completo, incluindo a gestão de usuários e permissões.</span></label>
            </fieldset>
            <p class="user-error" id="error-cargo_id" hidden></p>
            <p class="user-help" id="role-help">O perfil Gerente não acessa a tela de Usuários: não cadastra usuários nem altera permissões.</p>
          </section>
          <!-- Rodapé: Cancelar volta para a listagem; Salvar fica desabilitado até os cargos carregarem -->
          <div class="user-create-actions"><p>* Campos obrigatórios</p><div><a class="user-outline" href="<?= $urlLista ?>">Cancelar</a><button class="user-save" id="save-user" type="submit" disabled><?= $editando ? 'Salvar alterações' : 'Salvar usuário' ?></button></div></div>
        </form>
        <noscript><p class="user-noscript">Ative o JavaScript para cadastrar usuários.</p></noscript>
      </div>
    </main>
  </div>
  <!-- Confirmação ao sair com dados preenchidos e ainda não salvos -->
<?php require __DIR__ . '/../../../includes/dialogo-descartar.php'; ?>
<?php require __DIR__ . '/../../../includes/footer.php'; ?>
