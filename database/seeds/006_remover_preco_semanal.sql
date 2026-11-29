-- =============================================================================
-- SGCB - Seed 006: remove o preço semanal
--
-- A Casa Barretto cobra só por diária, quinzena ou mês. O sistema não oferece mais o
-- "Valor semanal" no cadastro de produto nem a periodicidade "Semanal" no contrato.
-- Este script apaga os preços semanais que ficaram gravados em precos_produto.
--
-- Contratos antigos que foram feitos como semanais NÃO são alterados: eles são o registro
-- do que foi contratado e continuam aparecendo como "Semanal". Por isso o valor SEMANAL
-- continua existindo no ENUM das tabelas (migração 001).
--
-- Pode rodar mais de uma vez. Quem vai criar o banco do zero não precisa dele
-- (o seed 003 já não grava preço semanal).
-- =============================================================================

USE sgcb;

DELETE FROM precos_produto WHERE periodicidade = 'SEMANAL';

-- Conferência (não deve aparecer nenhuma linha SEMANAL):
--   SELECT p.codigo, pr.periodicidade, pr.valor
--     FROM precos_produto pr JOIN produtos p ON p.id = pr.produto_id
--    ORDER BY p.codigo, FIELD(pr.periodicidade, 'DIARIA', 'QUINZENAL', 'MENSAL');
