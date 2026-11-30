## 8 - Métodos usados para o desenvolvimento do PI - ESII

## Cenário Atual: Locação de Containers sem o sistema

Como a locação acontece hoje, com controles manuais. Os números em vermelho marcam os pontos de dificuldade que o SGCB pretende resolver

<a href="https://github.com/user-attachments/assets/c609d501-8e00-4eed-93ea-fe1e4aacad6d">
  <img width="100%" alt="Locação de Containers - Cenário Atual" src="https://github.com/user-attachments/assets/c609d501-8e00-4eed-93ea-fe1e4aacad6d" />
</a>

🔴Pontos de dificuldade do processo atual     Losango com X . decisão exclusiva

### Pontos de dificuldade

1. Pedido anotado à mão, em caderno ou planilha, sujeito a perda e erro de digitação.
2. Disponibilidade conferida indo ao pátio ou ligando, o que atrasa a resposta ao cliente.
3. Orçamento e contrato montados em papel, sem padrão e sem cópia digital.
4. Saída do container registrada numa planilha separada, que precisa ser mantida à parte.
5. Cobrança e conferência de pagamentos feita manualmente, sem alerta de atraso.
6. Volta do container à disponibilidade depende de alguém lembrar de atualizar a planilha.


## Cenário futuro: locação de containers com o SGCB

O mesmo processo com o sistema implantado. A central mostra o que o SGCB passa a fazer sozinho; as decisões humanas, a entrega, a vistoria e o reparo continuam com as pessoas.

<a href="https://github.com/user-attachments/assets/9168f290-b1a0-4153-8fed-e918710d90a4">
  <img width="100%" alt="Locação de Containers - Cenário futuro com o SGCB" src="https://github.com/user-attachments/assets/9168f290-b1a0-4153-8fed-e918710d90a4" />
</a>

### O que muda com o sistema

 - A disponibilidade é consultada na agenda do sistema, sem ir ao pátio.
 - A reserva da unidade e o contrato em PDF são gerados a partir do pedido.
 - Ao ativar o contrato, as parcelas são geradas e os vencimentos passam a ser acompanhados.
 - O status da unidade (locada, em manutenção, disponível) muda conforme o pátio confirma cada etapa.
 - A quitação do contrato é verificada antes do encerramento.


 ## Comparativo entre os cenários

| ETAPA | CENÁRIO ATUAL | CENÁRIO FUTURO COM O SGCB |
| --- | --- | --- |
| Pedido do cliente | Anotado em caderno ou planilha | Registrado no sistema, com o cadastro do cliente |
| Disponibilidade | Conferida no pátio ou por telefone | Consultada automaticamente na agenda |
| Contrato | Montado em papel | Gerado em PDF pelo sistema |
| Saída e devolução | Anotadas em planilha à parte | Confirmadas pelo pátio no sistema; status atualizado |
| Cobrança | Emitida e conferida à mão | Parcelas geradas e atrasos sinalizados pelo sistema |
| Manutenção | Combinada informalmente | registrada no sistema, ligada à unidade |
| Encerramento | Contrato arquivado em papel | Sistema confere quitação; atendente finaliza |
---

### Premissas usadas no cenário atual 
Pontos assumidos para modelar o processo de hoje. Confirmar com a Casas Barreto e ajustar o diagrama se algum for diferente.

 - A casas Barreto recebe pedidos por telefone ou WhatsApp.
 - O controle atual de pedidos e containers é feito em caderno ou planilha.
 - Os contratos hoje são feitos em papel.
 - Pátio (entrega, vistoria, reparo) e financeiro são funções separadas do atendimento. Se for a mesma pessoa, as lanes se juntam.