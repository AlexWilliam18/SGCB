## 4 - Estrutura do Banco de Dados

## Documentação das tabelas — Casa Barretto

Documentação do banco de dados **`sgcb`**, conforme está implementado nos scripts da pasta `database/migrations/`:

| Script | O que faz |
|---|---|
| `001_create_schema_casa_barretto.sql` | Cria o banco e as **29 tabelas** do sistema. |
| `002_manutencao_previsao_retorno.sql` | Acrescenta `previsao_retorno` em `manutencoes` (para bancos criados antes da mudança). |
| `003_unidade_fornecedor_valor_compra.sql` | Acrescenta `fornecedor_id`, `valor_compra` e `data_compra` em `unidades_fisicas` (para bancos criados antes da mudança). |

Quem cria o banco do zero com a migração 001 atual já recebe todas as colunas; as migrações 002 e 003 só atualizam bancos antigos (usam `IF NOT EXISTS`, então podem ser executadas sem risco).

`PK` indica chave primária, `FK` indica chave estrangeira e `UK` indica campo único (`UNIQUE`, não aceita valores repetidos).

> **Banco utilizado:** MariaDB 10.11 do XAMPP (os scripts também rodam no MySQL 8). No MariaDB, `BOOLEAN` é gravado como `TINYINT(1)` (0 = falso, 1 = verdadeiro) e `JSON` é gravado como `LONGTEXT` com validação de JSON.

### O que mudou em relação à primeira versão (27 → 29 tabelas)

| Mudança | Tabela | Motivo |
|---|---|---|
| **Nova tabela** | `contrato_enderecos_entrega` | O local de entrega passou a pertencer ao **contrato** (1:1), e não ao cadastro do cliente. Mudar o endereço do cliente depois não altera a entrega de um contrato já feito. |
| **Nova tabela** | `contrato_versoes` | Guarda a "segunda via": antes de corrigir um contrato já gerado, o sistema grava uma cópia completa de como ele estava, com o motivo e o que mudou. |
| Alterada | `enderecos_pessoa` | Virou **1:1** com `pessoas` (`pessoa_id` é `UNIQUE`): é só o endereço cadastral. Saíram `tipo`, `descricao`, `principal`, `ativo` e `principal_pessoa_id`. |
| Alterada | `contratos` | Saíram `endereco_entrega_id` e `dados_entrega_snapshot` (o endereço agora fica em `contrato_enderecos_entrega`). |
| Alterada | `unidades_fisicas` | Novos campos `fornecedor_id`, `valor_compra` e `data_compra`: cada contêiner guarda de quem foi comprado e por quanto. |
| Alterada | `manutencoes` | Novo campo `previsao_retorno`: o contêiner fica bloqueado na agenda da saída até o fim do dia previsto para voltar. |
| Regra de uso | `precos_produto` | O `ENUM` ainda aceita `SEMANAL`, mas o sistema trabalha só com `DIARIA`, `QUINZENAL` e `MENSAL` (o seed `006_remover_preco_semanal.sql` apaga os preços semanais). |

## Diagrama entidade-relacionamento (DER)

```mermaid
erDiagram
    CARGOS {
        BIGINT_UNSIGNED id PK
        VARCHAR_30 codigo UK
        VARCHAR_100 nome
        SMALLINT_UNSIGNED nivel
        VARCHAR_255 descricao
        BOOLEAN ativo
    }
    USUARIOS {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED cargo_id FK
        VARCHAR_150 nome
        VARCHAR_254 email UK
        VARCHAR_25 telefone
        VARCHAR_255 senha_hash
        BOOLEAN ativo
        BOOLEAN deve_alterar_senha
        DATETIME ultimo_acesso
        DATETIME senha_alterada_em
        DATETIME criado_em
        DATETIME atualizado_em
    }
    CARGO_PERMISSOES {
        BIGINT_UNSIGNED cargo_id PK, FK
        BIGINT_UNSIGNED permissao_id PK, FK
    }
    USUARIO_PERMISSOES {
        BIGINT_UNSIGNED usuario_id PK, FK
        BIGINT_UNSIGNED permissao_id PK, FK
        BIGINT_UNSIGNED alterado_por FK
        BOOLEAN permitido
        DATETIME alterado_em
    }
    SESSOES_USUARIO {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED usuario_id FK
        CHAR_64 token_hash UK
        DATETIME criado_em
        DATETIME expira_em
        DATETIME revogado_em
        BOOLEAN persistente
    }
    RECUPERACOES_SENHA {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED usuario_id FK
        CHAR_64 token_hash UK
        DATETIME criado_em
        DATETIME expira_em
        DATETIME utilizado_em
    }
    MODULOS {
        BIGINT_UNSIGNED id PK
        VARCHAR_30 codigo UK
        VARCHAR_100 nome
        BOOLEAN exclusivo_adm
    }
    PERMISSOES {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED modulo_id FK
        VARCHAR_30 acao
        VARCHAR_255 descricao
    }
    CONDICOES_PAGAMENTO {
        BIGINT_UNSIGNED id PK
        VARCHAR_100 nome UK
        SMALLINT_UNSIGNED dias_primeiro_vencimento
        SMALLINT_UNSIGNED intervalo_dias
        SMALLINT_UNSIGNED numero_parcelas_padrao
        BOOLEAN ativo
    }
    ARQUIVOS {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED enviado_por FK
        VARCHAR_255 nome_original
        VARCHAR_500 caminho_armazenamento
        VARCHAR_100 mime_type
        BIGINT_UNSIGNED tamanho_bytes
        CHAR_64 sha256
        DATETIME criado_em
    }
    PESSOA_ANEXOS {
        BIGINT_UNSIGNED pessoa_id PK, FK
        BIGINT_UNSIGNED arquivo_id PK, FK
        VARCHAR_255 descricao
    }
    AUDITORIA {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED usuario_id FK
        VARCHAR_80 entidade
        BIGINT_UNSIGNED registro_id
        VARCHAR_40 acao
        JSON detalhes
        DATETIME criado_em
    }
    PESSOAS {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED condicao_pagamento_id FK
        BIGINT_UNSIGNED foto_arquivo_id FK
        BIGINT_UNSIGNED criado_por FK
        ENUM tipo_cadastro
        ENUM tipo_pessoa
        VARCHAR_200 nome_razao_social
        VARCHAR_200 nome_fantasia
        VARCHAR_14 cpf_cnpj UK
        VARCHAR_254 email
        VARCHAR_25 telefone
        DATE data_nascimento
        VARCHAR_80 nacionalidade
        VARCHAR_100 profissao
        VARCHAR_30 rg
        VARCHAR_30 inscricao_estadual
        VARCHAR_150 representante_legal
        VARCHAR_11 cpf_representante
        DECIMAL_14_2 limite_credito
        BOOLEAN permite_ultrapassar_limite
        BOOLEAN ativo
        DATETIME criado_em
        DATETIME atualizado_em
    }
    ENDERECOS_PESSOA {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED pessoa_id FK, UK
        VARCHAR_8 cep
        VARCHAR_200 rua
        VARCHAR_20 numero
        VARCHAR_100 bairro
        VARCHAR_100 cidade
        CHAR_2 uf
        VARCHAR_150 complemento
    }
    EMPRESAS {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED logo_arquivo_id FK
        BIGINT_UNSIGNED atualizado_por FK
        VARCHAR_200 razao_social
        VARCHAR_200 nome_fantasia
        VARCHAR_14 cnpj UK
        VARCHAR_254 email
        VARCHAR_25 telefone
        VARCHAR_8 cep
        VARCHAR_200 rua
        VARCHAR_20 numero
        VARCHAR_100 bairro
        VARCHAR_100 cidade
        CHAR_2 uf
        VARCHAR_150 complemento
        DATETIME atualizado_em
    }
    PREFERENCIAS_CONTRATO {
        BIGINT_UNSIGNED empresa_id PK, FK
        BOOLEAN numeracao_automatica
        VARCHAR_20 prefixo_contrato
        BIGINT_UNSIGNED proximo_numero_contrato
        VARCHAR_20 prefixo_locacao
        BIGINT_UNSIGNED proximo_numero_locacao
        TEXT condicoes_gerais
        ENUM regra_vencimento
        SMALLINT_UNSIGNED dias_alerta_vencimento
        ENUM contagem_diarias
        CHAR_3 moeda
        TINYINT_UNSIGNED casas_decimais
        ENUM formato_pdf
        BOOLEAN exibir_produtos
        BOOLEAN exibir_diarias
        BOOLEAN exibir_subtotais
        BOOLEAN exibir_total
    }
    CATEGORIAS {
        BIGINT_UNSIGNED id PK
        VARCHAR_100 nome UK
        BOOLEAN ativo
    }
    PRODUTOS {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED categoria_id FK
        BIGINT_UNSIGNED fornecedor_id FK
        BIGINT_UNSIGNED criado_por FK
        VARCHAR_40 codigo UK
        VARCHAR_200 nome
        VARCHAR_500 descricao
        DECIMAL_14_2 valor_total_bem
        INT_UNSIGNED limite_inicial
        INT_UNSIGNED limite_maximo
        INT_UNSIGNED maximo_estoque
        BOOLEAN ativo
        DATETIME criado_em
    }
    PRECOS_PRODUTO {
        BIGINT_UNSIGNED produto_id PK, FK
        ENUM periodicidade PK
        DECIMAL_14_2 valor
    }
    UNIDADES_FISICAS {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED produto_id FK
        BIGINT_UNSIGNED fornecedor_id FK
        VARCHAR_50 codigo UK
        ENUM estado_operacional
        VARCHAR_200 localidade
        DATETIME ultima_vistoria_em
        TEXT observacoes
        DECIMAL_14_2 valor_compra
        DATE data_compra
        DATETIME criado_em
    }
    MANUTENCOES {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED unidade_id FK
        BIGINT_UNSIGNED responsavel_usuario_id FK
        BIGINT_UNSIGNED criado_por FK
        VARCHAR_100 tipo
        ENUM prioridade
        ENUM status
        DATETIME data_prevista
        DATETIME previsao_retorno
        DATETIME iniciada_em
        DATETIME concluida_em
        VARCHAR_150 responsavel_externo
        TEXT descricao
        DECIMAL_14_2 custo
        DATETIME criado_em
    }
    CONTRATOS {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED empresa_id FK
        BIGINT_UNSIGNED cliente_id FK
        BIGINT_UNSIGNED condicao_pagamento_id FK
        BIGINT_UNSIGNED criado_por FK
        VARCHAR_50 numero_locacao UK
        VARCHAR_50 numero_contrato UK
        DATE data_emissao
        ENUM prazo
        DATE data_inicio
        DATE data_fim
        ENUM periodicidade
        ENUM status
        TINYINT_UNSIGNED dia_vencimento
        DATE primeiro_vencimento
        SMALLINT_UNSIGNED numero_parcelas
        DECIMAL_14_2 frete_deslocamento
        DECIMAL_14_2 outros_valores
        DECIMAL_14_2 caucao
        TEXT observacoes
        TEXT condicoes_gerais_snapshot
        JSON dados_cliente_snapshot
        JSON dados_empresa_snapshot
        DATETIME criado_em
        DATETIME finalizado_em
        DATETIME cancelado_em
        VARCHAR_500 motivo_cancelamento
    }
    CONTRATO_ENDERECOS_ENTREGA {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED contrato_id FK, UK
        BOOLEAN endereco_do_cliente
        VARCHAR_8 cep
        VARCHAR_200 rua
        VARCHAR_20 numero
        VARCHAR_100 bairro
        VARCHAR_100 cidade
        CHAR_2 uf
        VARCHAR_150 complemento
        VARCHAR_150 referencia
    }
    CONTRATO_VERSOES {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED contrato_id FK
        BIGINT_UNSIGNED alterado_por FK
        INT_UNSIGNED versao
        JSON dados
        VARCHAR_500 motivo
        VARCHAR_255 alteracoes
        DATETIME alterado_em
    }
    CONTRATO_ITENS {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED contrato_id FK
        BIGINT_UNSIGNED produto_id FK
        VARCHAR_500 descricao_snapshot
        DECIMAL_14_2 valor_unitario_bem_snapshot
        INT_UNSIGNED quantidade
        ENUM periodicidade
        DECIMAL_10_4 numero_periodos
        DECIMAL_14_2 valor_unitario
        DECIMAL_14_2 desconto
        DECIMAL_14_2 outros
        DECIMAL_14_2 subtotal
    }
    AGENDA_UNIDADES {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED unidade_id FK
        BIGINT_UNSIGNED produto_id FK
        BIGINT_UNSIGNED contrato_item_id FK
        BIGINT_UNSIGNED manutencao_id FK
        BIGINT_UNSIGNED criado_por FK
        DATETIME inicio
        DATETIME fim
        ENUM status
        DATETIME devolvida_em
    }
    CONTRATO_DOCUMENTOS {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED contrato_id FK
        BIGINT_UNSIGNED arquivo_id FK
        BIGINT_UNSIGNED gerado_por FK
        INT_UNSIGNED versao
        ENUM tipo
        DATETIME gerado_em
    }
    PARCELAS {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED contrato_id FK
        INT_UNSIGNED numero
        DATE competencia
        DATE vencimento
        DECIMAL_14_2 valor_original
        DECIMAL_14_2 acrescimo
        DECIMAL_14_2 desconto
        BOOLEAN cancelada
        VARCHAR_500 observacoes
    }
    PAGAMENTOS {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED parcela_id FK
        BIGINT_UNSIGNED comprovante_arquivo_id FK
        BIGINT_UNSIGNED registrado_por FK
        BIGINT_UNSIGNED estornado_por FK
        DECIMAL_14_2 valor
        DATETIME pago_em
        ENUM forma
        DATETIME estornado_em
        VARCHAR_500 motivo_estorno
        DATETIME criado_em
    }

    MODULOS ||--o{ PERMISSOES : modulo_id
    CARGOS ||--o{ CARGO_PERMISSOES : cargo_id
    PERMISSOES ||--o{ CARGO_PERMISSOES : permissao_id
    CARGOS ||--o{ USUARIOS : cargo_id
    USUARIOS ||--o{ USUARIO_PERMISSOES : usuario_id
    PERMISSOES ||--o{ USUARIO_PERMISSOES : permissao_id
    USUARIOS ||--o{ USUARIO_PERMISSOES : alterado_por
    USUARIOS ||--o{ SESSOES_USUARIO : usuario_id
    USUARIOS ||--o{ RECUPERACOES_SENHA : usuario_id
    USUARIOS ||--o{ ARQUIVOS : enviado_por
    CONDICOES_PAGAMENTO ||--o{ PESSOAS : condicao_pagamento_id
    ARQUIVOS o|--o{ PESSOAS : foto_arquivo_id
    USUARIOS ||--o{ PESSOAS : criado_por
    PESSOAS ||--o| ENDERECOS_PESSOA : pessoa_id
    PESSOAS ||--o{ PESSOA_ANEXOS : pessoa_id
    ARQUIVOS ||--o{ PESSOA_ANEXOS : arquivo_id
    ARQUIVOS o|--o{ EMPRESAS : logo_arquivo_id
    USUARIOS ||--o{ EMPRESAS : atualizado_por
    EMPRESAS ||--o| PREFERENCIAS_CONTRATO : empresa_id
    CATEGORIAS ||--o{ PRODUTOS : categoria_id
    PESSOAS ||--o{ PRODUTOS : fornecedor_id
    USUARIOS ||--o{ PRODUTOS : criado_por
    PRODUTOS ||--o{ PRECOS_PRODUTO : produto_id
    PRODUTOS ||--o{ UNIDADES_FISICAS : produto_id
    PESSOAS o|--o{ UNIDADES_FISICAS : fornecedor_id
    UNIDADES_FISICAS ||--o{ MANUTENCOES : unidade_id
    USUARIOS o|--o{ MANUTENCOES : responsavel_usuario_id
    USUARIOS ||--o{ MANUTENCOES : criado_por
    EMPRESAS ||--o{ CONTRATOS : empresa_id
    PESSOAS ||--o{ CONTRATOS : cliente_id
    CONDICOES_PAGAMENTO ||--o{ CONTRATOS : condicao_pagamento_id
    USUARIOS ||--o{ CONTRATOS : criado_por
    CONTRATOS ||--o| CONTRATO_ENDERECOS_ENTREGA : contrato_id
    CONTRATOS ||--o{ CONTRATO_VERSOES : contrato_id
    USUARIOS o|--o{ CONTRATO_VERSOES : alterado_por
    CONTRATOS ||--o{ CONTRATO_ITENS : contrato_id
    PRODUTOS ||--o{ CONTRATO_ITENS : produto_id
    UNIDADES_FISICAS o|--o{ AGENDA_UNIDADES : unidade_id
    PRODUTOS ||--o{ AGENDA_UNIDADES : produto_id
    CONTRATO_ITENS o|--o{ AGENDA_UNIDADES : contrato_item_id
    MANUTENCOES o|--o{ AGENDA_UNIDADES : manutencao_id
    USUARIOS ||--o{ AGENDA_UNIDADES : criado_por
    CONTRATOS ||--o{ CONTRATO_DOCUMENTOS : contrato_id
    ARQUIVOS ||--o| CONTRATO_DOCUMENTOS : arquivo_id
    USUARIOS ||--o{ CONTRATO_DOCUMENTOS : gerado_por
    CONTRATOS ||--o{ PARCELAS : contrato_id
    PARCELAS ||--o{ PAGAMENTOS : parcela_id
    ARQUIVOS o|--o{ PAGAMENTOS : comprovante_arquivo_id
    USUARIOS ||--o{ PAGAMENTOS : registrado_por
    USUARIOS o|--o{ PAGAMENTOS : estornado_por
    USUARIOS o|--o{ AUDITORIA : usuario_id
```

### Notação utilizada

| Símbolo/termo | Significado | Como interpretar |
|---|---|---|
| `PK` | Chave primária (*Primary Key*) | Identifica unicamente cada registro da tabela. Nas tabelas com `id`, ele é gerado automaticamente (`AUTO_INCREMENT`). |
| `FK` | Chave estrangeira (*Foreign Key*) | Campo que referencia um registro de outra tabela (`FOREIGN KEY ... REFERENCES`). |
| `PK, FK` | Chave primária e estrangeira | Participa da identificação do registro e também referencia outra tabela. |
| `FK, UK` | Chave estrangeira única | Referencia outra tabela e não pode repetir: é assim que o banco garante um relacionamento **1:1** (ex.: um endereço por pessoa). |
| `UK` | Campo único (`UNIQUE`) | O valor não pode se repetir na tabela (ex.: e-mail, CPF/CNPJ, códigos). |
| `CHECK` | Regra de validação | Condição que o banco confere ao gravar (ex.: valor não negativo). Listada abaixo de cada tabela. |
| `1` ou barra | Um | Participação de exatamente um registro naquele lado do relacionamento. |
| `0` ou círculo (`○`) | Zero/opcionalidade | A participação pode ser opcional. |
| Pé de galinha | Muitos | Podem existir vários registros relacionados. |
| `1:N` | Um para muitos | Um registro da origem pode se relacionar com vários do destino. |
| `1:1` | Um para um | Cada registro se relaciona com no máximo um do outro lado. |
| `N:N` | Muitos para muitos | Implementado por uma tabela intermediária (ex.: `cargo_permissoes`). |
| `ENUM(...)` | Tipo enumerado | O campo só aceita os valores listados entre parênteses. |
| `BOOLEAN` | Verdadeiro/falso | Gravado como `TINYINT(1)`: `1` = verdadeiro, `0` = falso. |
| `UNSIGNED` | Sem sinal | O número não pode ser negativo (dobra o limite positivo). |
| `DECIMAL(14,2)` | Número decimal exato | 14 dígitos no total, 2 depois da vírgula. Usado em valores em dinheiro. |
| `—` na coluna Chave | Sem marcação de chave | O campo não é PK, FK nem UK. |

## Tipos de dados utilizados

| Tipo | Para que é usado no banco |
|---|---|
| `BIGINT UNSIGNED` | Identificadores (`id`) e chaves estrangeiras; também tamanho de arquivo e próximos números de contrato. |
| `INT UNSIGNED` | Quantidades e números inteiros positivos (quantidade, número da parcela, versão, limites de estoque). |
| `SMALLINT UNSIGNED` | Números pequenos positivos (dias, intervalos, número de parcelas, nível do cargo). |
| `TINYINT UNSIGNED` | Números muito pequenos (dia do vencimento, casas decimais). |
| `DECIMAL(14,2)` / `DECIMAL(10,4)` | Valores em dinheiro / quantidade de períodos com até 4 casas decimais. |
| `VARCHAR(n)` | Textos de tamanho variável até `n` caracteres. |
| `CHAR(n)` | Textos de tamanho fixo (UF com 2 letras, moeda com 3, hashes com 64). |
| `TEXT` | Textos longos (observações, condições gerais, descrições). |
| `DATE` / `DATETIME` | Data / data e hora. |
| `BOOLEAN` | Verdadeiro ou falso. |
| `ENUM(...)` | Lista fechada de opções. |
| `JSON` | Dados estruturados (cópias de dados no contrato, versões do contrato, detalhes da auditoria). |

## Tabelas por área

| Área | Tabelas | Qtde |
|---|---|---|
| 1. Acesso | `cargos`, `modulos`, `permissoes`, `cargo_permissoes`, `usuarios`, `usuario_permissoes`, `sessoes_usuario`, `recuperacoes_senha` | 8 |
| 2. Arquivos e cadastros | `arquivos`, `condicoes_pagamento`, `pessoas`, `pessoa_anexos`, `enderecos_pessoa`, `empresas`, `preferencias_contrato` | 7 |
| 3. Estoque | `categorias`, `produtos`, `precos_produto`, `unidades_fisicas`, `manutencoes` | 5 |
| 4. Locação | `contratos`, `contrato_enderecos_entrega`, `contrato_versoes`, `contrato_itens`, `agenda_unidades`, `contrato_documentos` | 6 |
| 5. Financeiro | `parcelas`, `pagamentos` | 2 |
| 6. Auditoria | `auditoria` | 1 |
| **Total** | | **29** |

---

## `cargos`

Cargos (perfis de acesso). Ex.: Administrador, Operador, Gerente, Administrador Master.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `codigo` | `VARCHAR(30)` | UK | Código curto do cargo (ex.: `ADMIN`); não pode repetir. |
| `nome` | `VARCHAR(100)` | — | Nome do cargo. |
| `nivel` | `SMALLINT UNSIGNED` | — | Nível hierárquico do cargo. |
| `descricao` | `VARCHAR(255)` | — | Descrição textual do cargo. |
| `ativo` | `BOOLEAN` | — | Indica se o cargo está ativo. |

## `usuarios`

Usuários que acessam o sistema.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `cargo_id` | `BIGINT UNSIGNED` | FK | Cargo do usuário (`cargos.id`). |
| `nome` | `VARCHAR(150)` | — | Nome do usuário. |
| `email` | `VARCHAR(254)` | UK | E-mail usado no login; não pode repetir. |
| `telefone` | `VARCHAR(25)` | — | Telefone para contato. |
| `senha_hash` | `VARCHAR(255)` | — | Hash da senha (`password_hash` do PHP). O seed inicial grava a senha em texto e o sistema a converte para hash no primeiro login. |
| `ativo` | `BOOLEAN` | — | Indica se o usuário pode acessar o sistema. |
| `deve_alterar_senha` | `BOOLEAN` | — | Indica se o usuário deve alterar a senha no próximo acesso. |
| `ultimo_acesso` | `DATETIME` | — | Data e hora do último login. |
| `senha_alterada_em` | `DATETIME` | — | Data e hora da última alteração da senha. |
| `criado_em` | `DATETIME` | — | Data e hora de criação do registro. |
| `atualizado_em` | `DATETIME` | — | Data e hora da última atualização do registro. |

## `cargo_permissoes`

Tabela intermediária (N:N) entre cargos e permissões. A chave primária é a combinação dos dois campos.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `cargo_id` | `BIGINT UNSIGNED` | PK, FK | Cargo associado (`cargos.id`). |
| `permissao_id` | `BIGINT UNSIGNED` | PK, FK | Permissão associada (`permissoes.id`). |

## `usuario_permissoes`

Tabela intermediária (N:N) entre usuários e permissões: exceções individuais, que concedem ou negam uma permissão além do que o cargo dá.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `usuario_id` | `BIGINT UNSIGNED` | PK, FK | Usuário associado (`usuarios.id`). |
| `permissao_id` | `BIGINT UNSIGNED` | PK, FK | Permissão associada (`permissoes.id`). |
| `alterado_por` | `BIGINT UNSIGNED` | FK | Usuário que fez a alteração (`usuarios.id`). |
| `permitido` | `BOOLEAN` | — | `TRUE` = permissão concedida; `FALSE` = negada. |
| `alterado_em` | `DATETIME` | — | Data e hora da alteração. |

## `sessoes_usuario`

Sessões de login (ex.: "lembrar de mim"). Guarda só o hash do token.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `usuario_id` | `BIGINT UNSIGNED` | FK | Usuário dono da sessão (`usuarios.id`). |
| `token_hash` | `CHAR(64)` | UK | Hash do token da sessão; não pode repetir. |
| `criado_em` | `DATETIME` | — | Data e hora de criação da sessão. |
| `expira_em` | `DATETIME` | — | Data e hora em que a sessão expira. |
| `revogado_em` | `DATETIME` | — | Preenchido quando a sessão é encerrada. |
| `persistente` | `BOOLEAN` | — | Indica se a sessão permanece ativa ao fechar o navegador. |

## `recuperacoes_senha`

Pedidos de recuperação de senha (token de uso único, com prazo de expiração).

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `usuario_id` | `BIGINT UNSIGNED` | FK | Usuário que pediu a recuperação (`usuarios.id`). |
| `token_hash` | `CHAR(64)` | UK | Hash do token de recuperação; não pode repetir. |
| `criado_em` | `DATETIME` | — | Data e hora do pedido. |
| `expira_em` | `DATETIME` | — | Data e hora em que o token expira. |
| `utilizado_em` | `DATETIME` | — | Preenchido quando o token é usado. |

## `modulos`

Módulos do sistema (Produtos, Contratos, Financeiro...). Base das permissões.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `codigo` | `VARCHAR(30)` | UK | Código do módulo; não pode repetir. |
| `nome` | `VARCHAR(100)` | — | Nome do módulo. |
| `exclusivo_adm` | `BOOLEAN` | — | `TRUE` = só administradores acessam. |

## `permissoes`

Cada ação permitida dentro de um módulo (ex.: produtos + "cadastrar").

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `modulo_id` | `BIGINT UNSIGNED` | FK | Módulo ao qual a permissão pertence (`modulos.id`). |
| `acao` | `VARCHAR(30)` | — | Ação autorizada (ex.: `cadastrar`, `editar`). |
| `descricao` | `VARCHAR(255)` | — | Descrição textual da permissão. |

## `condicoes_pagamento`

Condições de pagamento reutilizáveis. Ex.: "30 dias", "3x de 30 em 30 dias".

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `nome` | `VARCHAR(100)` | UK | Nome da condição; não pode repetir. |
| `dias_primeiro_vencimento` | `SMALLINT UNSIGNED` | — | Quantidade de dias até o primeiro vencimento. |
| `intervalo_dias` | `SMALLINT UNSIGNED` | — | Intervalo em dias entre vencimentos. |
| `numero_parcelas_padrao` | `SMALLINT UNSIGNED` | — | Quantidade padrão de parcelas. |
| `ativo` | `BOOLEAN` | — | Indica se a condição está ativa. |

**Regras (CHECK):** `numero_parcelas_padrao >= 1`.

## `arquivos`

Informações dos arquivos enviados (fotos, logos, comprovantes, PDFs). O arquivo em si fica na pasta `public/uploads/`; aqui fica só o caminho.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `enviado_por` | `BIGINT UNSIGNED` | FK | Usuário que enviou o arquivo (`usuarios.id`). |
| `nome_original` | `VARCHAR(255)` | — | Nome original do arquivo enviado. |
| `caminho_armazenamento` | `VARCHAR(500)` | — | Caminho do arquivo armazenado. |
| `mime_type` | `VARCHAR(100)` | — | Tipo do arquivo (ex.: `image/png`). |
| `tamanho_bytes` | `BIGINT UNSIGNED` | — | Tamanho do arquivo em bytes. |
| `sha256` | `CHAR(64)` | — | Hash SHA-256 para conferir a integridade. |
| `criado_em` | `DATETIME` | — | Data e hora do envio. |

## `pessoa_anexos`

Tabela intermediária (N:N) entre pessoas e arquivos: documentos anexados ao cadastro (RG, contrato social...).

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `pessoa_id` | `BIGINT UNSIGNED` | PK, FK | Pessoa associada (`pessoas.id`). |
| `arquivo_id` | `BIGINT UNSIGNED` | PK, FK | Arquivo anexado (`arquivos.id`). |
| `descricao` | `VARCHAR(255)` | — | Descrição do anexo. |

## `auditoria`

Registro de quem fez o quê no sistema (gravado pelo PHP, pela classe `Auditoria`).

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `usuario_id` | `BIGINT UNSIGNED` | FK | Usuário que fez a ação (`usuarios.id`). |
| `entidade` | `VARCHAR(80)` | — | Nome da tabela afetada. |
| `registro_id` | `BIGINT UNSIGNED` | — | Id do registro afetado. |
| `acao` | `VARCHAR(40)` | — | Ação realizada (ex.: `CRIAR`, `ALTERAR`, `GERAR`, `FINALIZAR`). |
| `detalhes` | `JSON` | — | Detalhes da ocorrência em formato JSON. |
| `criado_em` | `DATETIME` | — | Data e hora da ação. |

## `pessoas`

Pessoas físicas ou jurídicas: clientes que alugam e fornecedores de produtos e de contêineres.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `condicao_pagamento_id` | `BIGINT UNSIGNED` | FK | Condição de pagamento padrão (`condicoes_pagamento.id`). |
| `foto_arquivo_id` | `BIGINT UNSIGNED` | FK | Arquivo da foto da pessoa (`arquivos.id`). |
| `criado_por` | `BIGINT UNSIGNED` | FK | Usuário que criou o cadastro (`usuarios.id`). |
| `tipo_cadastro` | `ENUM('CLIENTE','FORNECEDOR','AMBOS')` | — | Se a pessoa é cliente, fornecedora ou os dois. |
| `tipo_pessoa` | `ENUM('FISICA','JURIDICA')` | — | Pessoa física ou jurídica. |
| `nome_razao_social` | `VARCHAR(200)` | — | Nome da pessoa ou razão social da empresa. |
| `nome_fantasia` | `VARCHAR(200)` | — | Nome fantasia, quando pessoa jurídica. |
| `cpf_cnpj` | `VARCHAR(14)` | UK | CPF ou CNPJ, só números; não pode repetir. |
| `email` | `VARCHAR(254)` | — | E-mail para contato. |
| `telefone` | `VARCHAR(25)` | — | Telefone para contato. |
| `data_nascimento` | `DATE` | — | Data de nascimento. |
| `nacionalidade` | `VARCHAR(80)` | — | Nacionalidade. |
| `profissao` | `VARCHAR(100)` | — | Profissão. |
| `rg` | `VARCHAR(30)` | — | Número do RG. |
| `inscricao_estadual` | `VARCHAR(30)` | — | Inscrição estadual, quando aplicável. |
| `representante_legal` | `VARCHAR(150)` | — | Nome do representante legal. |
| `cpf_representante` | `VARCHAR(11)` | — | CPF do representante legal. |
| `limite_credito` | `DECIMAL(14,2)` | — | Limite de crédito do cadastro. |
| `permite_ultrapassar_limite` | `BOOLEAN` | — | Indica se o limite de crédito pode ser ultrapassado. |
| `ativo` | `BOOLEAN` | — | Indica se o cadastro está ativo. |
| `criado_em` | `DATETIME` | — | Data e hora de criação do registro. |
| `atualizado_em` | `DATETIME` | — | Data e hora da última atualização do registro. |

**Regras (CHECK):** `limite_credito >= 0`.

## `enderecos_pessoa`

Endereço **cadastral** de uma pessoa: onde o cliente reside ou onde a empresa fica. Relacionamento **1:1** com `pessoas`: como `pessoa_id` é `UNIQUE`, cada pessoa tem um único endereço. O local de entrega dos contêineres não fica aqui; ele pertence ao contrato (`contrato_enderecos_entrega`).

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `pessoa_id` | `BIGINT UNSIGNED` | FK, UK | Pessoa dona do endereço (`pessoas.id`); obrigatório e não pode repetir. |
| `cep` | `VARCHAR(8)` | — | CEP, só números. |
| `rua` | `VARCHAR(200)` | — | Rua ou logradouro. |
| `numero` | `VARCHAR(20)` | — | Número do imóvel. |
| `bairro` | `VARCHAR(100)` | — | Bairro. |
| `cidade` | `VARCHAR(100)` | — | Cidade. |
| `uf` | `CHAR(2)` | — | Sigla do estado. |
| `complemento` | `VARCHAR(150)` | — | Complemento. |

## `empresas`

Dados da própria Casa Barretto (locadora), usados no cabeçalho dos contratos.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `logo_arquivo_id` | `BIGINT UNSIGNED` | FK | Arquivo do logotipo (`arquivos.id`). |
| `atualizado_por` | `BIGINT UNSIGNED` | FK | Usuário da última atualização (`usuarios.id`). |
| `razao_social` | `VARCHAR(200)` | — | Razão social da empresa. |
| `nome_fantasia` | `VARCHAR(200)` | — | Nome fantasia. |
| `cnpj` | `VARCHAR(14)` | UK | CNPJ, só números; não pode repetir. |
| `email` | `VARCHAR(254)` | — | E-mail. |
| `telefone` | `VARCHAR(25)` | — | Telefone. |
| `cep` | `VARCHAR(8)` | — | CEP. |
| `rua` | `VARCHAR(200)` | — | Rua ou logradouro. |
| `numero` | `VARCHAR(20)` | — | Número. |
| `bairro` | `VARCHAR(100)` | — | Bairro. |
| `cidade` | `VARCHAR(100)` | — | Cidade. |
| `uf` | `CHAR(2)` | — | Sigla do estado. |
| `complemento` | `VARCHAR(150)` | — | Complemento. |
| `atualizado_em` | `DATETIME` | — | Data e hora da última atualização. |

## `preferencias_contrato`

Configurações dos contratos da empresa. Relacionamento 1:1 com `empresas`: `empresa_id` é ao mesmo tempo PK e FK.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `empresa_id` | `BIGINT UNSIGNED` | PK, FK | Empresa dona das preferências (`empresas.id`). |
| `numeracao_automatica` | `BOOLEAN` | — | Indica se a numeração é gerada automaticamente. |
| `prefixo_contrato` | `VARCHAR(20)` | — | Prefixo da numeração dos contratos. |
| `proximo_numero_contrato` | `BIGINT UNSIGNED` | — | Próximo número de contrato. |
| `prefixo_locacao` | `VARCHAR(20)` | — | Prefixo da numeração das locações. |
| `proximo_numero_locacao` | `BIGINT UNSIGNED` | — | Próximo número de locação. |
| `condicoes_gerais` | `TEXT` | — | Texto padrão das condições gerais do contrato. |
| `regra_vencimento` | `ENUM('DIA_FIXO','DATA_INICIO')` | — | Vencimento em dia fixo do mês ou contado a partir do início do contrato. |
| `dias_alerta_vencimento` | `SMALLINT UNSIGNED` | — | Antecedência, em dias, dos alertas de vencimento. |
| `contagem_diarias` | `ENUM('CORRIDOS','UTEIS')` | — | Diárias contadas em dias corridos ou úteis. |
| `moeda` | `CHAR(3)` | — | Código da moeda (ex.: `BRL`). |
| `casas_decimais` | `TINYINT UNSIGNED` | — | Casas decimais na apresentação dos valores. |
| `formato_pdf` | `ENUM('A4','CARTA')` | — | Tamanho do papel do PDF. |
| `exibir_produtos` | `BOOLEAN` | — | Mostrar os produtos no documento. |
| `exibir_diarias` | `BOOLEAN` | — | Mostrar as diárias no documento. |
| `exibir_subtotais` | `BOOLEAN` | — | Mostrar os subtotais no documento. |
| `exibir_total` | `BOOLEAN` | — | Mostrar o total no documento. |

**Regras (CHECK):** `casas_decimais <= 4`.

## `categorias`

Categorias de produto. Ex.: Container Escritório, Container Almoxarifado.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `nome` | `VARCHAR(100)` | UK | Nome da categoria; não pode repetir. |
| `ativo` | `BOOLEAN` | — | Indica se a categoria está ativa. |

## `produtos`

Produto = **modelo** que pode ser alugado (ex.: "Contêiner Modelo B (2,50 m)"). Cada contêiner real desse modelo fica em `unidades_fisicas`.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `categoria_id` | `BIGINT UNSIGNED` | FK | Categoria do produto (`categorias.id`). |
| `fornecedor_id` | `BIGINT UNSIGNED` | FK | Fornecedor principal do modelo (`pessoas.id`). O fornecedor de cada contêiner fica em `unidades_fisicas.fornecedor_id`. |
| `criado_por` | `BIGINT UNSIGNED` | FK | Usuário que cadastrou (`usuarios.id`). |
| `codigo` | `VARCHAR(40)` | UK | Código do produto; não pode repetir. |
| `nome` | `VARCHAR(200)` | — | Nome do produto. |
| `descricao` | `VARCHAR(500)` | — | Descrição do produto. |
| `valor_total_bem` | `DECIMAL(14,2)` | — | Valor estimado do bem. |
| `limite_inicial` | `INT UNSIGNED` | — | Limite inicial de unidades. |
| `limite_maximo` | `INT UNSIGNED` | — | Limite máximo de unidades. |
| `maximo_estoque` | `INT UNSIGNED` | — | Quantidade máxima em estoque. |
| `ativo` | `BOOLEAN` | — | Indica se o produto está ativo. |
| `criado_em` | `DATETIME` | — | Data e hora de criação do registro. |

**Regras (CHECK):** `valor_total_bem >= 0`; `limite_maximo >= limite_inicial`.

## `precos_produto`

Preços do produto por periodicidade. A chave primária é a combinação produto + periodicidade: cada produto tem no máximo um preço para cada periodicidade.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `produto_id` | `BIGINT UNSIGNED` | PK, FK | Produto (`produtos.id`). |
| `periodicidade` | `ENUM('DIARIA','SEMANAL','QUINZENAL','MENSAL')` | PK | Período de cobrança do preço. O sistema usa `DIARIA`, `QUINZENAL` e `MENSAL`. |
| `valor` | `DECIMAL(14,2)` | — | Valor cobrado no período. |

**Regras (CHECK):** `valor >= 0`.

## `unidades_fisicas`

Unidade física = cada contêiner real, com código próprio (ex.: `CB-020-001`). Um mesmo modelo pode ser comprado de fornecedores diferentes e por preços diferentes, por isso a origem da compra fica em cada contêiner.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `produto_id` | `BIGINT UNSIGNED` | FK | Modelo do contêiner (`produtos.id`). |
| `codigo` | `VARCHAR(50)` | UK | Identificação pintada no contêiner; não pode repetir. |
| `estado_operacional` | `ENUM('DISPONIVEL','LOCADA','MANUTENCAO','INATIVA')` | — | Situação atual do contêiner. |
| `localidade` | `VARCHAR(200)` | — | Onde o contêiner está agora. |
| `ultima_vistoria_em` | `DATETIME` | — | Data e hora da última vistoria. |
| `observacoes` | `TEXT` | — | Observações. |
| `fornecedor_id` | `BIGINT UNSIGNED` | FK | De quem o contêiner foi comprado (`pessoas.id`, tipo `FORNECEDOR` ou `AMBOS`). |
| `valor_compra` | `DECIMAL(14,2)` | — | Quanto foi pago por este contêiner. |
| `data_compra` | `DATE` | — | Quando foi comprado (opcional). |
| `criado_em` | `DATETIME` | — | Data e hora de criação do registro (entrada no estoque). |

**Regras (CHECK):** `valor_compra >= 0`.

> As colunas `fornecedor_id`, `valor_compra` e `data_compra` são preenchidas pelo **Ajustar estoque** (entrada) e pela quantidade inicial no cadastro do produto. Em bancos antigos, a migração 003 cria as colunas e preenche os contêineres existentes com o fornecedor e o valor do bem do produto.

## `manutencoes`

Manutenções de um contêiner (preventiva, corretiva...).

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `unidade_id` | `BIGINT UNSIGNED` | FK | Contêiner em manutenção (`unidades_fisicas.id`). |
| `responsavel_usuario_id` | `BIGINT UNSIGNED` | FK | Usuário responsável (`usuarios.id`). |
| `criado_por` | `BIGINT UNSIGNED` | FK | Usuário que registrou (`usuarios.id`). |
| `tipo` | `VARCHAR(100)` | — | Tipo da manutenção (ex.: preventiva, corretiva). |
| `prioridade` | `ENUM('BAIXA','MEDIA','ALTA','URGENTE')` | — | Prioridade da manutenção. |
| `status` | `ENUM('AGENDADA','EM_ANDAMENTO','CONCLUIDA','CANCELADA')` | — | Situação da manutenção. |
| `data_prevista` | `DATETIME` | — | Saída prevista do contêiner para a manutenção. |
| `previsao_retorno` | `DATETIME` | — | Dia previsto para o contêiner voltar ao pátio. Ele fica bloqueado na agenda até o fim desse dia (e continua bloqueado se a manutenção não for concluída). |
| `iniciada_em` | `DATETIME` | — | Data e hora de início. |
| `concluida_em` | `DATETIME` | — | Data e hora de conclusão. |
| `responsavel_externo` | `VARCHAR(150)` | — | Empresa ou pessoa de fora que fez o serviço. |
| `descricao` | `TEXT` | — | Descrição do serviço. |
| `custo` | `DECIMAL(14,2)` | — | Custo da manutenção. |
| `criado_em` | `DATETIME` | — | Data e hora de criação do registro. |

**Regras (CHECK):** `custo >= 0`; `concluida_em >= iniciada_em` (não termina antes de começar); `previsao_retorno >= data_prevista` (não volta antes de sair).

## `contratos`

Contrato de locação. Os campos `*_snapshot` guardam uma cópia dos dados no dia da assinatura, para o contrato não mudar se o cadastro do cliente ou da empresa mudar depois. O local de entrega fica na tabela `contrato_enderecos_entrega`.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `empresa_id` | `BIGINT UNSIGNED` | FK | Empresa locadora (`empresas.id`). |
| `cliente_id` | `BIGINT UNSIGNED` | FK | Pessoa que aluga (`pessoas.id`). |
| `condicao_pagamento_id` | `BIGINT UNSIGNED` | FK | Condição de pagamento (`condicoes_pagamento.id`). |
| `criado_por` | `BIGINT UNSIGNED` | FK | Usuário que criou (`usuarios.id`). |
| `numero_locacao` | `VARCHAR(50)` | UK | Número da locação; não pode repetir. |
| `numero_contrato` | `VARCHAR(50)` | UK | Número do contrato; não pode repetir. |
| `data_emissao` | `DATE` | — | Data de emissão. |
| `prazo` | `ENUM('DETERMINADO','INDETERMINADO')` | — | Tipo de prazo do contrato. |
| `data_inicio` | `DATE` | — | Data de início da locação. |
| `data_fim` | `DATE` | — | Data de término; vazio quando o prazo é indeterminado. |
| `periodicidade` | `ENUM('DIARIA','SEMANAL','QUINZENAL','MENSAL')` | — | Período de cobrança. |
| `status` | `ENUM('RASCUNHO','ATIVO','FINALIZADO','CANCELADO')` | — | Situação do contrato. |
| `dia_vencimento` | `TINYINT UNSIGNED` | — | Dia do mês do vencimento. |
| `primeiro_vencimento` | `DATE` | — | Data do primeiro vencimento. |
| `numero_parcelas` | `SMALLINT UNSIGNED` | — | Quantidade de parcelas. |
| `frete_deslocamento` | `DECIMAL(14,2)` | — | Valor do frete/deslocamento. |
| `outros_valores` | `DECIMAL(14,2)` | — | Outros valores cobrados. |
| `caucao` | `DECIMAL(14,2)` | — | Valor da caução. |
| `observacoes` | `TEXT` | — | Observações. |
| `condicoes_gerais_snapshot` | `TEXT` | — | Cópia das condições gerais no dia da assinatura. |
| `dados_cliente_snapshot` | `JSON` | — | Cópia dos dados do cliente no dia da assinatura. |
| `dados_empresa_snapshot` | `JSON` | — | Cópia dos dados da empresa no dia da assinatura. |
| `criado_em` | `DATETIME` | — | Data e hora de criação. |
| `finalizado_em` | `DATETIME` | — | Data e hora da finalização. |
| `cancelado_em` | `DATETIME` | — | Data e hora do cancelamento. |
| `motivo_cancelamento` | `VARCHAR(500)` | — | Motivo do cancelamento. |

**Regras (CHECK):** `data_fim >= data_inicio`; `dia_vencimento` entre 1 e 31; `frete_deslocamento`, `outros_valores` e `caucao >= 0`; `numero_parcelas >= 1`.

## `contrato_enderecos_entrega`

**Tabela nova.** Local de entrega/instalação dos contêineres de um contrato. Relacionamento **1:1** com `contratos` (`contrato_id` é `UNIQUE`). O endereço pertence ao contrato: mudar o cadastro do cliente depois não altera a entrega.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `contrato_id` | `BIGINT UNSIGNED` | FK, UK | Contrato (`contratos.id`); obrigatório e não pode repetir. |
| `endereco_do_cliente` | `BOOLEAN` | — | `TRUE` = cópia do endereço cadastral do cliente (atualizada ao gerar o contrato); `FALSE` = endereço digitado no próprio contrato. |
| `cep` | `VARCHAR(8)` | — | CEP. |
| `rua` | `VARCHAR(200)` | — | Rua ou logradouro. |
| `numero` | `VARCHAR(20)` | — | Número. |
| `bairro` | `VARCHAR(100)` | — | Bairro. |
| `cidade` | `VARCHAR(100)` | — | Cidade. |
| `uf` | `CHAR(2)` | — | Sigla do estado. |
| `complemento` | `VARCHAR(150)` | — | Complemento. |
| `referencia` | `VARCHAR(150)` | — | Ponto de referência para a equipe de entrega. |

## `contrato_versoes`

**Tabela nova.** Versões (segunda via) do contrato. Antes de cada correção de um contrato já gerado, o sistema guarda uma cópia completa de como ele estava. `versao = 1` é o original.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `contrato_id` | `BIGINT UNSIGNED` | FK | Contrato (`contratos.id`); obrigatório. |
| `versao` | `INT UNSIGNED` | — | Número da versão (1 = original, 2, 3...); obrigatório. |
| `dados` | `JSON` | — | Contrato completo como estava nesta versão; obrigatório. |
| `motivo` | `VARCHAR(500)` | — | Por que esta versão foi substituída; obrigatório. |
| `alteracoes` | `VARCHAR(255)` | — | O que mudou (ex.: "Local de entrega, Vencimentos"). |
| `alterado_por` | `BIGINT UNSIGNED` | FK | Usuário que fez a alteração que substituiu esta versão (`usuarios.id`). |
| `alterado_em` | `DATETIME` | — | Data e hora da alteração; obrigatório. |

**Regras:** `UNIQUE (contrato_id, versao)`: o mesmo contrato não pode ter duas versões com o mesmo número.

## `contrato_itens`

Itens do contrato: quais produtos foram alugados, quantidade e valores. Funciona como a tabela intermediária entre contratos e produtos (N:N).

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `contrato_id` | `BIGINT UNSIGNED` | FK | Contrato (`contratos.id`). |
| `produto_id` | `BIGINT UNSIGNED` | FK | Produto alugado (`produtos.id`). |
| `descricao_snapshot` | `VARCHAR(500)` | — | Descrição do produto no dia do contrato. |
| `valor_unitario_bem_snapshot` | `DECIMAL(14,2)` | — | Valor do bem no dia do contrato. |
| `quantidade` | `INT UNSIGNED` | — | Quantidade alugada. |
| `periodicidade` | `ENUM('DIARIA','SEMANAL','QUINZENAL','MENSAL')` | — | Período de cobrança do item. |
| `numero_periodos` | `DECIMAL(10,4)` | — | Quantos períodos foram cobrados. |
| `valor_unitario` | `DECIMAL(14,2)` | — | Valor unitário cobrado. |
| `desconto` | `DECIMAL(14,2)` | — | Desconto aplicado. |
| `outros` | `DECIMAL(14,2)` | — | Outros valores do item. |
| `subtotal` | `DECIMAL(14,2)` | — | Total calculado do item. |

**Regras (CHECK):** `quantidade > 0`; `valor_unitario`, `desconto`, `outros` e `subtotal >= 0`.

## `agenda_unidades`

Agenda de ocupação dos contêineres (por locação ou por manutenção). É por esta tabela que se sabe se um contêiner está livre em um período (tela **Consultar disponibilidade** e **Novo contrato**).

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `unidade_id` | `BIGINT UNSIGNED` | FK | Contêiner ocupado (`unidades_fisicas.id`); pode ficar vazio até o contêiner ser escolhido. |
| `produto_id` | `BIGINT UNSIGNED` | FK | Modelo reservado (`produtos.id`). |
| `contrato_item_id` | `BIGINT UNSIGNED` | FK | Item de contrato (`contrato_itens.id`); preenchido quando a ocupação é uma locação. |
| `manutencao_id` | `BIGINT UNSIGNED` | FK | Manutenção (`manutencoes.id`); preenchido quando a ocupação é uma manutenção. |
| `criado_por` | `BIGINT UNSIGNED` | FK | Usuário que registrou (`usuarios.id`). |
| `inicio` | `DATETIME` | — | Início do período. |
| `fim` | `DATETIME` | — | Fim do período. |
| `status` | `ENUM('RESERVADA','EM_USO','DEVOLVIDA','MANUTENCAO','CANCELADA')` | — | Situação da ocupação. |
| `devolvida_em` | `DATETIME` | — | Data e hora da devolução. |

**Regras (CHECK):** `fim > inicio`.

## `contrato_documentos`

Documentos gerados para o contrato (PDF do contrato, aditivos...), com versão. Tabela prevista no modelo para guardar os PDFs gerados; o sistema em PHP ainda não grava nela. O histórico de alterações do contrato fica em `contrato_versoes`.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `contrato_id` | `BIGINT UNSIGNED` | FK | Contrato (`contratos.id`). |
| `arquivo_id` | `BIGINT UNSIGNED` | FK | Arquivo do documento (`arquivos.id`). |
| `gerado_por` | `BIGINT UNSIGNED` | FK | Usuário que gerou (`usuarios.id`). |
| `versao` | `INT UNSIGNED` | — | Versão do documento. |
| `tipo` | `ENUM('CONTRATO','ADITIVO','RECIBO','TERMO_DEVOLUCAO')` | — | Tipo do documento. |
| `gerado_em` | `DATETIME` | — | Data e hora da geração. |

**Regras (CHECK):** `versao >= 1`.

## `parcelas`

Parcelas a receber de cada contrato. Valor devido da parcela = `valor_original + acrescimo - desconto`.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `contrato_id` | `BIGINT UNSIGNED` | FK | Contrato (`contratos.id`). |
| `numero` | `INT UNSIGNED` | — | Número da parcela (1ª, 2ª, 3ª...). |
| `competencia` | `DATE` | — | Mês a que a parcela se refere. |
| `vencimento` | `DATE` | — | Data de vencimento. |
| `valor_original` | `DECIMAL(14,2)` | — | Valor original da parcela. |
| `acrescimo` | `DECIMAL(14,2)` | — | Acréscimo aplicado. |
| `desconto` | `DECIMAL(14,2)` | — | Desconto aplicado. |
| `cancelada` | `BOOLEAN` | — | Indica se a parcela foi cancelada. |
| `observacoes` | `VARCHAR(500)` | — | Observações. |

**Regras (CHECK):** `valor_original`, `acrescimo` e `desconto >= 0`.

## `pagamentos`

Pagamentos recebidos. Um estorno não apaga o pagamento: apenas preenche `estornado_em`.

| Campo | Tipo | Chave | Descrição |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK | Identificador único do registro. |
| `parcela_id` | `BIGINT UNSIGNED` | FK | Parcela paga (`parcelas.id`). |
| `comprovante_arquivo_id` | `BIGINT UNSIGNED` | FK | Arquivo do comprovante (`arquivos.id`). |
| `registrado_por` | `BIGINT UNSIGNED` | FK | Usuário que registrou (`usuarios.id`). |
| `estornado_por` | `BIGINT UNSIGNED` | FK | Usuário que estornou (`usuarios.id`). |
| `valor` | `DECIMAL(14,2)` | — | Valor pago. |
| `pago_em` | `DATETIME` | — | Data e hora do pagamento. |
| `forma` | `ENUM('DINHEIRO','PIX','CARTAO_CREDITO','CARTAO_DEBITO','BOLETO','TRANSFERENCIA')` | — | Forma de pagamento. |
| `estornado_em` | `DATETIME` | — | Data e hora do estorno. |
| `motivo_estorno` | `VARCHAR(500)` | — | Motivo do estorno. |
| `criado_em` | `DATETIME` | — | Data e hora do registro. |

**Regras (CHECK):** `valor > 0`.

---

## Tabelas auxiliares criadas pelas triggers

Além das 29 tabelas da migração, os scripts de triggers criam **3 tabelas de histórico**, preenchidas automaticamente pelo próprio banco (ninguém grava nelas pelo PHP). Elas só existem depois que os scripts da pasta `database/triggers/` são importados. O detalhe de cada trigger está na página **7 - Comandos SQL Avançado**.

| Tabela | Criada por | Quem grava | O que guarda |
|---|---|---|---|
| `historico_estado_unidades` | `trg_triggers_avancadas_sgcb.sql` | Trigger `trg_unidades_historico_estado` | Cada mudança de estado ou de local de um contêiner (antes → depois). **Ativa no uso do sistema.** |
| `historico_precos_produto` | `trg_triggers_avancadas_sgcb.sql` | Trigger `trg_precos_produto_historico` | Cada mudança de preço de locação, com a variação em %. |
| `auditoria_pagamentos` | `trg_auditoria_pagamentos.sql` | Triggers `trg_pagamentos_auditoria_insert` e `trg_pagamentos_auditoria_update` | Inclusão, alteração e estorno de pagamentos, com valores antigos e novos. |

---

### Relações entre entidades

A cardinalidade é descrita da entidade de origem para a de destino. Quando o relacionamento usa uma tabela intermediária, ela aparece como destino.

| Entidade origem | Cardinalidade | Entidade destino | Relação |
|---|---|---|---|
| `modulos` | 1:N | `permissoes` | Um módulo possui várias permissões; cada permissão pertence a um módulo. |
| `cargos` | 1:N | `usuarios` | Um cargo pode ter vários usuários; cada usuário tem um cargo. |
| `cargos` | 1:N | `cargo_permissoes` | Registra as permissões de cada cargo (N:N entre cargos e permissões). |
| `permissoes` | 1:N | `cargo_permissoes` | Uma permissão pode estar em vários cargos. |
| `usuarios` | 1:N | `usuario_permissoes` | Permissões individuais concedidas ou negadas ao usuário. |
| `permissoes` | 1:N | `usuario_permissoes` | Uma permissão pode aparecer em várias exceções de usuários. |
| `usuarios` | 1:N | `sessoes_usuario` | Um usuário pode ter várias sessões. |
| `usuarios` | 1:N | `recuperacoes_senha` | Um usuário pode ter vários pedidos de recuperação de senha. |
| `usuarios` | 1:N | `arquivos` | Um usuário pode enviar vários arquivos. |
| `condicoes_pagamento` | 1:N | `pessoas` | Uma condição de pagamento pode ser usada por várias pessoas. |
| `arquivos` | 1:N | `pessoas` | Um arquivo pode ser a foto de um cadastro de pessoa. |
| `usuarios` | 1:N | `pessoas` | Um usuário pode criar vários cadastros. |
| `pessoas` | **1:1** | `enderecos_pessoa` | Cada pessoa tem um único endereço cadastral (`pessoa_id` é `UNIQUE`). |
| `pessoas` | 1:N | `pessoa_anexos` | Relaciona pessoas e arquivos anexados (N:N). |
| `arquivos` | 1:N | `pessoa_anexos` | Um arquivo pode ser anexado a cadastros de pessoas. |
| `arquivos` | 1:N | `empresas` | Um arquivo pode ser o logotipo da empresa. |
| `usuarios` | 1:N | `empresas` | Um usuário pode atualizar o cadastro da empresa. |
| `empresas` | 1:1 | `preferencias_contrato` | Cada empresa tem um registro de preferências (`empresa_id` é PK e FK). |
| `categorias` | 1:N | `produtos` | Uma categoria agrupa vários produtos. |
| `pessoas` | 1:N | `produtos` | Uma pessoa pode ser fornecedora de vários produtos. |
| `usuarios` | 1:N | `produtos` | Um usuário pode cadastrar vários produtos. |
| `produtos` | 1:N | `precos_produto` | Um produto tem um preço por periodicidade. |
| `produtos` | 1:N | `unidades_fisicas` | Um produto (modelo) possui várias unidades físicas (contêineres). |
| `pessoas` | 1:N | `unidades_fisicas` | Um fornecedor pode ter vendido vários contêineres (`fornecedor_id`). |
| `unidades_fisicas` | 1:N | `manutencoes` | Um contêiner pode ter várias manutenções. |
| `usuarios` | 1:N | `manutencoes` | Usuários podem ser responsáveis por manutenções ou registrá-las. |
| `empresas` | 1:N | `contratos` | Uma empresa pode ter vários contratos. |
| `pessoas` | 1:N | `contratos` | Um cliente pode ter vários contratos. |
| `condicoes_pagamento` | 1:N | `contratos` | Uma condição de pagamento pode ser usada em vários contratos. |
| `usuarios` | 1:N | `contratos` | Um usuário pode criar vários contratos. |
| `contratos` | **1:1** | `contrato_enderecos_entrega` | Cada contrato tem um único local de entrega (`contrato_id` é `UNIQUE`). |
| `contratos` | 1:N | `contrato_versoes` | Um contrato pode ter várias versões guardadas (segunda via). |
| `usuarios` | 1:N | `contrato_versoes` | Um usuário pode fazer várias correções de contrato. |
| `contratos` | 1:N | `contrato_itens` | Um contrato tem vários itens. |
| `produtos` | 1:N | `contrato_itens` | Um produto pode aparecer em vários itens de contrato (N:N entre contratos e produtos). |
| `unidades_fisicas` | 1:N | `agenda_unidades` | Um contêiner pode ter vários períodos na agenda. |
| `produtos` | 1:N | `agenda_unidades` | Um modelo pode ter várias reservas na agenda, antes do contêiner ser escolhido. |
| `contrato_itens` | 1:N | `agenda_unidades` | Um item de contrato pode gerar vários registros na agenda. |
| `manutencoes` | 1:N | `agenda_unidades` | Uma manutenção pode ocupar períodos na agenda. |
| `usuarios` | 1:N | `agenda_unidades` | Um usuário pode registrar vários períodos na agenda. |
| `contratos` | 1:N | `contrato_documentos` | Um contrato pode ter vários documentos ou versões. |
| `arquivos` | 1:N | `contrato_documentos` | Um arquivo pode ser um documento de contrato. |
| `usuarios` | 1:N | `contrato_documentos` | Um usuário pode gerar vários documentos. |
| `contratos` | 1:N | `parcelas` | Um contrato gera várias parcelas. |
| `parcelas` | 1:N | `pagamentos` | Uma parcela pode ter vários pagamentos (incluindo estornos). |
| `arquivos` | 1:N | `pagamentos` | Um arquivo pode ser o comprovante de um pagamento. |
| `usuarios` | 1:N | `pagamentos` | Usuários registram pagamentos e estornos. |
| `usuarios` | 1:N | `auditoria` | Um usuário pode gerar vários registros de auditoria. |
