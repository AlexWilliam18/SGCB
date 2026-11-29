-- =============================================================================
-- SGCB - Seed 005: padrão dos modelos de contêiner (A, B e C)
--
-- A Casa Barretto trabalha com 3 comprimentos de contêiner. Cada comprimento é um produto
-- (largura 1,50 m e altura 2,20 m são iguais em todos):
--   Modelo A = 2,00 m → código CB-A → contêineres CB-A-001, CB-A-002...
--   Modelo B = 2,50 m → código CB-B → contêineres CB-B-001...
--   Modelo C = 3,00 m → código CB-C → contêineres CB-C-001...
-- O uso do contêiner (escritório, almoxarifado, vestiário...) não é produto: vai no contrato.
--
-- Para quem já rodou a versão anterior do seed 003 (códigos CB-200, CB-250 e CB-300):
-- este script troca código, nome e descrição dos 3 produtos e o código dos contêineres.
-- Os ids não mudam, então contratos, agenda, manutenções e preços continuam ligados aos mesmos
-- registros. A descrição gravada nos itens de contratos já emitidos (snapshot) não é alterada:
-- ela é o retrato do que foi contratado na época.
--
-- Pode rodar mais de uma vez: se os códigos antigos não existirem, nada é alterado.
-- Quem vai criar o banco do zero não precisa dele (o seed 003 já usa o padrão novo).
-- =============================================================================

USE sgcb;

SET NAMES utf8mb4;

START TRANSACTION;

-- Produtos: código, nome e descrição no padrão novo.
UPDATE produtos
   SET codigo    = 'CB-A',
       nome      = 'Contêiner Modelo A (2,00 m)',
       descricao = 'Modelo A: contêiner de 2,00 m de comprimento, 1,50 m de largura e 2,20 m de altura, com instalação elétrica, iluminação e porta com fechadura. O uso (escritório, almoxarifado, vestiário...) é definido no contrato.'
 WHERE codigo = 'CB-200';

UPDATE produtos
   SET codigo    = 'CB-B',
       nome      = 'Contêiner Modelo B (2,50 m)',
       descricao = 'Modelo B: contêiner de 2,50 m de comprimento, 1,50 m de largura e 2,20 m de altura, com instalação elétrica, iluminação e porta com fechadura. O uso (escritório, almoxarifado, vestiário...) é definido no contrato.'
 WHERE codigo = 'CB-250';

UPDATE produtos
   SET codigo    = 'CB-C',
       nome      = 'Contêiner Modelo C (3,00 m)',
       descricao = 'Modelo C: contêiner de 3,00 m de comprimento, 1,50 m de largura e 2,20 m de altura, com instalação elétrica, iluminação e porta com fechadura. O uso (escritório, almoxarifado, vestiário...) é definido no contrato.'
 WHERE codigo = 'CB-300';

-- Contêineres físicos: troca só o começo do código e mantém a sequência (CB-250-004 → CB-B-004).
-- Se a trigger trg_unidades_historico_estado estiver criada, ela não grava nada aqui,
-- porque só registra mudança de estado ou de localidade.
UPDATE unidades_fisicas SET codigo = CONCAT('CB-A', SUBSTRING(codigo, 7)) WHERE codigo LIKE 'CB-200-%';
UPDATE unidades_fisicas SET codigo = CONCAT('CB-B', SUBSTRING(codigo, 7)) WHERE codigo LIKE 'CB-250-%';
UPDATE unidades_fisicas SET codigo = CONCAT('CB-C', SUBSTRING(codigo, 7)) WHERE codigo LIKE 'CB-300-%';

COMMIT;

-- Conferência:
--   SELECT p.codigo, p.nome, COUNT(u.id) AS conteineres
--     FROM produtos p LEFT JOIN unidades_fisicas u ON u.produto_id = p.id
--    GROUP BY p.id ORDER BY p.codigo;
