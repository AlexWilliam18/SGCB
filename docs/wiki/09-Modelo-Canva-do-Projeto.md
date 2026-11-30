## 9 - Modelo Canva do Projeto

## 1. Project Model Canvas

Projeto SGCB (Sistema de Gestão de Containers Barreto)
EQUIPE - Alex William | Bruno Gabriel | Eduardo Sales | Fabricio Teodoro | Mauro Yida

---

## 1.1 Visão geral do Canvas

### Justificativas (passado)

- Falta de centralização das informações das ferramentas e contêiners.
- Controle 100% manual em planilhas do Excel.

### Objetivo SMART

- Entregar MVP de gestão, catálogo e adesão de serviço.
- Concluir a versão 1 do projeto - cadastro e gestão de produtos e contêiners até Dezembro.

### Benefícios (futuro)

- Facilidade para consultar e atualizar o estoque.
- Centralização das informações dos produtos.
- Exposição de ferramentas e contêiners na vitrine digital.
- Cadastro e atualização dos produtos em um único sistema.

### Produto

- Cadastro e gerenciamento de clientes.
- Sistema de estoque e vitrine dos produtos e contêiners.

### Stakeholders externos & fatores externos

- Proprietário.
- Funcionários.
- Clientes.

### Equipe

- Alex William;
- Eduardo Sales;
- Bruno Gabriel;
- Fabricio Teodoro;
- Mauro Yida.

### Premissas

- Empresa irá fornecer as informações necessárias sobre os produtos.
- Empresa terá participação na validação das funcionalidades.
- O projeto será inicialmente desenvolvido em ambiente local.
- Intergrantes terão disponibilidade para executar as atividades.

### Grupo de entregas

- Relatório de Diagnósticos e Protóripos.
- Painel administrativo interno.
- Vitrine pública para clientes (catálogo/agenda).
- MVP integrado, testado e com documentação.

### Restrição

- Necessidade do escopo compatível com o prazo.
- Disponibilidade da empresa para fornecer informações.
- Disponibilidade de tempo dos estudantes.

### Riscos

- Alteração de requisitos.
- Problemas com disponibilidade de equipamentos dos integrantes.
- Dificuldades técnicas do desenvolvimento

---

## 1.2 Requisitos

| Requisito | Tipo | Conteúdo |
| --- | --- | --- |
| **RF01** | Funcional | Permitir autenticação de usuários administrativos. |
| **RF02** | Funcional | Cadastrar, consultar, editar e desativar produtos. |
| **RF03** | Funcional | Cadastrar ferramentas e contêineres. |
| **RF04** | Funcional | Registrar e consultar informações de estoque. |
| **RF05** | Funcional | Exibit uma vitrine digital de produtos. |
| **RF06** | Funcional | Permitir a busca e filtragem de produtos. |
| **RF07** | Funcional | Cadastrar e gerenciar clientes. |
| **RF08** | Funcional | Apresentar indicadores administrativos básicos. |
| **RNF01** | Não Funcional | Interface responsiva. |
| **RNF02** | Não Funcional | Acessível para diversos navegadores. |
| **RNF03** | Não Funcional | Interface de fácil utilização. |
| **RNF04** | Não Funcional | Proteger acesso à área administrativa. |
---

## 1.3 Linha do Tempo

1. Visita técnica e requisitos
2. Prototipação e modelagem
3. Validação do Design e Setup
4. Vitrine e Base PHP
5. Painel Adm (estoque)
6. Lógica de Locação
7. Integração e contratos
8. Teste de Qualidade
9. Validação do Cliente
10. Documentação / Apresentação

---

## 1.4 Custos (valores hipotéticos)

Atenção: os valores de custos foram suposições feitas em sala para fins de exercício do Canvas. Não representam orçamento real do projeto e não devem ser usados como referência - inclusive o custo total estimado.

- Hospedagem na Web (incluso o banco de dados)
  - R$ 60 a R$ 120

- Ferramentas
  - Figma | R$ 100
  - Claude | R$ 110
  - Adobe | R$ 180

- Domínio
  - 5 anos | R$ 180
  - 10 anos | R$ 400

- Sistema de backup
  - R$ 390 a R$ 600

- Cafeteira Aeropress | R$ 436,05
- Café Orfeu | R$ 33,69

- Internet | R$ 6.000,00
- Aluguel de equipamento | R$ 31.000,00
  - R$ 6.250,00 para cada um dos integrantes

- Conta de energia | R$ 10.200,00
- Ar-Condicionado | R$ 11.000,00
- Conta de Água | R$ 1.200,00

## 2. Product Backlog

| Nº | Prioridade |  Usuário | Descrição |
| --- | --- | --- | --- |
| 01 | 🔴 Alta | Administrador (E.C.B.) | Como um administrador (E.C.B), quero/necessito de registrar o catálogo de containers com suas especificações (tamanho, voltagem, adicionais) para manter o controle interno do estoque e ter o que exibir aos clientes. |
| 02 | 🔴 Alta | Administrador | Como administrador, quero/necessito de atualizar o status de cada contêiner (livre, alugado, em manutenção) para evitar sobreposição e garantir que um equipamento alugado não seja prometido a outro cliente. |
| 03 | 🔴 Alta | Cliente (locatário) | Como um cliente (locatário), quero/necessito de visualizar a vitrine de containers online para conseguir consultar de forma autônoma as opções disponíveis e os seus valores. |
| 04 | 🔴 Alta | Cliente (locatário) | Como um cliente (locatário), quero/necessito de selecionar as datas de entrega e retirada na vitrine para simular e agendar o meu período de locação. |
| 05 | 🟡 Média | Administrador | Como um administrador, quero/necessito de registrar e acompanhar as locações ativas em um painel para gerenciar facilmente os prazos de vencimento e devolução reais do cliente. |
| 06 | 🟡 Média | Administrador | Como um administrador, quero/necessito de visualizar indicadores básicos de dispositivos (Dashboard) para ter uma visão gerencial rápida da capacidade de atendimento da empresa naquele dia. |
 
---

## 3. Visão de Produto - Frase do Elevador

**Para** a equipe da Casas Barreto e seus locatários (canteiro de obras e pessoas físicas) **Que têm** dificuldades com o controle manual de locações via planilhas e sofrem com a falta de sistemas específicos para esse nicho, **O** Sistema de Gestão Casas Barreto É uma plataforma web **Que oferece** o controle administrativo do estoque e uma vitrine online para consulta de disponibilidade e agendamento de datas.
**Diferentemente de** planilhas do Excel e sistemas ERP genéricos, o Sistema de Gestão Casas Barreto **oferece** uma solução sob medida para o fluxo de locadoras de containers, integrando a administração real do inventário diretamente com a visualização do cliente final.

---