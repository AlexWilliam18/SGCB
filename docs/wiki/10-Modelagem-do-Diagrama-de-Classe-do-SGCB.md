## Diagrama de Classes

O modelo de classes do SGCB acompanha as **29 tabelas** do banco `sgcb` (migração `database/migrations/001_create_schema_casa_barretto.sql`). Ele está dividido em dois módulos:

| Módulo | Tabelas representadas | Qtde |
|---|---|---|
| 1. Controle de Acesso e Usuários | `cargos`, `modulos`, `permissoes`, `cargo_permissoes`, `usuarios`, `usuario_permissoes`, `sessoes_usuario`, `recuperacoes_senha`, `auditoria` | 9 |
| 2. Gestão de Locação de Contêineres (Operacional e Financeiro) | `condicoes_pagamento`, `pessoas`, `enderecos_pessoa`, `pessoa_anexos`, `arquivos`, `empresas`, `preferencias_contrato`, `categorias`, `produtos`, `precos_produto`, `unidades_fisicas`, `manutencoes`, `contratos`, `contrato_enderecos_entrega`, `contrato_versoes`, `contrato_itens`, `agenda_unidades`, `contrato_documentos`, `parcelas`, `pagamentos` | 20 |
| **Total** | | **29** |

As tabelas intermediárias `cargo_permissoes` (cargo ↔ permissão) e `pessoa_anexos` (pessoa ↔ arquivo) aparecem nos diagramas como **associações N:N**, e não como classes.

**Como ler os métodos:** os métodos mostrados são os **métodos reais do sistema em PHP**, das classes em `src/Models/` (e `src/Auth/Autenticacao.php`). Quando uma entidade não tem classe própria, o método aparece com o nome da classe que cuida dela (ex.: `Usuario.listarCargos` na entidade `CARGO`). A seção [Classes implementadas no PHP](#3-classes-implementadas-no-php) mostra essa ligação completa.

### O que mudou em relação à versão anterior

| Mudança | Onde |
|---|---|
| Nova classe `CONTRATO_ENDERECO_ENTREGA` | O local de entrega passou a ser do contrato (1:1), e não do cadastro do cliente. |
| Nova classe `CONTRATO_VERSAO` | Segunda via do contrato: cópia completa guardada antes de cada correção. |
| `ENDERECO_PESSOA` virou 1:1 com `PESSOA` | Só o endereço cadastral; saíram `tipo`, `descricao`, `principal` e `ativo`. |
| `CONTRATO` sem endereço de entrega | Saíram `enderecoEntrega` e `dadosEntregaSnapshot`. |
| `UNIDADE_FISICA` com origem da compra | Novos atributos `fornecedor`, `valorCompra` e `dataCompra`. |
| `MANUTENCAO` com previsão de retorno | Novo atributo `previsaoRetorno`. |
| Hierarquia de `PAGAMENTO` | `Pagamento` é classe abstrata, com uma subclasse por forma de pagamento. |
| Métodos | Substituídos pelos métodos que existem de fato nas classes PHP. |

---

## 1. Diagrama de Classes — Controle de Acesso e Usuários

O Módulo de Controle de Acesso e Usuários é a base de segurança da aplicação: cuida do login, dos cargos (Administrador Master, Administrador, Gerente, Operador), das permissões por módulo e das exceções individuais de cada usuário. Também controla as sessões "lembrar de mim", a recuperação de senha e a trilha de auditoria das operações críticas.

```mermaid
---
config:
  layout: elk
  theme: dark
---
erDiagram
    MODULO {
        int idModulo PK
        string codigo UK
        string nome
        booleano exclusivoAdm
        Permissao_1_N permissoes
        METODO Usuario_temPermissao "usuarioId, modulo, acao : booleano"
    }
    CARGO {
        int idCargo PK
        string codigo UK
        string nome
        int nivel
        string descricao
        Permissao_0_N permissoes
        booleano ativo
        METODO Usuario_listarCargos "Cargo[]"
    }
    PERMISSAO {
        int idPermissao PK
        Modulo modulo FK
        string acao
        string descricao
        METODO Usuario_temPermissao "usuarioId, modulo, acao : booleano"
    }
    USUARIO {
        int idUsuario PK
        Cargo cargo FK
        string nome
        string email UK
        string telefone
        string senhaHash
        booleano ativo
        booleano deveAlterarSenha
        datetime ultimoAcesso
        datetime senhaAlteradaEm
        datetime criadoEm
        datetime atualizadoEm
        METODO Autenticacao_entrar "email, senha : booleano"
        METODO Autenticacao_sair "void"
        METODO cadastrarUsuario "dados, criadoPor : int"
        METODO atualizarUsuario "id, dados, alteradoPor : void"
        METODO alterarStatus "id, ativo, alteradoPor : void"
        METODO alterarSenha "id, senhaAtual, novaSenha : void"
        METODO redefinirSenhaPeloMaster "id, novaSenha, provisoria, masterId : void"
        METODO temPermissao "usuarioId, modulo, acao : booleano"
        METODO listarUsuarios "filtros : Usuario[]"
        METODO buscarPorId "id : Usuario"
    }
    USUARIO_PERMISSAO {
        Usuario usuario PK, FK
        Permissao permissao PK, FK
        booleano permitido
        Usuario alteradoPor FK
        datetime alteradoEm
        METODO Usuario_definirPermissao "usuarioId, permissaoId, permitido, alteradoPor : void"
    }
    SESSAO_USUARIO {
        int idSessao PK
        Usuario usuario FK
        string tokenHash UK
        booleano persistente
        datetime criadoEm
        datetime expiraEm
        datetime revogadoEm
        METODO criar "usuarioId, dias : string"
        METODO validar "token : int"
        METODO revogar "token : void"
        METODO revogarTodas "usuarioId : void"
    }
    RECUPERACAO_SENHA {
        int idRecuperacao PK
        Usuario usuario FK
        string tokenHash UK
        datetime criadoEm
        datetime expiraEm
        datetime utilizadoEm
        METODO Usuario_gerarRecuperacaoSenha "email : string"
        METODO Usuario_redefinirSenhaComToken "token, novaSenha : void"
    }
    AUDITORIA {
        int idAuditoria PK
        Usuario usuario FK
        string entidade
        int registroId
        string acao "CRIAR | ALTERAR | GERAR | FINALIZAR | ..."
        string detalhes "JSON"
        datetime criadoEm
        METODO registrar "usuarioId, entidade, registroId, acao, detalhes : void"
        METODO listar "entidade, registroId, limite : Auditoria[]"
    }

    MODULO ||--|{ PERMISSAO : "contém"
    CARGO }o--o{ PERMISSAO : "concede (cargo_permissoes)"
    CARGO ||--o{ USUARIO : "possui"
    PERMISSAO ||--o{ USUARIO_PERMISSAO : "é ajustada em"
    USUARIO ||--o{ USUARIO_PERMISSAO : "tem exceção"
    USUARIO ||--o{ SESSAO_USUARIO : "abre"
    USUARIO ||--o{ RECUPERACAO_SENHA : "solicita"
    USUARIO o|--o{ AUDITORIA : "registra"
```

## 1.1 Módulo de Controle de Acesso e Usuários

Este módulo abrange a autenticação, a estrutura hierárquica de cargos, as permissões por módulo e o registro de auditoria do sistema.

* **Entidades Principais:**
  * `MODULO`: Subsistemas funcionais da aplicação (Produtos, Contratos, Financeiro...).
  * `CARGO`: Cargos e níveis de acesso dos colaboradores.
  * `PERMISSAO`: Ações específicas dentro de cada módulo (visualizar, cadastrar, editar...). O vínculo cargo ↔ permissão é a tabela `cargo_permissoes`.
  * `USUARIO`: Colaboradores cadastrados com credenciais de acesso.
  * `USUARIO_PERMISSAO`: Exceções individuais (concede ou nega uma permissão além do que o cargo dá).
  * `SESSAO_USUARIO`: Tokens das sessões "lembrar de mim".
  * `RECUPERACAO_SENHA`: Tokens temporários para redefinição de senha.
  * `AUDITORIA`: Trilha de registro das operações críticas.

---

## 2. Diagrama de Classes — Gestão de Locação de Contêineres

O Módulo Operacional e Financeiro concentra o negócio de locação de contêineres: cadastro de clientes e fornecedores, catálogo de modelos e preços, estoque de contêineres físicos (com a origem de cada compra), manutenções, contratos (com local de entrega e versões), agenda de ocupação, parcelas e pagamentos.

```mermaid
---
config:
  layout: elk
  theme: dark
---
erDiagram
    CONDICAO_PAGAMENTO {
        int idCondicaoPagamento PK
        string nome UK
        int diasPrimeiroVencimento
        int intervaloDias
        int numeroParcelasPadrao
        booleano ativo
        METODO cadastrar "dados, usuarioId : int"
        METODO listarAtivas "CondicaoPagamento[]"
        METODO alterarStatus "id, ativo, usuarioId : void"
    }
    PESSOA {
        int idPessoa PK
        string tipoCadastro "CLIENTE | FORNECEDOR | AMBOS"
        string tipoPessoa "FISICA | JURIDICA"
        string nomeRazaoSocial
        string nomeFantasia
        string cpfCnpj UK
        string email
        string telefone
        Arquivo foto FK
        CondicaoPagamento condicaoPagamento FK
        decimal limiteCredito
        booleano permiteUltrapassarLimite
        EnderecoPessoa endereco
        Arquivo_0_N anexos
        booleano ativo
        datetime criadoEm
        datetime atualizadoEm
        METODO cadastrarCliente "dados, usuarioId, foto, anexos : array"
        METODO atualizarDados "id, dados, usuarioId, foto, anexos : void"
        METODO inativarCliente "id, usuarioId : void"
        METODO ativarCliente "id, usuarioId : void"
        METODO validarCpfCnpj "documento : booleano"
        METODO saldoDevedorCentavos "clienteId : int"
        METODO listarFornecedores "Pessoa[]"
    }
    PESSOA_FISICA {
        string cpf
        string rg
        date dataNascimento
        string nacionalidade
        string profissao
    }
    PESSOA_JURIDICA {
        string cnpj
        string inscricaoEstadual
        string representanteLegal
        string cpfRepresentante
    }
    ENDERECO_PESSOA {
        int idEndereco PK
        Pessoa pessoa FK, UK
        string cep
        string rua
        string numero
        string bairro
        string cidade
        string uf
        string complemento
        METODO Cliente_buscarEndereco "pessoaId : EnderecoPessoa"
    }
    EMPRESA {
        int idEmpresa PK
        Arquivo logo FK
        Usuario atualizadoPor FK
        string razaoSocial
        string nomeFantasia
        string cnpj UK
        string email
        string telefone
        string cep
        string rua
        string numero
        string bairro
        string cidade
        string uf
        string complemento
        datetime atualizadoEm
        METODO obterEmpresa "Empresa"
        METODO salvarEmpresa "dados, usuarioId : int"
    }
    PREFERENCIAS_CONTRATO {
        Empresa empresa PK, FK
        booleano numeracaoAutomatica
        string prefixoContrato
        int proximoNumeroContrato
        string prefixoLocacao
        int proximoNumeroLocacao
        string condicoesGerais
        string regraVencimento
        int diasAlertaVencimento
        string contagemDiarias
        string moeda
        int casasDecimais
        string formatoPdf
        booleano exibirProdutos
        booleano exibirDiarias
        booleano exibirSubtotais
        booleano exibirTotal
        METODO Empresa_obterPreferencias "empresaId : array"
        METODO Empresa_salvarPreferencias "empresaId, dados, usuarioId : void"
        METODO Empresa_reservarNumero "empresaId, tipo : string"
    }
    ARQUIVO {
        int idArquivo PK
        Usuario enviadoPor FK
        string nomeOriginal
        string caminhoArmazenamento
        string mimeType
        int tamanhoBytes
        string sha256
        datetime criadoEm
        METODO salvarUpload "arquivo, usuarioId, tipos, limiteBytes, campo : int"
        METODO buscar "id : Arquivo"
        METODO descartarGravados "void"
    }
    CATEGORIA {
        int idCategoria PK
        string nome UK
        booleano ativo
        METODO cadastrar "nome, usuarioId : array"
        METODO renomear "id, nome, usuarioId : void"
        METODO alterarStatus "id, ativo, usuarioId : void"
        METODO excluir "id, usuarioId : void"
    }
    PRODUTO {
        int idProduto PK
        Categoria categoria FK
        Pessoa fornecedor FK
        string codigo UK
        string nome
        string descricao
        decimal valorTotalBem
        int limiteInicial
        int limiteMaximo
        int maximoEstoque
        PrecoProduto_1_N precos
        booleano ativo
        datetime criadoEm
        METODO cadastrarProduto "dados, usuarioId : array"
        METODO atualizarProduto "id, dados, usuarioId : void"
        METODO buscarProduto "id : Produto (usa procedure)"
        METODO atualizarQuantidade "produtoId, quantidade, usuarioId, origem : int"
        METODO verificarDisponibilidade "produtoId, quantidade, inicio, fim : booleano"
        METODO quantidadeDisponivel "produtoId, inicio, fim : int"
        METODO alterarStatusProduto "id, usuarioId : booleano"
    }
    PRECO_PRODUTO {
        Produto produto PK, FK
        string periodicidade PK "DIARIA | QUINZENAL | MENSAL"
        decimal valor
        METODO Produto_listarPrecos "produtoId : PrecoProduto[]"
        METODO Produto_valorPorPeriodicidade "produtoId, periodicidade : decimal"
    }
    UNIDADE_FISICA {
        int idUnidade PK
        Produto produto FK
        Pessoa fornecedor FK
        string codigo UK
        string estadoOperacional "DISPONIVEL | LOCADA | MANUTENCAO | INATIVA"
        string localidade
        datetime ultimaVistoriaEm
        string observacoes
        decimal valorCompra
        date dataCompra
        datetime criadoEm
        METODO gerarUnidades "produtoId, codigoProduto, quantidade, ... : int"
        METODO listarPorProduto "produtoId, estado : UnidadeFisica[] (usa procedure)"
        METODO listarParaManutencao "UnidadeFisica[] (usa view)"
        METODO alterarEstado "unidadeId, estado, usuarioId : void"
        METODO atualizarLocalidade "unidadeId, localidade, usuarioId : void"
        METODO registrarVistoria "unidadeId, observacoes, usuarioId : void"
        METODO livresNoPeriodo "produtoId, inicio, fim : int[]"
    }
    MANUTENCAO {
        int idManutencao PK
        UnidadeFisica unidade FK
        Usuario responsavel FK
        string tipo
        string prioridade
        string status "AGENDADA | EM_ANDAMENTO | CONCLUIDA | CANCELADA"
        datetime dataPrevista
        datetime previsaoRetorno
        datetime iniciadaEm
        datetime concluidaEm
        string responsavelExterno
        string descricao
        decimal custo
        datetime criadoEm
        METODO cadastrarManutencao "dados, usuarioId : int"
        METODO iniciarManutencao "id, usuarioId : void"
        METODO concluirManutencao "id, dados, usuarioId : void"
        METODO cancelarManutencao "id, usuarioId : void"
        METODO listarManutencoes "filtros : Manutencao[]"
    }
    CONTRATO {
        int idContrato PK
        Empresa empresa FK
        Pessoa cliente FK
        CondicaoPagamento condicaoPagamento FK
        string numeroLocacao UK
        string numeroContrato UK
        date dataEmissao
        string prazo "DETERMINADO | INDETERMINADO"
        date dataInicio
        date dataFim
        string periodicidade
        string status "RASCUNHO | ATIVO | FINALIZADO | CANCELADO"
        int diaVencimento
        date primeiroVencimento
        int numeroParcelas
        decimal freteDeslocamento
        decimal outrosValores
        decimal caucao
        string observacoes
        string condicoesGeraisSnapshot
        string dadosClienteSnapshot "JSON"
        string dadosEmpresaSnapshot "JSON"
        datetime criadoEm
        datetime finalizadoEm
        datetime canceladoEm
        string motivoCancelamento
        METODO criarContrato "dados, usuarioId : int"
        METODO criarEGerarContrato "dados, usuarioId : array"
        METODO gerarContrato "id, usuarioId, unidadesEscolhidas : array"
        METODO calcularValorTotal "dados : array"
        METODO iniciarLocacao "id, usuarioId : void"
        METODO editarContrato "id, dados, usuarioId : array"
        METODO finalizarContrato "id, usuarioId : void"
        METODO cancelarContrato "id, motivo, usuarioId : void"
        METODO listarContratos "filtros : Contrato[] (usa view)"
    }
    CONTRATO_ENDERECO_ENTREGA {
        int idEnderecoEntrega PK
        Contrato contrato FK, UK
        booleano enderecoDoCliente
        string cep
        string rua
        string numero
        string bairro
        string cidade
        string uf
        string complemento
        string referencia
        METODO Contrato_criarContrato "grava junto com o contrato"
    }
    CONTRATO_VERSAO {
        int idVersao PK
        Contrato contrato FK
        int versao "1 = original"
        string dados "JSON"
        string motivo
        string alteracoes
        Usuario alteradoPor FK
        datetime alteradoEm
        METODO Contrato_editarContrato "guarda a versão anterior"
        METODO Contrato_buscarVersao "id, versao : array"
    }
    CONTRATO_ITEM {
        int idContratoItem PK
        Contrato contrato FK
        Produto produto FK
        string descricaoSnapshot
        decimal valorUnitarioBemSnapshot
        int quantidade
        string periodicidade
        decimal numeroPeriodos
        decimal valorUnitario
        decimal desconto
        decimal outros
        decimal subtotal
        METODO Contrato_numeroPeriodos "periodicidade, prazo, inicio, fim, parcelas : decimal"
        METODO Contrato_diasLocacao "inicio, fim : int"
    }
    AGENDA_UNIDADE {
        int idAgenda PK
        UnidadeFisica unidade FK
        Produto produto FK
        ContratoItem contratoItem FK
        Manutencao manutencao FK
        datetime inicio
        datetime fim
        string status "RESERVADA | EM_USO | DEVOLVIDA | MANUTENCAO | CANCELADA"
        datetime devolvidaEm
        METODO UnidadeFisica_agendar "dados : int"
        METODO Disponibilidade_consultar "produtoId, inicio, fim, quantidade : array"
        METODO Disponibilidade_proximas "produtoId : array"
    }
    CONTRATO_DOCUMENTO {
        int idDocumento PK
        Contrato contrato FK
        Arquivo arquivo FK
        int versao
        string tipo "CONTRATO | ADITIVO | RECIBO | TERMO_DEVOLUCAO"
        datetime geradoEm
    }
    PARCELA {
        int idParcela PK
        Contrato contrato FK
        int numero
        date competencia
        date vencimento
        decimal valorOriginal
        decimal acrescimo
        decimal desconto
        booleano cancelada
        string observacoes
        METODO gerarParcelas "contratoId, totalCentavos, plano : void"
        METODO situacao "id : array"
        METODO aplicarAjuste "id, dados, usuarioId : void"
        METODO cancelarParcela "id, motivo, usuarioId : void"
        METODO listarPorContrato "contratoId : Parcela[]"
    }
    PAGAMENTO {
        int idPagamento PK
        Parcela parcela FK
        Arquivo comprovante FK
        Usuario registradoPor FK
        Usuario estornadoPor FK
        decimal valor
        datetime pagoEm
        string forma
        datetime estornadoEm
        string motivoEstorno
        datetime criadoEm
        METODO processarPagamento "usuarioId : int"
        METODO criarPorForma "dados : Pagamento"
        METODO estornar "pagamentoId, motivo, usuarioId : void"
        METODO corrigir "pagamentoId, dados, motivo, usuarioId : int"
        METODO emitirRecibo "pagamentoId : array"
        METODO getForma "string (abstrato)"
    }

    CONDICAO_PAGAMENTO ||--o{ PESSOA : "define padrão"
    CONDICAO_PAGAMENTO ||--o{ CONTRATO : "aplica em"
    PESSOA ||--o| PESSOA_FISICA : "especializa"
    PESSOA ||--o| PESSOA_JURIDICA : "especializa"
    PESSOA ||--o| ENDERECO_PESSOA : "reside em"
    PESSOA }o--o{ ARQUIVO : "anexos (pessoa_anexos)"
    PESSOA o|--o| ARQUIVO : "foto"
    PESSOA ||--o{ PRODUTO : "fornece"
    PESSOA o|--o{ UNIDADE_FISICA : "vendeu"
    PESSOA ||--o{ CONTRATO : "contrata"
    EMPRESA ||--o| PREFERENCIAS_CONTRATO : "configura"
    EMPRESA o|--o| ARQUIVO : "possui logo"
    EMPRESA ||--o{ CONTRATO : "emite"
    CATEGORIA ||--o{ PRODUTO : "classifica"
    PRODUTO ||--|{ PRECO_PRODUTO : "precifica"
    PRODUTO ||--o{ UNIDADE_FISICA : "possui"
    PRODUTO ||--o{ CONTRATO_ITEM : "compõe"
    PRODUTO ||--o{ AGENDA_UNIDADE : "referencia"
    UNIDADE_FISICA ||--o{ MANUTENCAO : "passa por"
    UNIDADE_FISICA o|--o{ AGENDA_UNIDADE : "é alocada em"
    CONTRATO ||--o| CONTRATO_ENDERECO_ENTREGA : "entrega em"
    CONTRATO ||--o{ CONTRATO_VERSAO : "guarda versões"
    CONTRATO ||--|{ CONTRATO_ITEM : "contém"
    CONTRATO ||--o{ CONTRATO_DOCUMENTO : "gera"
    CONTRATO ||--o{ PARCELA : "gera"
    CONTRATO_DOCUMENTO ||--|| ARQUIVO : "armazena"
    PARCELA ||--o{ PAGAMENTO : "recebe"
    PAGAMENTO }o--o| ARQUIVO : "comprovante"
    CONTRATO_ITEM o|--o{ AGENDA_UNIDADE : "reserva"
    MANUTENCAO o|--o{ AGENDA_UNIDADE : "bloqueia"
```

## 2.1 Módulo de Gestão de Locação de Contêineres (Operacional e Financeiro)

Este módulo gerencia todo o ciclo comercial: cadastro, estoque físico de contêineres, manutenções, contratos de locação e contas a receber.

* **Entidades Principais:**
  * `CONDICAO_PAGAMENTO`: Políticas comerciais de prazo e parcelamento.
  * `PESSOA` (com as especializações `PESSOA_FISICA` e `PESSOA_JURIDICA`): Cadastro unificado de clientes e fornecedores. No banco é uma única tabela (`pessoas`); a especialização é definida pelo campo `tipo_pessoa`.
  * `ENDERECO_PESSOA`: Endereço cadastral da pessoa (**1:1**).
  * `EMPRESA` e `PREFERENCIAS_CONTRATO`: Dados da locadora e parâmetros dos contratos (numeração, vencimento, PDF).
  * `ARQUIVO`: Informações dos arquivos enviados (fotos, logos, anexos e comprovantes).
  * `CATEGORIA`, `PRODUTO` e `PRECO_PRODUTO`: Catálogo de modelos de contêiner e seus preços por periodicidade.
  * `UNIDADE_FISICA`: Cada contêiner real, com código próprio e a origem da compra (fornecedor, valor pago e data).
  * `MANUTENCAO`: Manutenções preventivas e corretivas, com saída e previsão de retorno.
  * `CONTRATO` e `CONTRATO_ITEM`: Contratos de locação e os modelos alugados.
  * `CONTRATO_ENDERECO_ENTREGA`: Local de entrega/instalação do contrato (**1:1**).
  * `CONTRATO_VERSAO`: Versões anteriores do contrato (segunda via), com motivo e o que mudou.
  * `AGENDA_UNIDADE`: Linha do tempo de ocupação dos contêineres (locações e manutenções); é a base da **Consultar disponibilidade**.
  * `CONTRATO_DOCUMENTO`: Documentos do contrato em PDF (previsto no modelo).
  * `PARCELA` e `PAGAMENTO`: Contas a receber e recebimentos (com estorno).

## 2.2 Hierarquia de Pagamento

`Pagamento` é uma **classe abstrata** (`src/Models/Pagamento.php`): ela tem o fluxo comum (validar, gravar, estornar, emitir recibo) e cada forma de pagamento é uma subclasse que diz qual é a sua forma (`getForma()`) e como validar seus dados. O método `Pagamento::criarPorForma()` escolhe a subclasse certa conforme a forma escolhida na tela do Financeiro. Todas gravam na mesma tabela `pagamentos`, no campo `forma`.

```mermaid
---
config:
  theme: dark
---
classDiagram
    class Pagamento {
        <<abstract>>
        #int parcelaId
        #string valor
        #int comprovanteArquivoId
        #string pagoEm
        +getForma() string*
        #validarDados() array*
        +processarPagamento(usuarioId) int
        +verificarStatusPagamento() string
        +getFormaPagamento() string
        +criarPorForma(dados)$ Pagamento
        +estornar(pagamentoId, motivo, usuarioId)$ void
        +corrigir(pagamentoId, dados, motivo, usuarioId)$ int
        +emitirRecibo(pagamentoId)$ array
    }
    class PagamentoPix {
        +getForma() string
    }
    class PagamentoBoleto {
        +getForma() string
    }
    class PagamentoCartao {
        +getForma() string
        +getFormaPagamento() string
    }
    class PagamentoDinheiro {
        -string valorEntregue
        +getForma() string
        +calcularTroco() string
    }
    class PagamentoTransferencia {
        +getForma() string
    }
    Pagamento <|-- PagamentoPix
    Pagamento <|-- PagamentoBoleto
    Pagamento <|-- PagamentoCartao
    Pagamento <|-- PagamentoDinheiro
    Pagamento <|-- PagamentoTransferencia
```

| Subclasse | `forma` gravada | Particularidade |
|---|---|---|
| `PagamentoPix` | `PIX` | — |
| `PagamentoBoleto` | `BOLETO` | — |
| `PagamentoCartao` | `CARTAO_CREDITO` ou `CARTAO_DEBITO` | Define crédito ou débito. |
| `PagamentoDinheiro` | `DINHEIRO` | Recebe o valor entregue e calcula o troco (`calcularTroco()`). |
| `PagamentoTransferencia` | `TRANSFERENCIA` | — |

---

## 3. Classes implementadas no PHP

Esta tabela mostra **qual classe do sistema** cuida de cada entidade do diagrama e **em quais telas** ela é usada. Todas as classes de `src/Models/` herdam de `Modelo` (classe abstrata com conexão ao banco, transações, paginação e validações comuns).

| Entidade (diagrama) | Tabela | Classe PHP | Telas onde é usada |
|---|---|---|---|
| `MODULO` | `modulos` | `Usuario` (`temPermissao`) | Todas (controle de acesso) |
| `CARGO` | `cargos` | `Usuario` (`listarCargos`) | Usuários → Cadastro |
| `PERMISSAO` | `permissoes` + `cargo_permissoes` | `Usuario` (`temPermissao`) | Todas (controle de acesso) |
| `USUARIO` | `usuarios` | `Usuario` e `Autenticacao` (`src/Auth`) | Login, Usuários, alterar senha |
| `USUARIO_PERMISSAO` | `usuario_permissoes` | `Usuario` (`definirPermissao`, lida em `temPermissao`) | Todas (controle de acesso); ainda sem tela própria de edição |
| `SESSAO_USUARIO` | `sessoes_usuario` | `SessaoPersistente` | Login ("lembrar de mim") |
| `RECUPERACAO_SENHA` | `recuperacoes_senha` | `Usuario` (`gerarRecuperacaoSenha`, `redefinirSenhaComToken`) | Métodos prontos no model; ainda sem tela |
| `AUDITORIA` | `auditoria` | `Auditoria` | Gravada em todas as operações críticas |
| `CONDICAO_PAGAMENTO` | `condicoes_pagamento` | `CondicaoPagamento` | Clientes, Novo contrato |
| `PESSOA` (+ física/jurídica) | `pessoas` | `Cliente` | Clientes, Novo contrato, Produtos (fornecedor) |
| `ENDERECO_PESSOA` | `enderecos_pessoa` | `Cliente` (`buscarEndereco`) | Clientes → Cadastro |
| — (associação N:N) | `pessoa_anexos` | `Cliente` | Clientes → Cadastro (anexos) |
| `ARQUIVO` | `arquivos` | `Arquivo` | Clientes (foto/anexos), Financeiro (comprovante) |
| `EMPRESA` | `empresas` | `Empresa` | API `/api/empresa`; dados copiados no contrato (`dados_empresa_snapshot`) |
| `PREFERENCIAS_CONTRATO` | `preferencias_contrato` | `Empresa` | Numeração e condições gerais ao gerar o contrato (API `/api/empresa/preferencias`) |
| `CATEGORIA` | `categorias` | `Categoria` | Produtos |
| `PRODUTO` | `produtos` | `Produto` | Produtos, Novo contrato, Consultar disponibilidade, Dashboard |
| `PRECO_PRODUTO` | `precos_produto` | `Produto` (`listarPrecos`, `valorPorPeriodicidade`) | Produtos, Novo contrato |
| `UNIDADE_FISICA` | `unidades_fisicas` | `UnidadeFisica` | Produtos → Dados do produto / Ajustar estoque, Nova manutenção, Novo contrato |
| `MANUTENCAO` | `manutencoes` | `Manutencao` | Manutenções |
| `CONTRATO` | `contratos` | `Contrato` | Contratos de Locação, Novo contrato, Dashboard |
| `CONTRATO_ENDERECO_ENTREGA` | `contrato_enderecos_entrega` | `Contrato` | Novo contrato (local de entrega) |
| `CONTRATO_VERSAO` | `contrato_versoes` | `Contrato` (`editarContrato`, `buscarVersao`) | Contratos de Locação → prévia do contrato (lista de versões / segunda via) |
| `CONTRATO_ITEM` | `contrato_itens` | `Contrato` | Novo contrato |
| `AGENDA_UNIDADE` | `agenda_unidades` | `UnidadeFisica` (`agendar`) e `Disponibilidade` | Consultar disponibilidade, Novo contrato, Manutenções |
| `CONTRATO_DOCUMENTO` | `contrato_documentos` | — (ainda não usada pelo PHP) | — |
| `PARCELA` | `parcelas` | `Parcela` | Financeiro, Contratos |
| `PAGAMENTO` | `pagamentos` | `Pagamento` + 5 subclasses | Financeiro |

Classes de apoio que não correspondem a uma tabela: `Modelo` (base de todos os models), `Dashboard` (indicadores da tela inicial), `Disponibilidade` (cálculo de contêineres livres em um período) e `ErroValidacao` (erros de validação devolvidos para a tela).

### Recursos SQL usados pelas classes

Algumas classes usam objetos criados no banco (detalhes na página **7 - Comandos SQL Avançado**):

| Classe / método | Recurso SQL | Tela |
|---|---|---|
| `UnidadeFisica::listarParaManutencao()` | View `vw_unidades_fisicas` | Manutenções → Nova manutenção |
| `Contrato::listarContratos()` | View `vw_resumo_parcelas_contratos` | Contratos de Locação |
| `Produto::buscarProduto()` | Procedure `ConsultarUnidadesDisponiveis` | Consultar disponibilidade, Dados do produto, Novo contrato |
| `UnidadeFisica::listarPorProduto()` | Procedure `BuscarUnidadesPorProdutoEstado` | Produtos → Dados do produto |
| `Dashboard::ultimasLocacoes()` | Função `fn_valor_total_contrato` | Dashboard → Últimas locações |
| `Contrato`, `Manutencao`, `Produto` (mudança de estado do contêiner) | Trigger `trg_unidades_historico_estado` | Gerar/finalizar contrato, manutenções, Ajustar estoque |

---

### 4. Notação utilizada

| Símbolo/termo | Significado | Como interpretar |
|---|---|---|
| `PK` | Chave primária (*Primary Key*) | Identifica unicamente cada registro/objeto. |
| `FK` | Chave estrangeira (*Foreign Key*) | Atributo que referencia uma entidade/classe relacionada. |
| `UK` | Campo único (*Unique*) | O valor não pode se repetir no sistema (ex.: e-mail, CPF/CNPJ, códigos). |
| `FK, UK` | Chave estrangeira única | Garante o relacionamento 1:1 (ex.: um endereço por pessoa, um local de entrega por contrato). |
| `METODO nome` | Método da classe | Método real da classe PHP. Com prefixo `Classe_` (ex.: `Usuario_listarCargos`), indica que o método fica em outra classe. |
| `Tipo_1_N` / `Tipo_0_N` | Coleção | Lista de objetos associados (ex.: `PrecoProduto_1_N` = um ou mais preços). |
| `1` ou barra | Um | Participação de exatamente um registro naquele lado da associação. |
| `0` ou círculo | Zero / opcionalidade | A participação da entidade pode ser opcional. |
| Pé de galinha | Muitos | Podem existir várias instâncias associadas. |
| `1:N` | Um para muitos | Uma instância da origem se relaciona com várias do destino. |
| `1:1` | Um para um | Cada instância se relaciona com no máximo uma do outro lado. |
| `N:N` | Muitos para muitos | Associação múltipla entre duas entidades (no banco, por tabela intermediária). |
| `<<abstract>>` / `*` | Classe ou método abstrato | Não é instanciada diretamente; as subclasses implementam o método. |
| `$` | Método estático | Chamado pela classe (ex.: `Pagamento::estornar()`), sem criar objeto. |
| `<\|--` | Herança | A subclasse especializa a classe base. |
| `—` na coluna Chave | Atributo comum | O campo não é identificador nem restrição única. |

### 5. Tipos de dados utilizados

| Tipo | Descrição / Onde é usado |
|---|---|
| `int` | Números inteiros usados em identificadores (`id`), quantidades, níveis hierárquicos, versões e limites. |
| `string` | Textos em geral (nomes, códigos, e-mails, telefones, descrições, caminhos e dados estruturados em JSON). |
| `booleano` | Valores lógicos de verdadeiro ou falso (`true`/`false`). |
| `decimal` | Valores monetários exatos, limites de crédito, valor de compra e períodos fracionados. |
| `date` / `datetime` | Datas isoladas (`date`) ou registros completos de data e hora (`datetime`). |
| *Referências de Classe* (ex.: `Arquivo`, `Cargo`, `Usuario`, etc.) | Tipos complexos que representam associações e chaves estrangeiras apontando para outras entidades do modelo. |
