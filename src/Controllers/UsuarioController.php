<?php
/**
 * API de Usuários (telas public/admin/usuarios/index.php e cadastro.php). Gerenciar usuários exige a permissão do
 * módulo "usuarios" (o cargo ADMIN tem), como o apenasAdmin() do CRUD de base.
 *
 *   GET  api/usuarios                 listar (filtros q, situacao, cargo, page) + totais dos cards
 *   GET  api/usuarios/opcoes          cargos + token
 *   GET  api/usuarios/{id}            buscar
 *   POST api/usuarios                 salvar (senha inicial, status e troca de senha no 1º acesso)
 *   POST api/usuarios/{id}            atualizar (nome, e-mail, telefone, cargo)
 *   POST api/usuarios/{id}/status     ativar/desativar ({ "ativo": false }); administrador (cargo ADMIN) não pode ser desativado
 *   POST api/usuarios/{id}/senha      só o Administrador Master: define nova senha de outro usuário ({ senha, provisoria })
 *   POST api/conta/senha              o próprio usuário troca a senha ({ senha_atual, nova_senha })
 */

final class UsuarioController
{
    public static function listar(): array
    {
        Api::permitir('usuarios', 'visualizar', false);

        return Usuario::listarUsuarios($_GET);
    }

    public static function buscar(int $id): array
    {
        Api::permitir('usuarios', 'visualizar', false);

        return Api::ouNaoEncontrado(Usuario::buscarPorId($id), 'Usuário não encontrado.');
    }

    public static function opcoes(): array
    {
        Api::permitir('usuarios', 'visualizar', false);

        return ['cargos' => Usuario::listarCargos()] + Api::dadosDoFormulario();
    }

    public static function salvar(): array
    {
        $usuario = Api::permitir('usuarios', 'cadastrar');
        $id      = Usuario::cadastrarUsuario(Api::dados(), $usuario['id']);

        return Api::criado(Usuario::buscarPorId($id));
    }

    public static function atualizar(int $id): array
    {
        $usuario = Api::permitir('usuarios', 'editar');
        Usuario::atualizarUsuario($id, Api::dados(), $usuario['id']);

        return Usuario::buscarPorId($id);
    }

    /** O "excluir" do CRUD aqui é desativar: o usuário aparece no histórico de contratos e na auditoria. */
    public static function alterarStatus(int $id): array
    {
        $usuario = Api::permitir('usuarios', 'editar');
        $ativo   = filter_var(Api::dados()['ativo'] ?? false, FILTER_VALIDATE_BOOLEAN);
        Usuario::alterarStatus($id, $ativo, $usuario['id']);

        return Usuario::buscarPorId($id);
    }

    /**
     * O Administrador Master define uma nova senha para outro usuário ({ senha, provisoria }).
     * A checagem é pelo cargo ADMIN (não pela tabela de permissões): nem um usuário com permissão
     * extra em "usuarios" consegue trocar a senha de outra pessoa.
     */
    public static function redefinirSenha(int $id): array
    {
        $usuario = Api::permitir('usuarios', 'editar');
        if (!Api::ehAdmin($usuario)) {
            throw new ErroValidacao('Somente o Administrador Master pode redefinir a senha de outro usuário.', [], 403);
        }
        $dados = Api::dados();
        Usuario::redefinirSenhaPeloMaster(
            $id,
            (string) ($dados['senha'] ?? ''),
            filter_var($dados['provisoria'] ?? false, FILTER_VALIDATE_BOOLEAN),
            $usuario['id']
        );

        return ['ok' => true];
    }

    /** Troca da própria senha (vale para qualquer usuário logado). */
    public static function alterarSenha(): array
    {
        $usuario = Api::usuario();
        Api::verificarToken();
        $dados = Api::dados();
        Usuario::alterarSenha($usuario['id'], (string) ($dados['senha_atual'] ?? ''), (string) ($dados['nova_senha'] ?? ''));

        return ['ok' => true];
    }
}
