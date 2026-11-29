-- =============================================================================
-- SGCB - Migração 002: previsão de retorno da manutenção
--
-- A manutenção passa a ter dois campos de data:
--   data_prevista    → saída prevista do contêiner para a manutenção (já existia);
--   previsao_retorno → dia previsto para o contêiner voltar ao pátio (NOVO).
-- O contêiner fica bloqueado na agenda da saída até o fim do dia do retorno.
-- Se a manutenção não for concluída até lá, ele continua bloqueado (Disponibilidade::avaliar).
--
-- Para bancos criados ANTES desta mudança. Quem cria o banco do zero com a migração 001
-- atual já tem a coluna; mesmo assim pode rodar este script (o IF NOT EXISTS não repete nada).
--
-- Manutenções antigas ficam com previsao_retorno vazia: as abertas são preenchidas abaixo
-- com a própria data de saída (1 dia), para continuarem bloqueando a agenda como antes.
-- =============================================================================

USE sgcb;

ALTER TABLE manutencoes
  ADD COLUMN IF NOT EXISTS previsao_retorno DATETIME NULL AFTER data_prevista;

-- Agendadas antigas: o bloqueio era só no dia previsto; o retorno previsto passa a ser esse mesmo dia.
UPDATE manutencoes
   SET previsao_retorno = data_prevista
 WHERE previsao_retorno IS NULL AND status = 'AGENDADA';

-- Conferência:
--   SELECT id, status, data_prevista, previsao_retorno FROM manutencoes ORDER BY id;
