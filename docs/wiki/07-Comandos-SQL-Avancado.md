## 7 - Comandos SQL Avançado

Esta página documenta os recursos avançados de SQL do banco `sgcb`: consultas salvas (**views**), blocos de comandos salvos no banco (**stored procedures**), **funções** e **triggers**. Cada item traz o que faz, o código, como usar e, quando ele é usado pelo sistema, **em qual tela ele funciona**.

## Sumário

0. [★ Recursos em uso no sistema (resumo)](#-recursos-em-uso-no-sistema)
1. [View simples](#1-view-simples)
2. [View complexa](#2-view-complexa)
3. [Procedure simples](#3-procedure-simples)
4. [Procedures com parâmetros](#4-procedures-com-parâmetros)
5. [Funções (functions)](#5-funções-functions)
6. [Triggers](#6-triggers)
7. [Triggers avançadas](#7-triggers-avançadas)

## Antes de começar

- **Arquivos no repositório:**

  | Pasta | Arquivo | Conteúdo |
  |---|---|---|
  | `database/views/` | `vw_unidades_fisicas.sql` | View simples |
  | `database/views/` | `vw_resumo_parcelas_contratos.sql` | View complexa |
  | `database/procedures/` | `sp_consultar_unidades_disponiveis.sql` | Procedure simples (`IN` + `OUT`) |
  | `database/procedures/` | `sp_com_parametros.sql` | 10 procedures com parâmetros |
  | `database/functions/` | `fn_funcoes_sgcb.sql` | 5 funções |
  | `database/triggers/` | `trg_auditoria_pagamentos.sql` | 3 triggers de auditoria de pagamentos + tabela `auditoria_pagamentos` |
  | `database/triggers/` | `trg_triggers_avancadas_sgcb.sql` | 5 triggers avançadas + tabelas `historico_estado_unidades` e `historico_precos_produto` |

- **Pré-requisito:** as 29 tabelas da migração `database/migrations/001_create_schema_casa_barretto.sql` precisam existir.
- **Como criar no banco:** no phpMyAdmin, selecione o banco `sgcb`, abra a aba **Importar** e envie o arquivo `.sql`. Para procedures, funções e triggers, use sempre a aba Importar (e não a aba SQL), porque os arquivos usam `DELIMITER`.
- **Para recriar um objeto que já existe:** apague antes com `DROP VIEW`, `DROP PROCEDURE`, `DROP FUNCTION` ou `DROP TRIGGER` + nome, e importe o arquivo de novo. (As views usam `CREATE OR REPLACE`, então podem ser reimportadas direto.)
- **Dados de exemplo:** os resultados das seções 1 a 3 usam `database/seeds/seed_teste_procedures.sql`; os da seção 4 usam os seeds do projeto (`database/seeds`).
- Nos exemplos com `SELECT *`, são mostradas só as colunas principais.

> **Importante:** o sistema em PHP **depende** das views, das procedures `ConsultarUnidadesDisponiveis` e `BuscarUnidadesPorProdutoEstado` e da função `fn_valor_total_contrato`. Se elas não forem importadas, as telas listadas abaixo dão erro ao carregar.

---

## ★ Recursos em uso no sistema

Esta é a parte principal da página: **quais recursos SQL o sistema realmente usa e em qual tela**. O caminho é sempre: **tela** (`public/admin/...`) → **JavaScript** (`public/assets/js/...`) → **API** (`public/api/index.php`) → **Controller** (`src/Controllers/...`) → **Model** (`src/Models/...`) → **objeto SQL** no banco.

### Chamados diretamente pelo PHP

| # | Recurso | Tipo | Tela onde funciona | Rota da API | Onde é chamado no PHP | Para que serve na tela |
|---|---|---|---|---|---|---|
| 1 | ★ `vw_unidades_fisicas` | View simples | **Manutenções → Nova manutenção** (`admin/manutencoes/cadastro.php`) | `GET /api/manutencoes/opcoes` | `UnidadeFisica::listarParaManutencao()` | Preenche o campo **Contêiner** com os contêineres `DISPONIVEL`, já com o nome do modelo, sem repetir o JOIN no PHP. |
| 2 | ★ `vw_resumo_parcelas_contratos` | View complexa | **Contratos de Locação** (`admin/locacoes/index.php`) | `GET /api/contratos` | `Contrato::listarContratos()` | Traz para cada contrato da lista o **total de parcelas** e o **último vencimento** (`LEFT JOIN` na view). |
| 3 | ★ `ConsultarUnidadesDisponiveis` | Procedure simples (`IN`/`OUT`) | **Consultar disponibilidade** (botão em Contratos de Locação e em Produtos), **Produtos → Dados do produto**, **Novo contrato** (escolha dos contêineres) e retorno do **Editar produto / Ajustar estoque** | `GET /api/produtos/{id}/proximas-disponibilidades`, `GET /api/produtos/{id}`, `GET /api/contratos/unidades`, `POST /api/produtos/{id}` e `POST /api/produtos/{id}/estoque` | `Produto::buscarProduto()` | O parâmetro `OUT` (`@qtd`) informa **quantos contêineres do modelo estão disponíveis no pátio**. |
| 4 | ★ `BuscarUnidadesPorProdutoEstado` | Procedure com parâmetros | **Produtos → Dados do produto** (`admin/produtos/index.php`) | `GET /api/produtos/{id}` | `UnidadeFisica::listarPorProduto()` | Monta a **lista de contêineres do modelo**, chamando a procedure uma vez para cada estado (`DISPONIVEL`, `LOCADA`, `MANUTENCAO`, `INATIVA`). |
| 5 | ★ `fn_valor_total_contrato` | Função | **Dashboard** (`admin/dashboard.php`), quadro **Últimas locações** | `GET /api/dashboard` | `Dashboard::ultimasLocacoes()` | Calcula a coluna **Valor** de cada locação (itens + frete + outros valores). Só aparece para quem tem permissão financeira. |

### Disparados automaticamente pelo banco durante o uso das telas

Triggers não são chamadas pelo PHP: o próprio banco as executa quando a tabela é alterada. Depois de importadas, elas funcionam em todas as telas que gravam naquela tabela.

| # | Trigger | Tabela / momento | Telas que disparam | O que acontece |
|---|---|---|---|---|
| 6 | ★ `trg_unidades_historico_estado` | `unidades_fisicas` / `AFTER UPDATE` | **Gerar contrato** e **Iniciar locação** (→ `LOCADA`), **Finalizar** e **Cancelar contrato** (→ `DISPONIVEL`), **Iniciar manutenção** (→ `MANUTENCAO`), **Concluir** e **Cancelar manutenção** (→ `DISPONIVEL`), **Ajustar estoque** com saída (→ `INATIVA`) | Grava em `historico_estado_unidades` o estado/local de antes e de depois de cada contêiner. É a "vida" do contêiner. |
| 7 | `trg_pagamentos_auditoria_insert` | `pagamentos` / `AFTER INSERT` | **Financeiro → Registrar pagamento** (`Pagamento::processarPagamento()`) | Grava a inclusão em `auditoria_pagamentos`. |
| 8 | `trg_pagamentos_auditoria_update` | `pagamentos` / `AFTER UPDATE` | **Financeiro → Estornar pagamento** (`Pagamento::estornar()`) | Grava o estorno em `auditoria_pagamentos`, com valores antigos e novos. |
| 9 | `trg_pagamentos_valida_saldo` | `pagamentos` / `BEFORE INSERT` | **Financeiro → Registrar pagamento** | Segunda proteção: recusa pagamento em parcela cancelada ou acima do saldo (o PHP já confere antes). |
| 10 | `trg_contratos_regras_status` | `contratos` / `BEFORE UPDATE` | **Finalizar** e **Cancelar contrato** | Segunda proteção: contrato finalizado/cancelado não muda mais de status; cancelamento exige motivo; preenche a data se vier vazia. |
| 11 | `trg_manutencoes_regras_status` | `manutencoes` / `BEFORE UPDATE` | **Iniciar**, **Concluir** e **Cancelar manutenção** | Segunda proteção: manutenção concluída/cancelada não reabre; preenche `iniciada_em`/`concluida_em` se vierem vazias. |
| 12 | `trg_pagamentos_impede_exclusao` | `pagamentos` / `BEFORE DELETE` | Nenhuma (o sistema nunca apaga pagamento) | Bloqueia `DELETE` feito fora do sistema (phpMyAdmin, scripts). |
| 13 | `trg_precos_produto_historico` | `precos_produto` / `AFTER UPDATE` | **Produtos → Editar produto** (quando um preço já existente é alterado) | Grava em `historico_precos_produto` o valor antigo, o novo e a variação em %. |

As regras das triggers 9, 10 e 11 também existem no PHP (`src/Models`). No banco, elas valem mesmo para comandos feitos fora do sistema, e o uso normal das telas não é afetado.

### Criados para estudo (não são chamados pelo sistema)

| Recurso | Tipo | Observação |
|---|---|---|
| `BuscarProdutoPorId`, `BuscarProdutoPorNome`, `BuscarProdutosPorCategoria`, `ListarProdutosCategoriaPorNome`, `BuscarProdutosPorFaixaValor`, `BuscarContratosPorDataInicio`, `InserirProduto`, `AtualizarValorProduto`, `ExcluirProduto` | Procedures com parâmetros | Exercícios da lista (Aula 14). Funcionam no banco e podem ser chamadas com `CALL` no phpMyAdmin. |
| `fn_unidades_disponiveis`, `fn_situacao_parcela`, `fn_proximo_vencimento`, `fn_saldo_devedor_cliente` | Funções | Mesmas regras do PHP (`Produto`, `Parcela`, `Contrato`, `Cliente`), disponíveis para consultas e relatórios no banco. |

```mermaid
flowchart LR
    subgraph Telas
        T1[Nova manutenção]
        T2[Contratos de Locação]
        T3[Consultar disponibilidade]
        T4[Dados do produto]
        T5[Novo contrato]
        T6[Dashboard]
        T7[Financeiro]
        T8[Gerar / finalizar contrato<br/>Iniciar / concluir manutenção<br/>Ajustar estoque]
    end
    subgraph Banco sgcb
        V1[(vw_unidades_fisicas)]
        V2[(vw_resumo_parcelas_contratos)]
        P1[[ConsultarUnidadesDisponiveis]]
        P2[[BuscarUnidadesPorProdutoEstado]]
        F1{{fn_valor_total_contrato}}
        TR1>trg_unidades_historico_estado]
        TR2>triggers de pagamentos]
    end
    T1 --> V1
    T2 --> V2
    T3 --> P1
    T4 --> P1
    T4 --> P2
    T5 --> P1
    T6 --> F1
    T7 --> TR2
    T8 --> TR1
```

---

## 1. View simples

Uma view é uma consulta salva no banco que funciona como uma tabela: basta fazer `SELECT` nela, sem reescrever os `JOIN`s toda vez.

### ★ vw_unidades_fisicas

Lista todos os containers físicos já com o nome do produto (modelo) e da categoria. Junta as tabelas `unidades_fisicas`, `produtos` e `categorias`.

**Arquivo:** `database/views/vw_unidades_fisicas.sql`

> **★ Em uso no sistema — Manutenções → Nova manutenção.** Ao abrir o cadastro de manutenção, o `cadastro-manutencao.js` chama `GET /api/manutencoes/opcoes`. O método `UnidadeFisica::listarParaManutencao()` consulta a view e devolve só os contêineres `DISPONIVEL`, em ordem de código, para o campo **Contêiner**:
>
> ```sql
> SELECT unidade_id AS id, codigo_unidade AS codigo, produto
>   FROM vw_unidades_fisicas
>  WHERE estado_operacional = 'DISPONIVEL'
>  ORDER BY codigo_unidade;
> ```
>
> Contêiner locado, já em manutenção ou inativo não aparece na lista.

#### Código

```sql
CREATE OR REPLACE VIEW vw_unidades_fisicas AS
SELECT
  u.id                  AS unidade_id,       -- id do container
  u.codigo              AS codigo_unidade,   -- código pintado no container
  p.codigo              AS codigo_produto,   -- código do modelo
  p.nome                AS produto,          -- nome do modelo
  c.nome                AS categoria,        -- categoria do modelo
  u.estado_operacional,                      -- DISPONIVEL, LOCADA, MANUTENCAO...
  u.localidade,                              -- onde o container está
  u.ultima_vistoria_em                       -- data da última vistoria
FROM unidades_fisicas u
-- liga cada container ao seu modelo (produto)
INNER JOIN produtos p
ON p.id = u.produto_id
-- liga o modelo à sua categoria
INNER JOIN categorias c
ON c.id = p.categoria_id;
```

#### Colunas retornadas

| Coluna | Descrição |
|---|---|
| `unidade_id` | Id do container |
| `codigo_unidade` | Código de identificação do container |
| `codigo_produto` | Código do modelo |
| `produto` | Nome do modelo |
| `categoria` | Categoria do modelo |
| `estado_operacional` | `DISPONIVEL`, `LOCADA`, `MANUTENCAO` ou `INATIVA` |
| `localidade` | Onde o container está |
| `ultima_vistoria_em` | Data e hora da última vistoria |

#### Como usar

```sql
-- Todos os containers
SELECT * FROM vw_unidades_fisicas;

-- Só os disponíveis, em ordem de código
SELECT * FROM vw_unidades_fisicas
WHERE estado_operacional = 'DISPONIVEL'
ORDER BY codigo_unidade;
```

#### Exemplo de resultado

`SELECT * FROM vw_unidades_fisicas;`

| unidade_id | codigo_unidade | codigo_produto | produto | categoria | estado_operacional | localidade | ultima_vistoria_em |
|---|---|---|---|---|---|---|---|
| 1 | CB-001 | C20-ESC | Container 20 pés escritório | Escritório | DISPONIVEL | Pátio Itapira | NULL |
| 2 | CB-002 | C20-ESC | Container 20 pés escritório | Escritório | LOCADA | Obra Centro - Itapira | NULL |
| 3 | CB-003 | C20-ESC | Container 20 pés escritório | Escritório | DISPONIVEL | Pátio Itapira | NULL |
| 4 | CB-004 | C20-ESC | Container 20 pés escritório | Escritório | MANUTENCAO | Oficina | NULL |
| 5 | CB-101 | C40-ESC | Container 40 pés escritório | Escritório | DISPONIVEL | Pátio Itapira | NULL |
| 6 | CB-201 | C20-ALM | Container 20 pés almoxarifado | Almoxarifado | LOCADA | Obra Mogi Mirim | NULL |

---

## 2. View complexa

View que, além de juntar tabelas, faz cálculos e agrupamentos (contagem, soma, menor e maior valor) e entrega um resumo pronto.

### ★ vw_resumo_parcelas_contratos

Mostra uma linha por contrato com o resumo das parcelas: quantas são, o valor total a receber e o primeiro e o último vencimento. Junta as tabelas `contratos`, `pessoas` e `parcelas`.

**Regras do cálculo:**
- Parcelas canceladas não entram.
- Valor de cada parcela = `valor_original + acrescimo - desconto`.
- Só aparecem contratos que têm pelo menos uma parcela.

**Arquivo:** `database/views/vw_resumo_parcelas_contratos.sql`

> **★ Em uso no sistema — Contratos de Locação (lista).** O `contratos.js` chama `GET /api/contratos`, e o método `Contrato::listarContratos()` faz `LEFT JOIN` com a view para trazer, em cada linha da lista, o **total de parcelas** e o **último vencimento** do contrato:
>
> ```sql
> SELECT c.id, c.numero_contrato, ..., COALESCE(r.total_parcelas, 0) AS total_parcelas, r.ultimo_vencimento
>   FROM contratos c
>   JOIN pessoas p ON p.id = c.cliente_id
>   LEFT JOIN vw_resumo_parcelas_contratos r ON r.contrato_id = c.id
>  WHERE ...
> ```
>
> É `LEFT JOIN` porque rascunhos e contratos com todas as parcelas canceladas não aparecem na view; nesses casos a lista mostra 0 parcelas.

#### Código

```sql
CREATE OR REPLACE VIEW vw_resumo_parcelas_contratos AS
SELECT
  c.id                                                 AS contrato_id,          -- id do contrato
  c.numero_contrato,                                                            -- número impresso no contrato
  UPPER(p.nome_razao_social)                           AS cliente,              -- nome do cliente em maiúsculas
  c.status,                                                                     -- situação do contrato
  YEAR(c.data_inicio)                                  AS ano_inicio,           -- ano em que a locação começou
  COUNT(pa.id)                                         AS total_parcelas,       -- quantidade de parcelas
  SUM(pa.valor_original + pa.acrescimo - pa.desconto)  AS valor_total,          -- soma do valor devido
  MIN(pa.vencimento)                                   AS primeiro_vencimento,  -- vencimento mais antigo
  MAX(pa.vencimento)                                   AS ultimo_vencimento     -- vencimento mais distante
FROM contratos c
-- liga o contrato ao cliente que alugou
INNER JOIN pessoas p
ON p.id = c.cliente_id
-- liga o contrato às suas parcelas
INNER JOIN parcelas pa
ON pa.contrato_id = c.id
-- ignora parcelas canceladas antes de agrupar
WHERE pa.cancelada = FALSE
-- uma linha para cada contrato
GROUP BY
  c.id,
  c.numero_contrato,
  p.nome_razao_social,
  c.status,
  c.data_inicio;
```

#### Colunas retornadas

| Coluna | Descrição |
|---|---|
| `contrato_id` | Id do contrato |
| `numero_contrato` | Número do contrato |
| `cliente` | Nome ou razão social do cliente, em maiúsculas |
| `status` | Situação do contrato (`RASCUNHO`, `ATIVO`, `FINALIZADO`, `CANCELADO`) |
| `ano_inicio` | Ano de início da locação |
| `total_parcelas` | Quantidade de parcelas não canceladas |
| `valor_total` | Soma do valor das parcelas |
| `primeiro_vencimento` | Data do vencimento mais antigo |
| `ultimo_vencimento` | Data do vencimento mais distante |

#### Como usar

```sql
-- Resumo de todos os contratos
SELECT * FROM vw_resumo_parcelas_contratos;

-- Só os contratos ativos, do maior valor para o menor
SELECT * FROM vw_resumo_parcelas_contratos
WHERE status = 'ATIVO'
ORDER BY valor_total DESC;
```

#### Exemplo de resultado

`SELECT * FROM vw_resumo_parcelas_contratos;`

| contrato_id | numero_contrato | cliente | status | ano_inicio | total_parcelas | valor_total | primeiro_vencimento | ultimo_vencimento |
|---|---|---|---|---|---|---|---|---|
| 1 | CT-0001 | CONSTRUTORA EXEMPLO LTDA | ATIVO | 2026 | 3 | 13650.00 | 2026-11-10 | 2027-01-10 |
| 2 | CT-0002 | CONSTRUTORA EXEMPLO LTDA | ATIVO | 2026 | 1 | 1600.00 | 2026-11-10 | 2026-11-10 |
| 3 | CT-0003 | CONSTRUTORA EXEMPLO LTDA | RASCUNHO | 2026 | 1 | 2000.00 | 2026-12-10 | 2026-12-10 |

No contrato 3, uma das duas parcelas está cancelada, por isso aparece só 1.

---

## 3. Procedure simples

Uma stored procedure é um bloco de comandos SQL salvo no banco e executado com `CALL`. Esta é a versão mais simples do projeto: recebe só o id do produto (`IN`) e devolve a quantidade encontrada (`OUT`).

**Arquivo:** `database/procedures/sp_consultar_unidades_disponiveis.sql`

### ★ ConsultarUnidadesDisponiveis

Recebe o id de um produto (modelo de container), lista os containers desse produto que estão `DISPONIVEL` e devolve a quantidade em um parâmetro de saída.

> **★ Em uso no sistema — Consultar disponibilidade, Dados do produto e Novo contrato.** A procedure é chamada dentro de `Produto::buscarProduto()`, que carrega os dados de um produto. O sistema usa **só o parâmetro `OUT`** (`@qtd`) para preencher o número de contêineres **disponíveis no pátio**:
>
> ```php
> $proc = $pdo->prepare('CALL ConsultarUnidadesDisponiveis(:id, @qtd)');
> $proc->execute(['id' => $id]);
> do { $proc->fetchAll(); } while ($proc->nextRowset()); // descarta a lista devolvida pelo CALL
> $proc->closeCursor();
> $p['disponivel'] = (int) $pdo->query('SELECT @qtd')->fetchColumn();
> ```
>
> | Tela | Ação | Rota da API |
> |---|---|---|
> | **Consultar disponibilidade** (botão em **Contratos de Locação** e em **Produtos**) | Ao escolher o produto, a linha do tempo "próximas disponibilidades" confere o produto antes de calcular | `GET /api/produtos/{id}/proximas-disponibilidades` |
> | **Produtos → Dados do produto** | Card de estoque: quantidade **Disponível** | `GET /api/produtos/{id}` |
> | **Novo contrato** | Ao escolher o produto e o período, confere o produto antes de listar os contêineres | `GET /api/contratos/unidades` |
> | **Produtos → Editar produto / Ajustar estoque** | Devolve o produto atualizado depois de salvar | `POST /api/produtos/{id}` e `POST /api/produtos/{id}/estoque` |
>
> A quantidade de contêineres livres **em um período** (agenda, manutenções e preparação) é calculada no PHP pela classe `Disponibilidade`; a procedure dá a quantidade que está fisicamente no pátio agora.

#### Parâmetros

| Parâmetro | Tipo | Entrada/Saída | Descrição |
|---|---|---|---|
| `codigoProduto` | `BIGINT UNSIGNED` | Entrada (`IN`) | Id do produto pesquisado |
| `quantidade` | `INT` | Saída (`OUT`) | Total de containers disponíveis |

#### Código

```sql
DROP PROCEDURE IF EXISTS ConsultarUnidadesDisponiveis;

DELIMITER $$

CREATE PROCEDURE ConsultarUnidadesDisponiveis(
  IN codigoProduto BIGINT UNSIGNED,   -- entrada: id do produto pesquisado
  OUT quantidade INT                  -- saída: total de containers disponíveis
)
BEGIN
  -- 1) Lista os containers disponíveis do produto informado.
  SELECT
    u.id         AS unidade_id,
    u.codigo     AS codigo_unidade,
    p.nome       AS produto,
    u.localidade
  FROM unidades_fisicas u
  INNER JOIN produtos p
  ON p.id = u.produto_id
  WHERE u.produto_id = codigoProduto
    AND u.estado_operacional = 'DISPONIVEL';

  -- 2) Conta os mesmos containers e guarda o resultado no parâmetro OUT.
  SELECT COUNT(*)
  INTO quantidade
  FROM unidades_fisicas
  WHERE produto_id = codigoProduto
    AND estado_operacional = 'DISPONIVEL';
END $$

DELIMITER ;
```

#### Como chamar

Execute as duas linhas juntas, na mesma consulta: o `@qtd` só existe na sessão em que o `CALL` foi feito.

```sql
CALL ConsultarUnidadesDisponiveis(1, @qtd);
SELECT @qtd;
```

#### Exemplo de resultado

| unidade_id | codigo_unidade | produto | localidade |
|---|---|---|---|
| 1 | CB-001 | Container 20 pés escritório | Pátio Itapira |
| 3 | CB-003 | Container 20 pés escritório | Pátio Itapira |

| @qtd |
|---|
| 2 |

---

## 4. Procedures com parâmetros

Procedures que recebem valores na chamada. O código é o mesmo, mas o resultado muda conforme o valor enviado. Os parâmetros usam o prefixo `p_` para não serem confundidos com o nome das colunas.

**Arquivo:** `database/procedures/sp_com_parametros.sql`

**Dados usados nos testes:** seed do projeto (`database/seeds`), com os produtos de id 16 a 20 e as categorias 15 (Escritório), 16 (Almoxarifado), 17 (Sanitário) e 18 (Refrigerado). Os resultados abaixo foram obtidos no phpMyAdmin com esses dados. Em um banco carregado do zero os ids podem ser outros; confira com `SELECT id, categoria_id, codigo, nome FROM produtos;`.

> `CALL` de `INSERT`, `UPDATE` ou `DELETE` não devolve tabela: o phpMyAdmin mostra "O MySQL retornou um conjunto vazio". Isso indica que o comando rodou sem erro; o resultado é conferido com uma consulta.

| Procedure | Tipo | O que faz | Em uso no sistema |
|---|---|---|---|
| [★ BuscarUnidadesPorProdutoEstado](#-buscarunidadesporprodutoestado) | Consulta | Lista os containers de um produto em um estado escolhido | **Sim — Produtos → Dados do produto** |
| [BuscarProdutoPorId](#buscarprodutoporid) | Consulta | Busca um produto pelo id | Não (exercício) |
| [BuscarProdutoPorNome](#buscarprodutopornome) | Consulta | Busca um produto pelo nome | Não (exercício) |
| [BuscarProdutosPorCategoria](#buscarprodutosporcategoria) | Consulta | Lista os produtos de uma categoria | Não (exercício) |
| [ListarProdutosCategoriaPorNome](#listarprodutoscategoriapornome) | Consulta | Lista os produtos de uma categoria em ordem alfabética | Não (exercício) |
| [BuscarProdutosPorFaixaValor](#buscarprodutosporfaixavalor) | Consulta | Lista os produtos dentro de uma faixa de valor | Não (exercício) |
| [BuscarContratosPorDataInicio](#buscarcontratospordatainicio) | Consulta | Lista os contratos que começam em uma data | Não (exercício) |
| [InserirProduto](#inserirproduto) | Cadastro | Cadastra um novo produto | Não (exercício) |
| [AtualizarValorProduto](#atualizarvalorproduto) | Alteração | Altera o valor do bem de um produto | Não (exercício) |
| [ExcluirProduto](#excluirproduto) | Exclusão | Exclui um produto pelo id | Não (exercício) |

**Containers**

### ★ BuscarUnidadesPorProdutoEstado

Lista os containers de um produto que estão em um estado específico. Serve, por exemplo, para ver quais containers de um modelo estão disponíveis para alugar, locados ou em manutenção.

> **★ Em uso no sistema — Produtos → Dados do produto.** Ao abrir os detalhes de um produto, o `produtos.js` chama `GET /api/produtos/{id}`. O `ProdutoController::buscar()` usa `UnidadeFisica::listarPorProduto()`, que chama a procedure **uma vez para cada estado** e junta o resultado na lista de contêineres do modelo (código, estado, localidade e vistoria):
>
> ```php
> $consulta = self::pdo()->prepare('CALL BuscarUnidadesPorProdutoEstado(:id, :estado)');
> foreach (['DISPONIVEL', 'LOCADA', 'MANUTENCAO', 'INATIVA'] as $e) {
>     $consulta->execute(['id' => $produtoId, 'estado' => $e]);
>     $unidades = array_merge($unidades, $consulta->fetchAll());
>     $consulta->closeCursor(); // CALL devolve mais de um resultado; libera antes da próxima chamada
> }
> ```
>
> Depois o PHP ordena a lista pelo código do contêiner.

#### Parâmetros

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `p_produto_id` | `BIGINT UNSIGNED` | Id do produto |
| `p_estado` | `VARCHAR(20)` | `DISPONIVEL`, `LOCADA`, `MANUTENCAO` ou `INATIVA` |

#### Código

```sql
DELIMITER $$
CREATE PROCEDURE BuscarUnidadesPorProdutoEstado(
  IN p_produto_id BIGINT UNSIGNED,
  IN p_estado     VARCHAR(20)
)
BEGIN
  SELECT *
  FROM unidades_fisicas
  WHERE produto_id = p_produto_id
  AND estado_operacional = p_estado;
END$$
DELIMITER ;
```

#### Como chamar

```sql
CALL BuscarUnidadesPorProdutoEstado(16, 'DISPONIVEL');
CALL BuscarUnidadesPorProdutoEstado(16, 'LOCADA');
```

#### Resultado no teste

`CALL BuscarUnidadesPorProdutoEstado(16, 'DISPONIVEL');`

| id | produto_id | codigo | estado_operacional | localidade |
|---|---|---|---|---|
| 68 | 16 | C20-ESC-005 | DISPONIVEL | Pátio Jacareí |
| 69 | 16 | C20-ESC-006 | DISPONIVEL | Pátio Jacareí |

---

**Produtos**

### BuscarProdutoPorId

Busca um produto pelo id.

#### Parâmetros

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `p_id` | `BIGINT UNSIGNED` | Id do produto |

#### Código

```sql
DELIMITER $$
CREATE PROCEDURE BuscarProdutoPorId(
  IN p_id BIGINT UNSIGNED
)
BEGIN
  SELECT *
  FROM produtos
  WHERE id = p_id;
END$$
DELIMITER ;
```

#### Como chamar

```sql
CALL BuscarProdutoPorId(16);
```

#### Resultado no teste

| id | categoria_id | codigo | nome | valor_total_bem | ativo |
|---|---|---|---|---|---|
| 16 | 15 | C20-ESC | Contêiner Escritório 20 pés | 38000.00 | 1 |

Se o id não existir, o resultado vem vazio, sem erro.

---

### BuscarProdutoPorNome

Busca um produto pelo nome completo. A busca não diferencia maiúsculas de minúsculas nem acentos: `'contêiner escritório 20 pés'` encontra `Contêiner Escritório 20 pés`. O texto precisa ser o nome completo.

#### Parâmetros

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `p_nome` | `VARCHAR(200)` | Nome do produto |

#### Código

```sql
DELIMITER $$
CREATE PROCEDURE BuscarProdutoPorNome(
  IN p_nome VARCHAR(200)
)
BEGIN
  SELECT *
  FROM produtos
  WHERE nome = p_nome;
END$$
DELIMITER ;
```

#### Como chamar

```sql
CALL BuscarProdutoPorNome('Contêiner Escritório 20 pés');
```

#### Resultado no teste

| id | categoria_id | codigo | nome | valor_total_bem | ativo |
|---|---|---|---|---|---|
| 16 | 15 | C20-ESC | Contêiner Escritório 20 pés | 38000.00 | 1 |

---

### BuscarProdutosPorCategoria

Lista todos os produtos de uma categoria.

#### Parâmetros

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `p_categoria_id` | `BIGINT UNSIGNED` | Id da categoria |

#### Código

```sql
DELIMITER $$
CREATE PROCEDURE BuscarProdutosPorCategoria(
  IN p_categoria_id BIGINT UNSIGNED
)
BEGIN
  SELECT *
  FROM produtos
  WHERE categoria_id = p_categoria_id;
END$$
DELIMITER ;
```

#### Como chamar

```sql
CALL BuscarProdutosPorCategoria(15);
```

#### Resultado no teste

(categoria 15 = Escritório)

| id | categoria_id | codigo | nome | valor_total_bem | ativo |
|---|---|---|---|---|---|
| 16 | 15 | C20-ESC | Contêiner Escritório 20 pés | 38000.00 | 1 |
| 17 | 15 | C10-ESC | Contêiner Escritório 10 pés | 24000.00 | 1 |

---

### ListarProdutosCategoriaPorNome

Lista os produtos de uma categoria em ordem alfabética de nome.

#### Parâmetros

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `p_categoria_id` | `BIGINT UNSIGNED` | Id da categoria |

#### Código

```sql
DELIMITER $$
CREATE PROCEDURE ListarProdutosCategoriaPorNome(
  IN p_categoria_id BIGINT UNSIGNED
)
BEGIN
  SELECT *
  FROM produtos
  WHERE categoria_id = p_categoria_id
  ORDER BY nome;
END$$
DELIMITER ;
```

#### Como chamar

```sql
CALL ListarProdutosCategoriaPorNome(15);
```

#### Resultado no teste

(categoria 15 = Escritório)

| id | categoria_id | codigo | nome | valor_total_bem | ativo |
|---|---|---|---|---|---|
| 17 | 15 | C10-ESC | Contêiner Escritório 10 pés | 24000.00 | 1 |
| 23 | 15 | C12-ESC | Contêiner Escritório 12 pés | 28000.00 | 1 |
| 16 | 15 | C20-ESC | Contêiner Escritório 20 pés | 40000.00 | 1 |

A ordem segue o nome (10, 12, 20 pés), e não o id (17, 23, 16).

---

### BuscarProdutosPorFaixaValor

Lista os produtos cujo valor do bem (`valor_total_bem`) está entre um valor mínimo e um máximo, incluindo os dois limites.

#### Parâmetros

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `p_valor_minimo` | `DECIMAL(14,2)` | Valor mínimo |
| `p_valor_maximo` | `DECIMAL(14,2)` | Valor máximo |

#### Código

```sql
DELIMITER $$
CREATE PROCEDURE BuscarProdutosPorFaixaValor(
  IN p_valor_minimo DECIMAL(14,2),
  IN p_valor_maximo DECIMAL(14,2)
)
BEGIN
  SELECT *
  FROM produtos
  WHERE valor_total_bem >= p_valor_minimo
  AND valor_total_bem <= p_valor_maximo;
END$$
DELIMITER ;
```

#### Como chamar

```sql
CALL BuscarProdutosPorFaixaValor(20000.00, 40000.00);
```

#### Resultado no teste

| id | categoria_id | codigo | nome | valor_total_bem | ativo |
|---|---|---|---|---|---|
| 16 | 15 | C20-ESC | Contêiner Escritório 20 pés | 40000.00 | 1 |
| 17 | 15 | C10-ESC | Contêiner Escritório 10 pés | 24000.00 | 1 |
| 19 | 17 | C20-SAN | Contêiner Sanitário 20 pés | 30000.00 | 1 |
| 23 | 15 | C12-ESC | Contêiner Escritório 12 pés | 28000.00 | 1 |

O produto 16 aparece porque o `<=` inclui o limite de 40000.00. Os produtos 18 (52000.00) e 20 (120000.00) ficam de fora.

---

### InserirProduto

Cadastra um novo produto, já como ativo.

#### Parâmetros

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `p_categoria_id` | `BIGINT UNSIGNED` | Id da categoria (precisa existir) |
| `p_codigo` | `VARCHAR(40)` | Código do produto (não pode repetir) |
| `p_nome` | `VARCHAR(200)` | Nome do produto |
| `p_descricao` | `VARCHAR(500)` | Descrição |
| `p_valor_total_bem` | `DECIMAL(14,2)` | Valor do bem (não pode ser negativo) |

#### Código

```sql
DELIMITER $$
CREATE PROCEDURE InserirProduto(
  IN p_categoria_id    BIGINT UNSIGNED,
  IN p_codigo          VARCHAR(40),
  IN p_nome            VARCHAR(200),
  IN p_descricao       VARCHAR(500),
  IN p_valor_total_bem DECIMAL(14,2)
)
BEGIN
  INSERT INTO produtos(
    categoria_id,
    codigo,
    nome,
    descricao,
    valor_total_bem,
    ativo
  )
  VALUES(
    p_categoria_id,
    p_codigo,
    p_nome,
    p_descricao,
    p_valor_total_bem,
    TRUE
  );
END$$
DELIMITER ;
```

#### Como chamar

```sql
CALL InserirProduto(15, 'C12-ESC', 'Contêiner Escritório 12 pés', 'Escritório compacto para obra', 28000.00);
CALL InserirProduto(18, 'C20-REF', 'Contêiner Refrigerado 20 pés', 'Câmara fria para alimentos', 85000.00);
```

#### Resultado esperado

Não retorna tabela. O produto passa a existir e pode ser conferido com `SELECT id FROM produtos WHERE codigo = 'C12-ESC';` (no teste, retornou o id 23).

| id | categoria_id | codigo | nome | valor_total_bem | ativo |
|---|---|---|---|---|---|
| 23 | 15 | C12-ESC | Contêiner Escritório 12 pés | 28000.00 | 1 |

Os campos que a procedure não recebe (`fornecedor_id`, `criado_por`, limites de estoque e `criado_em`) ficam `NULL`.

Se o código já existir, o banco recusa o cadastro com o erro **#1062** (entrada duplicada para a chave `codigo`), porque a coluna é `UNIQUE`; isso foi confirmado no teste com o código `TESTE-EXC`. Se a categoria não existir, o banco também recusa (chave estrangeira).

---

### AtualizarValorProduto

Altera o valor do bem (`valor_total_bem`) de um produto.

#### Parâmetros

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `p_id` | `BIGINT UNSIGNED` | Id do produto |
| `p_valor_total_bem` | `DECIMAL(14,2)` | Novo valor |

#### Código

```sql
DELIMITER $$
CREATE PROCEDURE AtualizarValorProduto(
  IN p_id              BIGINT UNSIGNED,
  IN p_valor_total_bem DECIMAL(14,2)
)
BEGIN
  UPDATE produtos
  SET valor_total_bem = p_valor_total_bem
  WHERE id = p_id;
END$$
DELIMITER ;
```

#### Como chamar

```sql
CALL AtualizarValorProduto(16, 40000.00);
CALL AtualizarValorProduto(19, 34000.00);
```

#### Resultado esperado

Não retorna tabela. Nos testes, o produto 16 passou de 38000.00 para 40000.00 e o produto 19 passou de 32000.00 para 34000.00, conferidos com `CALL BuscarProdutoPorId(19);` antes e depois da alteração. Só a coluna `valor_total_bem` muda. Se o id não existir, nada é alterado e não há erro.

---

### ExcluirProduto

Exclui um produto pelo id.

#### Parâmetros

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `p_id` | `BIGINT UNSIGNED` | Id do produto |

#### Código

```sql
DELIMITER $$
CREATE PROCEDURE ExcluirProduto(
  IN p_id BIGINT UNSIGNED
)
BEGIN
  DELETE FROM produtos
  WHERE id = p_id;
END$$
DELIMITER ;
```

#### Como chamar

```sql
CALL ExcluirProduto(26);
```

#### Resultado esperado

Não retorna tabela. O produto de teste 26 foi excluído sem erro e deixa de existir (`CALL BuscarProdutoPorId(26);` volta vazio).

> Se o produto tiver containers cadastrados em `unidades_fisicas`, o banco **bloqueia** a exclusão (erro 1451, chave estrangeira). Isso evita containers sem produto.

---

**Contratos**

### BuscarContratosPorDataInicio

Lista os contratos que começam na data informada.

#### Parâmetros

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `p_data` | `DATE` | Data de início, no formato `'AAAA-MM-DD'` |

#### Código

```sql
DELIMITER $$
CREATE PROCEDURE BuscarContratosPorDataInicio(
  IN p_data DATE
)
BEGIN
  SELECT *
  FROM contratos
  WHERE data_inicio = p_data;
END$$
DELIMITER ;
```

#### Como chamar

```sql
CALL BuscarContratosPorDataInicio('2026-11-01');
```

#### Resultado no teste

| id | cliente_id | numero_locacao | numero_contrato | data_emissao | data_inicio | data_fim | periodicidade | status |
|---|---|---|---|---|---|---|---|---|
| 43 | 39 | LOC-000009 | CT-000009 | 2026-11-01 | 2026-11-01 | 2026-11-15 | DIARIA | ATIVO |

---

## 5. Funções (functions)

Uma função é parecida com uma procedure, mas **devolve um único valor** com `RETURN` e pode ser usada **dentro de um `SELECT`**, como se fosse uma coluna (ex.: `SELECT fn_valor_total_contrato(id) FROM contratos`). Todas as funções do projeto usam `READS SQL DATA`, que avisa ao banco que elas só leem as tabelas (não alteram nada).

**Arquivo:** `database/functions/fn_funcoes_sgcb.sql`

As regras de cálculo são as mesmas do sistema em PHP (`src/Models/Contrato.php`, `Parcela.php` e `Cliente.php`).

| Função | Retorna | O que faz | Em uso no sistema |
|---|---|---|---|
| [★ fn_valor_total_contrato](#-fn_valor_total_contrato) | `DECIMAL(14,2)` | Valor total a receber de um contrato | **Sim — Dashboard → Últimas locações** |
| [fn_unidades_disponiveis](#fn_unidades_disponiveis) | `INT` | Contêineres de um produto disponíveis no pátio | Não (consulta no banco) |
| [fn_situacao_parcela](#fn_situacao_parcela) | `VARCHAR(20)` | Situação de uma parcela (Paga, Em atraso...) | Não (consulta no banco) |
| [fn_proximo_vencimento](#fn_proximo_vencimento) | `DATE` | Próxima parcela a vencer de um contrato | Não (consulta no banco) |
| [fn_saldo_devedor_cliente](#fn_saldo_devedor_cliente) | `DECIMAL(14,2)` | Quanto um cliente ainda deve | Não (consulta no banco) |

### ★ fn_valor_total_contrato

Valor total a receber de um contrato = soma dos itens (`subtotal`) + frete/deslocamento + outros valores. A caução não entra, porque é devolvida ao cliente no fim da locação.

> **★ Em uso no sistema — Dashboard, quadro "Últimas locações".** O `dashboard.js` chama `GET /api/dashboard`, e o método `Dashboard::ultimasLocacoes()` usa a função para calcular a coluna **Valor** de cada uma das 15 locações mais recentes:
>
> ```sql
> SELECT c.id, c.numero_contrato, p.nome_razao_social AS cliente, c.data_inicio, c.data_fim, c.status,
>        fn_valor_total_contrato(c.id) AS valor
>   FROM contratos c JOIN pessoas p ON p.id = c.cliente_id
>  WHERE c.status <> 'RASCUNHO'
>  ORDER BY c.criado_em DESC, c.id DESC
>  LIMIT 15;
> ```
>
> O valor só é mostrado para quem tem permissão financeira; para os demais usuários a coluna vem vazia.

#### Parâmetros

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `p_contrato_id` | `BIGINT UNSIGNED` | Id do contrato |

#### Código

```sql
DELIMITER $$
CREATE FUNCTION fn_valor_total_contrato(
  p_contrato_id BIGINT UNSIGNED
)
RETURNS DECIMAL(14,2)
READS SQL DATA
BEGIN
  DECLARE v_itens DECIMAL(14,2);
  DECLARE v_extras DECIMAL(14,2);

  SELECT COALESCE(SUM(subtotal), 0)
    INTO v_itens
    FROM contrato_itens
   WHERE contrato_id = p_contrato_id;

  SELECT COALESCE(frete_deslocamento, 0) + COALESCE(outros_valores, 0)
    INTO v_extras
    FROM contratos
   WHERE id = p_contrato_id;

  RETURN v_itens + COALESCE(v_extras, 0);
END$$
DELIMITER ;
```

#### Como usar

```sql
-- Um contrato
SELECT fn_valor_total_contrato(6);

-- Valor total de cada contrato gerado
SELECT numero_contrato, status, fn_valor_total_contrato(id) AS valor_total
  FROM contratos
 WHERE numero_contrato IS NOT NULL
 ORDER BY numero_contrato;
```

#### Resultado esperado

Uma linha por contrato com o valor total (itens + frete + outros). Um contrato sem itens e sem extras retorna `0.00`.

---

### fn_unidades_disponiveis

Conta as unidades físicas de um produto que estão hoje no pátio (estado `DISPONIVEL`). Faz a mesma contagem do parâmetro `OUT` da procedure `ConsultarUnidadesDisponiveis`, mas pode ser usada dentro de um `SELECT`.

#### Parâmetros

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `p_produto_id` | `BIGINT UNSIGNED` | Id do produto |

#### Código

```sql
DELIMITER $$
CREATE FUNCTION fn_unidades_disponiveis(
  p_produto_id BIGINT UNSIGNED
)
RETURNS INT
READS SQL DATA
BEGIN
  DECLARE v_total INT;

  SELECT COUNT(*)
    INTO v_total
    FROM unidades_fisicas
   WHERE produto_id = p_produto_id
     AND estado_operacional = 'DISPONIVEL';

  RETURN v_total;
END$$
DELIMITER ;
```

#### Como usar

```sql
SELECT codigo, nome, fn_unidades_disponiveis(id) AS disponiveis
  FROM produtos
 ORDER BY codigo;
```

#### Resultado esperado

Uma linha por produto com a quantidade de contêineres `DISPONIVEL`. Produto sem contêineres retorna `0`.

---

### fn_situacao_parcela

Situação de uma parcela. Valor devido = valor original + acréscimo − desconto; recebido = pagamentos não estornados.

| Retorno | Quando |
|---|---|
| `Não encontrada` | O id não existe |
| `Cancelada` | A parcela foi cancelada |
| `Paga` | O recebido cobre o valor devido |
| `Em atraso` | Vencimento já passou e ainda falta receber |
| `Parcial` | Recebeu uma parte e ainda não venceu |
| `A vencer` | Não recebeu nada e ainda não venceu |

#### Parâmetros

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `p_parcela_id` | `BIGINT UNSIGNED` | Id da parcela |

#### Código

```sql
DELIMITER $$
CREATE FUNCTION fn_situacao_parcela(
  p_parcela_id BIGINT UNSIGNED
)
RETURNS VARCHAR(20)
READS SQL DATA
BEGIN
  DECLARE v_devido DECIMAL(14,2);
  DECLARE v_recebido DECIMAL(14,2);
  DECLARE v_vencimento DATE;
  DECLARE v_cancelada BOOLEAN;

  SELECT valor_original + acrescimo - desconto, vencimento, cancelada
    INTO v_devido, v_vencimento, v_cancelada
    FROM parcelas
   WHERE id = p_parcela_id;

  SELECT COALESCE(SUM(valor), 0)
    INTO v_recebido
    FROM pagamentos
   WHERE parcela_id = p_parcela_id
     AND estornado_em IS NULL;

  IF v_devido IS NULL THEN
    RETURN 'Não encontrada';
  ELSEIF v_cancelada THEN
    RETURN 'Cancelada';
  ELSEIF v_recebido >= v_devido THEN
    RETURN 'Paga';
  ELSEIF v_vencimento < CURDATE() THEN
    RETURN 'Em atraso';
  ELSEIF v_recebido > 0 THEN
    RETURN 'Parcial';
  ELSE
    RETURN 'A vencer';
  END IF;
END$$
DELIMITER ;
```

#### Como usar

```sql
-- Situação das parcelas de um contrato
SELECT pa.numero, pa.vencimento, pa.valor_original, fn_situacao_parcela(pa.id) AS situacao
  FROM parcelas pa
  JOIN contratos c ON c.id = pa.contrato_id
 WHERE c.numero_contrato = 'CT-000006'
 ORDER BY pa.numero;
```

---

### fn_proximo_vencimento

Menor data de vencimento entre as parcelas não canceladas que ainda têm saldo. Retorna `NULL` quando não há nada em aberto (contrato quitado ou cancelado).

#### Parâmetros

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `p_contrato_id` | `BIGINT UNSIGNED` | Id do contrato |

#### Código

```sql
DELIMITER $$
CREATE FUNCTION fn_proximo_vencimento(
  p_contrato_id BIGINT UNSIGNED
)
RETURNS DATE
READS SQL DATA
BEGIN
  DECLARE v_data DATE;

  SELECT MIN(pa.vencimento)
    INTO v_data
    FROM parcelas pa
   WHERE pa.contrato_id = p_contrato_id
     AND pa.cancelada = FALSE
     AND pa.valor_original + pa.acrescimo - pa.desconto >
         (SELECT COALESCE(SUM(pg.valor), 0)
            FROM pagamentos pg
           WHERE pg.parcela_id = pa.id
             AND pg.estornado_em IS NULL);

  RETURN v_data;
END$$
DELIMITER ;
```

#### Como usar

```sql
SELECT numero_contrato, fn_proximo_vencimento(id) AS proximo_vencimento
  FROM contratos
 WHERE status = 'ATIVO'
 ORDER BY proximo_vencimento;
```

---

### fn_saldo_devedor_cliente

Soma o que falta pagar nas parcelas não canceladas dos contratos `ATIVO` ou `FINALIZADO` do cliente. É a mesma regra que o sistema usa para conferir o limite de crédito ao gerar um contrato (`Cliente::saldoDevedorCentavos()`). Nunca retorna valor negativo.

#### Parâmetros

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `p_cliente_id` | `BIGINT UNSIGNED` | Id do cliente (tabela `pessoas`) |

#### Código

```sql
DELIMITER $$
CREATE FUNCTION fn_saldo_devedor_cliente(
  p_cliente_id BIGINT UNSIGNED
)
RETURNS DECIMAL(14,2)
READS SQL DATA
BEGIN
  DECLARE v_saldo DECIMAL(14,2);

  SELECT COALESCE(SUM(pa.valor_original + pa.acrescimo - pa.desconto
                      - (SELECT COALESCE(SUM(pg.valor), 0)
                           FROM pagamentos pg
                          WHERE pg.parcela_id = pa.id
                            AND pg.estornado_em IS NULL)), 0)
    INTO v_saldo
    FROM parcelas pa
    JOIN contratos c ON c.id = pa.contrato_id
   WHERE c.cliente_id = p_cliente_id
     AND pa.cancelada = FALSE
     AND c.status IN ('ATIVO', 'FINALIZADO');

  IF v_saldo < 0 THEN
    RETURN 0;
  END IF;

  RETURN v_saldo;
END$$
DELIMITER ;
```

#### Como usar

```sql
-- Clientes com saldo devedor, do maior para o menor
SELECT nome_razao_social AS cliente, fn_saldo_devedor_cliente(id) AS saldo_devedor
  FROM pessoas
 WHERE tipo_cadastro IN ('CLIENTE', 'AMBOS')
   AND fn_saldo_devedor_cliente(id) > 0
 ORDER BY saldo_devedor DESC;
```

---

## 6. Triggers

Uma trigger (gatilho) é um bloco de comandos que o **próprio banco executa automaticamente** quando acontece um `INSERT`, `UPDATE` ou `DELETE` em uma tabela. Ela não é chamada com `CALL`: basta alterar a tabela.

| Termo | Significado |
|---|---|
| `BEFORE` / `AFTER` | Executa antes (pode alterar ou bloquear o comando) ou depois (registra o que aconteceu). |
| `FOR EACH ROW` | Executa uma vez para cada linha afetada. |
| `NEW` | Valores novos da linha (existe no `INSERT` e no `UPDATE`). |
| `OLD` | Valores antigos da linha (existe no `UPDATE` e no `DELETE`). |
| `SIGNAL SQLSTATE '45000'` | Cancela o comando com uma mensagem de erro. |

**Arquivo:** `database/triggers/trg_auditoria_pagamentos.sql`

Finalidade: auditoria automática da tabela crítica `pagamentos` (dinheiro recebido dos clientes). Tudo o que acontece com um pagamento fica registrado pelo próprio banco, mesmo que a alteração não passe pelo sistema em PHP (ex.: um `UPDATE` feito direto no phpMyAdmin).

| Trigger | Momento | Dispara na tela | O que faz |
|---|---|---|---|
| `trg_pagamentos_auditoria_insert` | `AFTER INSERT` em `pagamentos` | **Financeiro → Registrar pagamento** | Registra o pagamento novo (`INCLUSAO`). |
| `trg_pagamentos_auditoria_update` | `AFTER UPDATE` em `pagamentos` | **Financeiro → Estornar pagamento** | Registra o estorno (`ESTORNO`) ou outra alteração (`ALTERACAO`). |
| `trg_pagamentos_impede_exclusao` | `BEFORE DELETE` em `pagamentos` | — (o sistema nunca apaga pagamento) | Bloqueia a exclusão: para desfazer, usa-se o estorno. |

### Tabela de auditoria `auditoria_pagamentos`

Uma linha para cada evento em `pagamentos`. Guarda os valores de antes (`OLD`) e de depois (`NEW`) das colunas que importam para o financeiro.

```sql
CREATE TABLE IF NOT EXISTS auditoria_pagamentos (
  id                   BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pagamento_id         BIGINT UNSIGNED NOT NULL,     -- pagamento afetado
  parcela_id           BIGINT UNSIGNED,              -- parcela do pagamento
  operacao             VARCHAR(20)  NOT NULL,        -- INCLUSAO, ALTERACAO ou ESTORNO
  valor_antigo         DECIMAL(14,2),                -- OLD.valor (vazio na inclusão)
  valor_novo           DECIMAL(14,2),                -- NEW.valor
  forma_antiga         VARCHAR(20),                  -- OLD.forma (PIX, BOLETO...)
  forma_nova           VARCHAR(20),                  -- NEW.forma
  pago_em_antigo       DATETIME,                     -- OLD.pago_em
  pago_em_novo         DATETIME,                     -- NEW.pago_em
  estornado_em_antigo  DATETIME,                     -- OLD.estornado_em
  estornado_em_novo    DATETIME,                     -- NEW.estornado_em
  motivo_estorno       VARCHAR(500),                 -- motivo informado no estorno
  usuario_sistema_id   BIGINT UNSIGNED,              -- usuário do SGCB (registrado_por / estornado_por)
  usuario_banco        VARCHAR(100) NOT NULL,        -- conta do MySQL que executou (USER())
  data_hora            DATETIME     NOT NULL,        -- quando aconteceu (NOW())
  INDEX idx_aud_pag_pagamento (pagamento_id),
  INDEX idx_aud_pag_data (data_hora)
);
```

### trg_pagamentos_auditoria_insert

Depois que um pagamento é gravado, registra a inclusão com os valores novos. No `INSERT` só existe `NEW`.

> **Em uso no sistema:** dispara toda vez que um pagamento é registrado no **Financeiro** (`Pagamento::processarPagamento()`, que faz o `INSERT INTO pagamentos`).

```sql
DELIMITER $$
CREATE TRIGGER trg_pagamentos_auditoria_insert
AFTER INSERT ON pagamentos
FOR EACH ROW
BEGIN
  INSERT INTO auditoria_pagamentos
    (pagamento_id, parcela_id, operacao,
     valor_novo, forma_nova, pago_em_novo, estornado_em_novo,
     usuario_sistema_id, usuario_banco, data_hora)
  VALUES
    (NEW.id, NEW.parcela_id, 'INCLUSAO',
     NEW.valor, NEW.forma, NEW.pago_em, NEW.estornado_em,
     NEW.registrado_por, USER(), NOW());
END$$
DELIMITER ;
```

### trg_pagamentos_auditoria_update

Depois de qualquer alteração, grava os valores de antes (`OLD`) e de depois (`NEW`). Se `estornado_em` passou de vazio para preenchido, a operação é `ESTORNO`; nos outros casos é `ALTERACAO`.

> **Em uso no sistema:** dispara no **estorno** feito pelo Financeiro (`Pagamento::estornar()`, que só preenche `estornado_em`, `estornado_por` e `motivo_estorno`).

```sql
DELIMITER $$
CREATE TRIGGER trg_pagamentos_auditoria_update
AFTER UPDATE ON pagamentos
FOR EACH ROW
BEGIN
  DECLARE v_operacao VARCHAR(20);

  IF OLD.estornado_em IS NULL AND NEW.estornado_em IS NOT NULL THEN
    SET v_operacao = 'ESTORNO';
  ELSE
    SET v_operacao = 'ALTERACAO';
  END IF;

  INSERT INTO auditoria_pagamentos
    (pagamento_id, parcela_id, operacao,
     valor_antigo, valor_novo, forma_antiga, forma_nova,
     pago_em_antigo, pago_em_novo, estornado_em_antigo, estornado_em_novo,
     motivo_estorno, usuario_sistema_id, usuario_banco, data_hora)
  VALUES
    (NEW.id, NEW.parcela_id, v_operacao,
     OLD.valor, NEW.valor, OLD.forma, NEW.forma,
     OLD.pago_em, NEW.pago_em, OLD.estornado_em, NEW.estornado_em,
     NEW.motivo_estorno, COALESCE(NEW.estornado_por, NEW.registrado_por), USER(), NOW());
END$$
DELIMITER ;
```

### trg_pagamentos_impede_exclusao

Pagamento não pode ser apagado: o histórico financeiro sumiria. O `SIGNAL` cancela o `DELETE` com uma mensagem de erro.

```sql
DELIMITER $$
CREATE TRIGGER trg_pagamentos_impede_exclusao
BEFORE DELETE ON pagamentos
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Erro: pagamentos não podem ser excluídos. Use o estorno.';
END$$
DELIMITER ;
```

### Como testar

Rode os comandos um por vez, na ordem, e confira com o `SELECT` do final.

```sql
-- 1. Registrar um pagamento novo (trigger 1 → INCLUSAO)
INSERT INTO pagamentos (parcela_id, registrado_por, valor, pago_em, forma, criado_em)
VALUES (2, 1, 500.00, NOW(), 'PIX', NOW());

-- 2. Corrigir a forma de pagamento (trigger 2 → ALTERACAO)
UPDATE pagamentos SET forma = 'DINHEIRO' WHERE id = LAST_INSERT_ID();

-- 3. Estornar o pagamento (trigger 2 → ESTORNO)
UPDATE pagamentos
   SET estornado_em = NOW(), estornado_por = 1, motivo_estorno = 'Pagamento lançado em duplicidade'
 WHERE id = LAST_INSERT_ID();

-- 4. Tentar apagar (trigger 3 bloqueia)
DELETE FROM pagamentos WHERE id = LAST_INSERT_ID();
--   → ERROR 1644 (45000): Erro: pagamentos não podem ser excluídos. Use o estorno.

-- 5. Ver o histórico gravado automaticamente
SELECT id, pagamento_id, operacao, valor_antigo, valor_novo, forma_antiga, forma_nova,
       estornado_em_novo, motivo_estorno, usuario_sistema_id, usuario_banco, data_hora
  FROM auditoria_pagamentos
 ORDER BY id DESC;

-- Ver as triggers criadas
SHOW TRIGGERS LIKE 'pagamentos';
```

#### Resultado esperado

O `SELECT` do passo 5 mostra 3 linhas para o pagamento de teste: `INCLUSAO` (forma nova `PIX`), `ALTERACAO` (forma `PIX` → `DINHEIRO`) e `ESTORNO` (com o motivo e a data do estorno). O `DELETE` do passo 4 não apaga nada.

---

## 7. Triggers avançadas

Triggers que, além de registrar, **aplicam regras de negócio**: comparam `OLD` e `NEW`, usam variáveis (`DECLARE` / `SELECT ... INTO`), consultam outras tabelas, bloqueiam com `SIGNAL` e mensagem montada (`CONCAT`), ajustam valores no `BEFORE` (`SET NEW.coluna`) e gravam histórico no `AFTER`, com `CURRENT_USER()` e `NOW()`.

**Arquivo:** `database/triggers/trg_triggers_avancadas_sgcb.sql`

| Trigger | Momento | Dispara na tela | O que faz |
|---|---|---|---|
| [★ trg_unidades_historico_estado](#-trg_unidades_historico_estado) | `AFTER UPDATE` em `unidades_fisicas` | **Contratos, Manutenções e Ajustar estoque** | Histórico de estado e local de cada contêiner |
| [trg_precos_produto_historico](#trg_precos_produto_historico) | `AFTER UPDATE` em `precos_produto` | **Produtos → Editar produto** | Histórico de preços com variação em % |
| [trg_pagamentos_valida_saldo](#trg_pagamentos_valida_saldo) | `BEFORE INSERT` em `pagamentos` | **Financeiro → Registrar pagamento** | Bloqueia pagamento acima do saldo ou em parcela cancelada |
| [trg_contratos_regras_status](#trg_contratos_regras_status) | `BEFORE UPDATE` em `contratos` | **Finalizar / Cancelar contrato** | Status final, motivo obrigatório e datas automáticas |
| [trg_manutencoes_regras_status](#trg_manutencoes_regras_status) | `BEFORE UPDATE` em `manutencoes` | **Iniciar / Concluir / Cancelar manutenção** | Status final e datas automáticas |

### ★ trg_unidades_historico_estado

Guarda a "vida" de cada contêiner: toda vez que o estado ou a localidade mudam, grava uma linha com o antes e o depois. Só grava quando algo realmente mudou (um `UPDATE` que não muda nada não gera linha). `<=>` é a comparação do MySQL que também funciona com `NULL`.

> **★ Em uso no sistema.** O SGCB muda o estado dos contêineres em várias telas, e a trigger registra cada mudança sozinha:
>
> | Tela / ação | Método no PHP | Estado novo |
> |---|---|---|
> | **Contratos → Gerar contrato** e **Iniciar locação** | `Contrato::gerarContrato()` / `Contrato::iniciarLocacao()` | `LOCADA` |
> | **Contratos → Finalizar** e **Cancelar contrato** | `Contrato::finalizarContrato()` / `Contrato::cancelarContrato()` | `DISPONIVEL` |
> | **Manutenções → Iniciar manutenção** | `Manutencao::iniciarManutencao()` | `MANUTENCAO` |
> | **Manutenções → Concluir** e **Cancelar manutenção** | `Manutencao::concluirManutencao()` / `Manutencao::cancelarManutencao()` | `DISPONIVEL` |
> | **Produtos → Ajustar estoque** (saída) | `Produto::atualizarQuantidade()` | `INATIVA` |

#### Tabela de histórico `historico_estado_unidades`

```sql
CREATE TABLE IF NOT EXISTS historico_estado_unidades (
  id                 BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  unidade_id         BIGINT UNSIGNED NOT NULL,   -- contêiner (unidades_fisicas.id)
  codigo_unidade     VARCHAR(50),                -- código pintado no contêiner
  produto_id         BIGINT UNSIGNED,            -- modelo (2,00 m, 2,50 m, 3,00 m...)
  estado_antigo      VARCHAR(20),                -- OLD.estado_operacional
  estado_novo        VARCHAR(20),                -- NEW.estado_operacional
  localidade_antiga  VARCHAR(200),               -- OLD.localidade
  localidade_nova    VARCHAR(200),               -- NEW.localidade
  usuario_banco      VARCHAR(100) NOT NULL,      -- CURRENT_USER()
  data_hora          DATETIME     NOT NULL,      -- NOW()
  INDEX idx_hist_estado_unidade (unidade_id, data_hora)
);
```

#### Código

```sql
DELIMITER $$
CREATE TRIGGER trg_unidades_historico_estado
AFTER UPDATE ON unidades_fisicas
FOR EACH ROW
BEGIN
  IF NOT (OLD.estado_operacional <=> NEW.estado_operacional)
     OR NOT (OLD.localidade <=> NEW.localidade) THEN
    INSERT INTO historico_estado_unidades
      (unidade_id, codigo_unidade, produto_id,
       estado_antigo, estado_novo, localidade_antiga, localidade_nova,
       usuario_banco, data_hora)
    VALUES
      (NEW.id, NEW.codigo, NEW.produto_id,
       OLD.estado_operacional, NEW.estado_operacional, OLD.localidade, NEW.localidade,
       CURRENT_USER(), NOW());
  END IF;
END$$
DELIMITER ;
```

#### Como testar

```sql
UPDATE unidades_fisicas SET estado_operacional = 'MANUTENCAO' WHERE id = 1;
UPDATE unidades_fisicas SET estado_operacional = 'DISPONIVEL' WHERE id = 1;
SELECT * FROM historico_estado_unidades WHERE unidade_id = 1 ORDER BY id;
```

#### Resultado esperado

2 linhas: `DISPONIVEL → MANUTENCAO` e `MANUTENCAO → DISPONIVEL`, com o usuário do banco e a data/hora de cada mudança.

---

### trg_precos_produto_historico

Registra cada mudança de preço de locação com o valor antigo, o novo e a variação em %. O sistema grava preços com `INSERT ... ON DUPLICATE KEY UPDATE`; quando o preço já existe, esse comando vira um `UPDATE` e dispara a trigger.

#### Tabela de histórico `historico_precos_produto`

```sql
CREATE TABLE IF NOT EXISTS historico_precos_produto (
  id                   BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  produto_id           BIGINT UNSIGNED NOT NULL,
  periodicidade        VARCHAR(20)  NOT NULL,    -- DIARIA, SEMANAL, QUINZENAL ou MENSAL
  valor_antigo         DECIMAL(14,2),            -- OLD.valor
  valor_novo           DECIMAL(14,2),            -- NEW.valor
  variacao_percentual  DECIMAL(9,2),             -- (novo - antigo) / antigo × 100
  usuario_banco        VARCHAR(100) NOT NULL,    -- CURRENT_USER()
  data_hora            DATETIME     NOT NULL,    -- NOW()
  INDEX idx_hist_preco_produto (produto_id, data_hora)
);
```

#### Código

```sql
DELIMITER $$
CREATE TRIGGER trg_precos_produto_historico
AFTER UPDATE ON precos_produto
FOR EACH ROW
BEGIN
  DECLARE v_variacao DECIMAL(9,2);

  IF NOT (OLD.valor <=> NEW.valor) THEN
    -- Sem valor antigo (ou zero) não dá para calcular percentual.
    IF OLD.valor IS NULL OR OLD.valor = 0 THEN
      SET v_variacao = NULL;
    ELSE
      SET v_variacao = ROUND((NEW.valor - OLD.valor) / OLD.valor * 100, 2);
    END IF;

    INSERT INTO historico_precos_produto
      (produto_id, periodicidade, valor_antigo, valor_novo, variacao_percentual, usuario_banco, data_hora)
    VALUES
      (NEW.produto_id, NEW.periodicidade, OLD.valor, NEW.valor, v_variacao, CURRENT_USER(), NOW());
  END IF;
END$$
DELIMITER ;
```

#### Como testar

```sql
UPDATE precos_produto SET valor = valor * 1.10 WHERE produto_id = 1 AND periodicidade = 'MENSAL';
SELECT * FROM historico_precos_produto ORDER BY id DESC;
```

#### Resultado esperado

Uma linha com o valor antigo, o valor novo e `variacao_percentual = 10.00`.

---

### trg_pagamentos_valida_saldo

Impede pagamento em parcela cancelada ou com valor maior que o saldo. Saldo = valor original + acréscimo − desconto − pagamentos não estornados. A mensagem de erro informa o saldo, montada com `CONCAT`.

#### Código

```sql
DELIMITER $$
CREATE TRIGGER trg_pagamentos_valida_saldo
BEFORE INSERT ON pagamentos
FOR EACH ROW
BEGIN
  DECLARE v_devido    DECIMAL(14,2);
  DECLARE v_pago      DECIMAL(14,2);
  DECLARE v_cancelada BOOLEAN;
  DECLARE v_mensagem  VARCHAR(255);

  -- Valor devido e situação da parcela que está sendo paga.
  SELECT valor_original + acrescimo - desconto, cancelada
    INTO v_devido, v_cancelada
    FROM parcelas
   WHERE id = NEW.parcela_id;

  -- Quanto já foi pago nela (estornos não contam).
  SELECT COALESCE(SUM(valor), 0)
    INTO v_pago
    FROM pagamentos
   WHERE parcela_id = NEW.parcela_id
     AND estornado_em IS NULL;

  IF v_devido IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Erro: parcela não encontrada.';
  ELSEIF v_cancelada THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Erro: não é permitido pagar uma parcela cancelada.';
  ELSEIF NEW.valor > v_devido - v_pago THEN
    SET v_mensagem = CONCAT('Erro: o valor ultrapassa o saldo da parcela (saldo: R$ ',
                            v_devido - v_pago, ').');
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = v_mensagem;
  END IF;
END$$
DELIMITER ;
```

#### Como testar

```sql
INSERT INTO pagamentos (parcela_id, registrado_por, valor, pago_em, forma, criado_em)
VALUES (2, 1, 999999.00, NOW(), 'PIX', NOW());
--   → ERROR 1644 (45000): Erro: o valor ultrapassa o saldo da parcela (saldo: R$ ...).
```

---

### trg_contratos_regras_status

Protege o ciclo de vida do contrato:
- `FINALIZADO` e `CANCELADO` são estados finais: o status não pode mais mudar;
- cancelar exige motivo;
- ao finalizar/cancelar, a data é preenchida automaticamente se vier vazia.

#### Código

```sql
DELIMITER $$
CREATE TRIGGER trg_contratos_regras_status
BEFORE UPDATE ON contratos
FOR EACH ROW
BEGIN
  IF OLD.status IN ('FINALIZADO', 'CANCELADO') AND NOT (NEW.status <=> OLD.status) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Erro: contrato finalizado ou cancelado não pode mudar de status.';
  END IF;

  IF NEW.status = 'CANCELADO' AND OLD.status <> 'CANCELADO' THEN
    IF NEW.motivo_cancelamento IS NULL OR TRIM(NEW.motivo_cancelamento) = '' THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Erro: informe o motivo do cancelamento.';
    END IF;
    IF NEW.cancelado_em IS NULL THEN
      SET NEW.cancelado_em = NOW();
    END IF;
  ELSEIF NEW.status = 'FINALIZADO' AND OLD.status <> 'FINALIZADO' THEN
    IF NEW.finalizado_em IS NULL THEN
      SET NEW.finalizado_em = NOW();
    END IF;
  END IF;
END$$
DELIMITER ;
```

#### Como testar

```sql
UPDATE contratos SET status = 'ATIVO' WHERE status = 'FINALIZADO' LIMIT 1;
--   → ERROR 1644 (45000): Erro: contrato finalizado ou cancelado não pode mudar de status.

UPDATE contratos SET status = 'CANCELADO' WHERE status = 'ATIVO' LIMIT 1;
--   → ERROR 1644 (45000): Erro: informe o motivo do cancelamento.
```

---

### trg_manutencoes_regras_status

Mantém as datas da manutenção sempre coerentes com o status:
- `CONCLUIDA` e `CANCELADA` são estados finais (não reabrem);
- ao passar para `EM_ANDAMENTO`, preenche `iniciada_em` se vier vazia;
- ao passar para `CONCLUIDA`, preenche `concluida_em` (e `iniciada_em`, se faltar).

#### Código

```sql
DELIMITER $$
CREATE TRIGGER trg_manutencoes_regras_status
BEFORE UPDATE ON manutencoes
FOR EACH ROW
BEGIN
  IF OLD.status IN ('CONCLUIDA', 'CANCELADA') AND NOT (NEW.status <=> OLD.status) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Erro: manutenção concluída ou cancelada não pode ser reaberta.';
  END IF;

  IF NEW.status = 'EM_ANDAMENTO' AND NEW.iniciada_em IS NULL THEN
    SET NEW.iniciada_em = NOW();
  ELSEIF NEW.status = 'CONCLUIDA' THEN
    IF NEW.iniciada_em IS NULL THEN
      SET NEW.iniciada_em = NOW();
    END IF;
    IF NEW.concluida_em IS NULL THEN
      SET NEW.concluida_em = NOW();
    END IF;
  END IF;
END$$
DELIMITER ;
```

#### Como testar

```sql
UPDATE manutencoes SET status = 'EM_ANDAMENTO' WHERE status = 'AGENDADA' LIMIT 1;
--   → iniciada_em preenchida com NOW() pela trigger

UPDATE manutencoes SET status = 'AGENDADA' WHERE status = 'CONCLUIDA' LIMIT 1;
--   → ERROR 1644 (45000): Erro: manutenção concluída ou cancelada não pode ser reaberta.
```

---

### Conferir o que está criado no banco

```sql
-- Views
SELECT table_name FROM information_schema.views WHERE table_schema = 'sgcb';

-- Procedures e funções
SELECT routine_type, routine_name FROM information_schema.routines WHERE routine_schema = 'sgcb' ORDER BY routine_type, routine_name;

-- Triggers
SHOW TRIGGERS FROM sgcb;
```

Com todos os scripts importados, o banco tem **2 views**, **11 procedures**, **5 funções** e **8 triggers**.
