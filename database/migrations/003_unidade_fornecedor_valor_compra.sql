-- =============================================================================
-- SGCB - Migração 003: fornecedor, valor pago e data da compra de cada contêiner
--
-- Um mesmo modelo (ex.: Contêiner Modelo A) pode ser comprado de fornecedores diferentes e por
-- preços diferentes. Por isso a origem fica em cada contêiner físico (unidades_fisicas):
--   fornecedor_id → de quem foi comprado (pessoas com tipo FORNECEDOR ou AMBOS);
--   valor_compra  → quanto foi pago por ele;
--   data_compra   → quando foi comprado (opcional: só se a pessoa informar).
-- O "Ajustar estoque" (entrada) e o cadastro do produto (quantidade inicial) preenchem essas colunas.
--
-- Para bancos criados ANTES desta mudança (o IF NOT EXISTS não repete nada se já existir).
-- Os contêineres que já existem recebem o fornecedor e o "valor total do bem" do próprio produto.
-- =============================================================================

USE sgcb;

ALTER TABLE unidades_fisicas
  ADD COLUMN IF NOT EXISTS fornecedor_id BIGINT UNSIGNED NULL AFTER observacoes,
  ADD COLUMN IF NOT EXISTS valor_compra DECIMAL(14,2) NULL AFTER fornecedor_id,
  ADD COLUMN IF NOT EXISTS data_compra DATE NULL AFTER valor_compra;

-- Chave estrangeira para pessoas (só cria se ainda não existir).
SET @fk := (SELECT COUNT(*) FROM information_schema.REFERENTIAL_CONSTRAINTS
             WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'unidades_fisicas'
               AND REFERENCED_TABLE_NAME = 'pessoas');
SET @sql := IF(@fk = 0,
  'ALTER TABLE unidades_fisicas ADD CONSTRAINT fk_unidades_fornecedor FOREIGN KEY (fornecedor_id) REFERENCES pessoas(id)',
  'SELECT 1');
PREPARE comando FROM @sql;
EXECUTE comando;
DEALLOCATE PREPARE comando;

-- Contêineres antigos: origem = fornecedor e valor do bem cadastrados no produto.
UPDATE unidades_fisicas u
  JOIN produtos p ON p.id = u.produto_id
   SET u.fornecedor_id = COALESCE(u.fornecedor_id, p.fornecedor_id),
       u.valor_compra  = COALESCE(u.valor_compra, p.valor_total_bem)
 WHERE u.fornecedor_id IS NULL OR u.valor_compra IS NULL;

-- Conferência:
--   SELECT p.codigo, f.nome_razao_social AS fornecedor, u.valor_compra, COUNT(*) AS conteineres
--     FROM unidades_fisicas u JOIN produtos p ON p.id = u.produto_id
--     LEFT JOIN pessoas f ON f.id = u.fornecedor_id
--    GROUP BY p.codigo, f.nome_razao_social, u.valor_compra;
