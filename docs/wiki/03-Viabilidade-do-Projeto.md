## 3 - Viabilidade do Projeto

## Viabilidade Operacional

A Viabilidade Operacional avalia o conhecimento necessário para construir o projeto: o planejamento, a modelagem e o desenvolvimento de um Sistema de Gestão de Locação (Rental Management System - RMS):

---

### Conhecimento Necessários

| **Área de Conhecimento** | **Aplicação no Projeto** | **Etapas em que é Utilizado** |
| --- | --- | --- |
| **Desenvolvimento de sistemas Web** | Construção da aplicação e de suas funcionalidades | Desenvolvimento, Manutenção |
| **Lógica de programação** | Implementação das regras de negócio | Desenvolvimento, testes |
| **Modelagem de dados** | Estruturação do banco de dados e dos relacionamentos | Análise, planejamento |
| **Desenvolvimento de interfaces** | Criação de telas e da experiência do usuário | Desenvolvimento |
| **Controle de versão** | Gerenciamento do código-fonte e colaboração da equipe | Todas as etapas |

### Ferramentas utilizadas no Projeto

| Tecnologia / Ferramenta | Conhecimento Necessário | Papel no Projeto |
| --- | --- | --- |
| **VSCode** | Configuração de ambiente de desenvolvimento, uso de extensões (PHP Intelephense, GitLens, formatadores), depuração de código (Xdebug) e atalhos de produtividade. | Ambiente para escrita e edição do código. |
| **MySQL** | Modelagem relacional de dados, normalização (1FN a 3FN), chaves primárias/estrangeiras, escrita de queries SQL (DML/DDL), índices e integridade referencial. | Armazenamento do banco de dados do sistema. |
| **PHP 8.5** | Programação Orientada a Objetos (POO), arquitetura MVC, recursos modernos do PHP 8.5 (tipagem estrita, *readonly*, *match*), PDO com *prepared statements*, manipulação de sessões e geração de PDFs. | Lógica do back-end e regras de negócio. |
| **JavaScript** | Manipulação da DOM, consumo de APIs/rotas via Fetch API/AJAX, manipulação de eventos, máscaras de *input* e lógica assíncrona. | Interatividade da tela e validações em tempo real. |
| **HTML5** | Estruturação semântica de páginas, formulários com tipos e atributos nativos, boas práticas de acessibilidade e organização de templates. | Estrutura e esqueleto das páginas. |
| **CSS3** | Box model, Flexbox, CSS Grid, media queries para responsividade, tipografia e estilização de regras específicas para impressão (`@media print`). | Estilização visual e design da interface. |
| **Bootstrap** | Sistema de grid responsivo (12 colunas), classes utilitárias e uso de componentes prontos (modais, tabelas responsivas, alertas, *cards* e formulários). | Componentes prontos e adaptação para celular/computador. |
| **Git & GitHub** | Comandos de versionamento (`clone`, `branch`, `commit`, `pull`, `push`, `merge`), resolução de conflitos, fluxo de trabalho em equipe (*feature branching*) e abertura de *Pull Requests*. | Versionamento e controle de alterações em equipe. |
| **LiveShare** | Conhecimentos básicos de programação, Visual Studio Code, internet e, preferencialmente, Git e GitHub. | Permite que vários desenvolvedores trabalhem juntos no mesmo código em tempo real, facilitando a colaboração, a correção de erros e o desenvolvimento de projetos em equipe. |
| **Node.js** | Conhecimentos básicos de JavaScript, lógica de programação, terminal e gerenciamento de pacotes com npm. | Conversão de HTML5 para PDF na geração de contrato |
## Viabilidade Técnica

A Viabilidade Técnica analisa se os recursos tecnológicos, ferramentas, linguagens e infraestrutura escolhidos são adequados para construir e manter o RMS.

---

| Camada / Recurso | Tecnologia | Função no Projeto | Justificativa da Viabilidade |
| --- | --- | --- | --- |
| **Ambiente de Desenvolvimento** | VSCode | Edição, depuração e escrita centralizada do código-fonte por toda a equipe. | Gratuito, leve, multiplataforma e com ecossistema completo de extensões oficiais para PHP, SQL, HTML e Git. |
| **Banco de Dados (Persistência)** | MySQL | Armazenamento relacional e estruturado de clientes, equipamentos, contratos e histórico de faturamento. | Código aberto (*open-source*), alta maturidade, suporte nativo a transações seguras (ACID) e compatibilidade imediata com PHP. |
| **Back-end (Regras de Negócio)** | PHP 8.5 | Lógica de negócio, validação de crédito, geração de faturas/contratos e comunicação com o banco de dados. | Baixo custo de hospedagem, evolução de desempenho e tipagem estrita na versão 8.5, além de ampla oferta de bibliotecas e documentação. |
| **Front-end (Comportamento)** | JavaScript | Interatividade das telas, validações em tempo real, máscaras de *input* e filtros sem recarregar a página. | Execução nativa no navegador do usuário (dispensa servidores dedicados para a UI), sem dependência obrigatória de *frameworks* pesados. |
| **Front-end (Estruturação)** | HTML5 | Construção da estrutura semântica dos formulários de cadastro, tabelas operacionais e minutas. | Padrão universal da web, custo zero de licenciamento e suporte nativo a campos modernos de formulários e acessibilidade. |
| **Front-end (Estilização)** | CSS3 | Customização visual, identidade da marca e regras para impressão física de contratos e faturas (`@media print`). | Suporte nativo em todos os navegadores, permitindo ajustes visuais finos e relatórios bem diagramados sem overhead de pacotes. |
| **Front-end (Framework UI)** | Bootstrap | Aceleração do design com componentes prontos (modais, alertas, botões) e garantia de layout responsivo. | Reduz drasticamente o tempo de desenvolvimento de telas, mantém padrão visual limpo e se adapta tanto a PCs de escritório quanto a celulares na obra. |
| **Controle de Versão & Colaboração** | Git & GitHub | Versionamento de código, rastreamento de alterações e sincronização do trabalho simultâneo do time. | Padrão global da indústria, seguro, gratuito para repositórios privados e com integração direta ao VSCode. |


## Viabilidade de Cronograma

A primeira versão funcional do ERP será desenvolvida entre setembro e dezembro de 2026. A segunda fase, de expansão, ocorrerá entre fevereiro e junho de 2027.

### Fase 1 — Primeira Versão Funcional (Setembro a Dezembro de 2026)

| **Período** | **Etapa** | **Atividades** |
| --- | --- | --- |
| **Setembro/2026** | Planejamento | Levantamento de requisitos e modelagem |
| **Outubro/2026** | Base arquitetural | Preparação contratual |
| **Outubro a Novembro/2026** | Desenvolvimento do MVP | Módulos de PDV, Estoque e Clientes |
| **Dezembro/2026** | Integração e implantação | Integração, testes, documentação e implantação |

**Resultado esperado:** primeira versão funcional, preparada para receber os demais módulos.

---

### Fase 2 - Expansão e Aprimoramento (Fevereiro a Junho de 2027)

| **Frente de Trabalho** | **Atividades** |
| --- | --- |
| **Novos Módulos** | Sistema de Agenda imbutido |
| **Multi-Tenant** | Aprimoramento para atender diferentes empresas de forma segura e independente |
| **Qualidade** | Melhorias de desempenho, usabilidade e segurança |
| **Integração** | Novos módulos conectados por eventos, contratos e interfaces, mantendo baixo acoplamento |

**Resultado esperado:** versão mais completa e consolidada, preparada para implementação em diversas empresas com propostas variadas.

## Viabilidade Econômica

### 1. Premissas do projeto

| Premissa | Valor Adotado | Observação |
| :--- | :--- | :--- |
| **Duração do Projeto** | 30 meses (2,5 anos) | Período de desenvolvimento, validação e maturação da operação |
| **Tamanho da Equipe** | 5 sócios | Desenvolvedores full-stack, comercial, suporte e implantação |
| **Modelo de trabalho** | Presencial / Híbrido flexível | Base operacional enxuta em Itapira com visitas regionais |
| **Remuneração dos sócios** | R$ 2.800,00 / mês por sócio | Total de R$ 14.000,00/mês (R$ 168.000,00/ano em pró-labore inicial de validação) |
| **Regime tributário** | Simples Nacional (Anexo III) | Enquadramento garantido pelo Fator R ($\ge 28\%$) para o CNAE 6203-1/00 |
| **Alíquota efetiva** | 7,01% (média anual) | Progressão entre a 1ª e a 2ª faixa do Anexo III sobre receita de R$ 291,25 mil/ano |
| **Margem Operacional** | ~8,9% líquida no Ano 1 | Lucro líquido de R$ 26.033,02 no 1º ano; *payback* total do CAPEX no 2º trimestre do Ano 2 |

---

### 2. Investimento Inicial em Equipamentos e Estrutura (CAPEX)

Dimensionamento enxuto para 5 postos de trabalho simultâneos, computação de desenvolvimento, climatização adequada para o ambiente e estrutura de atendimento.

| Categoria | Item / Especificação | Qtd | Valor Unit. (R$) | Total (R$) |
| :--- | :--- | :---: | :---: | :---: |
| **Equipamentos Principais (TI)** | Notebook Dell/Lenovo Core i7/Ryzen 7, 32GB RAM, SSD 1TB NVMe | 5 | 5.500,00 | 27.500,00 |
| **Equipamentos Principais (TI)** | Monitores 27" Full HD IPS ergonômicos | 5 | 1.050,00 | 5.250,00 |
| **Equipamentos Principais (TI)** | Kits periféricos ergonômicos (teclado, mouse, headset com cancelamento) | 5 | 450,00 | 2.250,00 |
| **Equipamentos Principais (TI)** | No-Break Senoidal Corporativo 2200VA (proteção dos 5 postos e rede) | 1 | 2.400,00 | 2.400,00 |
| **Equipamentos Principais (TI)** | Roteador corporativo Wi-Fi 6 + Switch Gigabit Gerenciável de 8 portas | 1 | 900,00 | 900,00 |
| **Mobiliário e Ergonomia** | Cadeiras ergonômicas certificadas NR-17 | 5 | 850,00 | 4.250,00 |
| **Mobiliário e Ergonomia** | Plataforma de trabalho integrada (ilha para 6 lugares com calha elétrica) | 1 | 3.400,00 | 3.400,00 |
| **Climatização e Infraestrutura** | Ar-condicionado Split Inverter 18.000 BTUs + Instalação técnica | 1 | 3.800,00 | 3.800,00 |
| **Equipamentos de Apoio** | Smartphones corporativos (linhas do Comercial e do Suporte) | 2 | 1.200,00 | 2.400,00 |
| **Copa e Apoio Operacional** | Frigobar, micro-ondas, cafeteira, bebedouro e lixeiras | 1 | 2.500,00 | 2.500,00 |
| **Legalização da Empresa** | Registro JUCESP, taxa municipal Itapira, e-CNPJs e alvará | 1 | 1.800,00 | 1.800,00 |
| **Total do CAPEX Inicial** | | | | **56.450,00** |

---

### 3. Custos Operacionais Mensais e Anuais (OPEX)

Acomodação de 5 postos em sala comercial de aproximadamente 60 m² a 75 m² em Itapira, com estrutura enxuta para validação comercial na região.

| Categoria | Descrição da Despesa | Custo Mensal (R$) | Custo Anual (R$) |
| :--- | :--- | :---: | :---: |
| **Espaço Físico** | Aluguel de sala comercial ampla (60 m² a 75 m² em Itapira) | 1.800,00 | 21.600,00 |
| **Espaço Físico** | Taxa condominial e manutenção predial | 250,00 | 3.000,00 |
| **Espaço Físico** | IPTU proporcional mensal | 140,00 | 1.680,00 |
| **Contas Básicas** | Energia elétrica (CPFL Santa Cruz - 5 computadores + ar 18k BTUs) | 680,00 | 8.160,00 |
| **Contas Básicas** | Água e esgoto (SAAE Itapira - consumo comercial para 5 pessoas) | 130,00 | 1.560,00 |
| **Telecomunicações** | Internet Fibra Óptica Corporativa (600 Mbps com redundância) | 220,00 | 2.640,00 |
| **Telecomunicações** | Planos móveis corporativos com WhatsApp ilimitado (2 linhas) | 130,00 | 1.560,00 |
| **Serviços Contábeis** | Honorários contábeis (gestão do Simples Nacional e folha da equipe) | 650,00 | 7.800,00 |
| **Infraestrutura em Nuvem** | Servidores (AWS/DigitalOcean), banco, domínio, e-mails e licenças de software | 950,00 | 11.400,00 |
| **Deslocamento Regional** | Combustível e pedágio (visitas comerciais: Baixa Mogiana e Circuito das Águas) | 1.100,00 | 13.200,00 |
| **Material e Limpeza** | Produtos de limpeza, papel, materiais de escritório e insumos de copa | 250,00 | 3.000,00 |
| **Remuneração da Equipe** | Folha de pagamento total dos 5 sócios (R$ 2.800,00 cada) | 14.000,00 | 168.000,00 |
| **Total Custos Operacionais** | **OPEX Base (sem impostos sobre notas fiscais)** | **20.400,00** | **244.800,00** |

---

### 4. Metas Comerciais e Precificação do SaaS

Com 2 sócios dedicados à prospecção comercial e 1 à implantação presencial, a operação viabiliza fechar **50 locadoras ativas** ao final do primeiro ano com ticket acessível para pequenas e médias empresas:

* **Assinatura mensal recorrente (MRR):** R$ 650,00 por locadora (pacote corporativo para múltiplos usuários, controle de pátio e relatórios operacionais).
* **Taxa de implantação/setup:** R$ 1.600,00 (cobrada uma única vez por entrada para cobrir o trabalho presencial de migração de dados e parametrização).
* **Meta de clientes:** Crescimento progressivo iniciando com 3 clientes no mês 1 e atingindo 50 locadoras ativas no mês 12 (gerando R$ 32.500,00/mês de MRR contratado de saída).

| Mês | Novos Clientes | Clientes Ativos | Rec. Setups (R$) | Rec. Mensal (R$) | Faturamento Bruto (R$) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **1** | 3 | 3 | 4.800,00 | 1.950,00 | 6.750,00 |
| **2** | 4 | 7 | 6.400,00 | 4.550,00 | 10.950,00 |
| **3** | 4 | 11 | 6.400,00 | 7.150,00 | 13.550,00 |
| **4** | 4 | 15 | 6.400,00 | 9.750,00 | 16.150,00 |
| **5** | 5 | 20 | 8.000,00 | 13.000,00 | 21.000,00 |
| **6** | 5 | 25 | 8.000,00 | 16.250,00 | 24.250,00 |
| **7** | 5 | 30 | 8.000,00 | 19.500,00 | 27.500,00 |
| **8** | 5 | 35 | 8.000,00 | 22.750,00 | 30.750,00 |
| **9** | 4 | 39 | 6.400,00 | 25.350,00 | 31.750,00 |
| **10** | 4 | 43 | 6.400,00 | 27.950,00 | 34.350,00 |
| **11** | 4 | 47 | 6.400,00 | 30.550,00 | 36.950,00 |
| **12** | 3 | 50 | 4.800,00 | 32.500,00 | 37.300,00 |
| **Total** | **50** | **50** | **80.000,00** | **211.250,00** | **291.250,00** |

---

### 5. Cálculo Detalhado de Impostos (Simples Nacional)

A empresa enquadra-se no **CNAE 6203-1/00** (desenvolvimento e licenciamento de softwares).

**Validação do Fator R**

A permanência no Anexo III exige folha de pagamento/pró-labore $\ge 28\%$ da receita bruta:
* Folha anual da equipe: **R$ 168.000,00**
* Faturamento bruto anual projetado: **R$ 291.250,00**

$$\text{Fator R} = \frac{168.000,00}{291.250,00} = 57,68\%$$

O Fator R de **57,68%** mantém a empresa enquadrada nas regras vantajosas do Anexo III durante todo o período.

**Apuração Fiscal Progressiva do Ano 1**

Nos primeiros 5 meses, com a receita acumulada dentro do limite de R$ 180.000,00, a alíquota é de 6,00%. A partir do 6º mês, o faturamento acumulado anualizado entra na 2ª faixa do Anexo III (alíquota nominal de 11,20% com dedução de R$ 9.360,00), elevando suavemente a alíquota efetiva:

| Mês | Faturamento Bruto (R$) | Alíquota Efetiva Apurada | Valor do DAS Recolhido (R$) |
| :---: | :---: | :---: | :---: |
| **1** | 6.750,00 | 6,00% | 405,00 |
| **2** | 10.950,00 | 6,00% | 657,00 |
| **3** | 13.550,00 | 6,00% | 813,00 |
| **4** | 16.150,00 | 6,00% | 969,00 |
| **5** | 21.000,00 | 6,00% | 1.260,00 |
| **6** | 24.250,00 | 6,15% | 1.491,38 |
| **7** | 27.500,00 | 6,66% | 1.831,50 |
| **8** | 30.750,00 | 7,06% | 2.169,50 |
| **9** | 31.750,00 | 7,36% | 2.336,80 |
| **10** | 34.350,00 | 7,61% | 2.614,04 |
| **11** | 36.950,00 | 7,82% | 2.889,49 |
| **12** | 37.300,00 | 7,99% | 2.980,27 |
| **Total** | **291.250,00** | **7,01% (média anual)** | **20.416,98** |

---

### 6. Fluxo de Caixa Mês a Mês (Garantia de Saldo Positivo)

Para garantir que a conta bancária nunca entre no vermelho durante os meses de maturação inicial da carteira, é necessário um **Capital de Giro Inicial de R$ 50.000,00** (somado ao CAPEX de R$ 56.450,00, totalizando **R$ 106.450,00** de aporte inicial).

| Mês | Rec. Bruta Total (R$) | Impostos DAS (R$) | OPEX Fixo (R$) | Resultado Líquido do Mês (R$) | Saldo Bancário em Caixa (R$) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **0** | - | - | - | - | **50.000,00** *(Aporte Giro)* |
| **1** | 6.750,00 | 405,00 | 20.400,00 | -14.055,00 | **35.945,00** |
| **2** | 10.950,00 | 657,00 | 20.400,00 | -10.107,00 | **25.838,00** |
| **3** | 13.550,00 | 813,00 | 20.400,00 | -7.663,00 | **18.175,00** |
| **4** | 16.150,00 | 969,00 | 20.400,00 | -5.219,00 | **12.956,00** |
| **5** | 21.000,00 | 1.260,00 | 20.400,00 | -660,00 | **12.296,00** *(Ponto Mínimo)* |
| **6** | 24.250,00 | 1.491,38 | 20.400,00 | +2.358,62 | **14.654,62** *(Break-even)* |
| **7** | 27.500,00 | 1.831,50 | 20.400,00 | +5.268,50 | **19.923,12** |
| **8** | 30.750,00 | 2.169,50 | 20.400,00 | +8.180,50 | **28.103,62** |
| **9** | 31.750,00 | 2.336,80 | 20.400,00 | +9.013,20 | **37.116,82** |
| **10** | 34.350,00 | 2.614,04 | 20.400,00 | +11.335,96 | **48.452,78** |
| **11** | 36.950,00 | 2.889,49 | 20.400,00 | +13.660,51 | **62.113,29** |
| **12** | 37.300,00 | 2.980,27 | 20.400,00 | +13.919,73 | **76.033,02** |
| **Total** | **291.250,00** | **20.416,98** | **244.800,00** | **+26.033,02** | **76.033,02** |

* **Ponto de Equilíbrio (*Break-even*):** Alcançado no **Mês 6** (com 25 clientes ativos). A partir desse momento, as entradas mensais cobrem todas as despesas e impostos com folga crescente.
* **Segurança de Caixa:** O saldo bancário atinge sua mínima no **Mês 5** (**R$ 12.296,00**), garantindo liquidez sem risco de insolvência, e encerra o 12º mês com **R$ 76.033,02** em conta corrente (recomposição integral dos R$ 50.000,00 de capital de giro + **R$ 26.033,02** de lucro líquido acumulado).

---

### 7. Resumo Executivo e Gastos Totais

#### Indicadores Consolidados do Ano 1

| Indicador Estratégico | Valor / Parâmetro | Detalhamento |
| :--- | :--- | :--- |
| **Perfil da Equipe** | **5 Sócios (R$ 2,8k/mês cada)** | Equipe multidisciplinar dedicada ao desenvolvimento, vendas e implantação inicial. |
| **Investimento em Estrutura (CAPEX)** | **R$ 56.450,00** | 5 notebooks, 5 monitores, ar-condicionado 18k BTUs, no-break 2200VA, móveis e legalização. |
| **Capital de Giro Inicial Requerido** | **R$ 50.000,00** | Reserva que assegura caixa positivo em todos os meses (mínima de R$ 12,3k no Mês 5). |
| **Aporte de Capital Total Inicial** | **R$ 106.450,00** | Montante financeiro total (CAPEX + Capital de Giro) para viabilizar o arranque. |
| **Custo Operacional Mensal (OPEX)** | **R$ 20.400,00 / mês** | Despesas prediais em Itapira, nuvem, combustível regional e folha de R$ 14k. |
| **Faturamento Bruto Projetado (Ano 1)** | **R$ 291.250,00** | 50 locadoras conquistadas (R$ 211,25k em mensalidades + R$ 80k em setups de entrada). |
| **Tributação Total Anual (Simples Nacional)** | **R$ 20.416,98** | Alíquota média anual de 7,01% via Anexo III (benefício do Fator R em 57,68%). |
| **Ponto de Equilíbrio (*Break-even*)** | **Mês 6 (25 clientes)** | Momento em que a receita bruta do mês supera todas as saídas operacionais e tributos. |
| **Lucro Líquido do Exercício (Ano 1)** | **R$ 26.033,02** | Saldo positivo operacional após pagamento de todos os salários, despesas e impostos. |
| **Saldo Bancário Final em Conta (Mês 12)** | **R$ 76.033,02** | Recomposição integral do capital de giro inicial somada ao lucro líquido acumulado. |
| **Receita Recorrente Contratada de Saída** | **R$ 32.500,00 / mês** | Base contratual de MRR garantida para o início do Ano 2 (R$ 390 mil/ano em assinaturas). |

#### Resumo dos Gastos Totais

O gasto operacional fixo é de **R$ 20.400,00 por mês** (**R$ 244.800,00 ao ano**). Ao somar os impostos sobre as notas emitidas (Simples Nacional) e a estrutura inicial de equipamentos (CAPEX), o desembolso total necessário no primeiro ano divide-se da seguinte forma:

| Categoria de Gasto | Valor Mensal Médio (R$) | Valor Anual Consolidado (R$) | Descrição |
| :--- | :---: | :---: | :--- |
| **Equipe (Folha)** | 14.000,00 | 168.000,00 | 5 sócios com pró-labore inicial de R$ 2.800,00 cada |
| **Custos Operacionais Fixos** | 6.400,00 | 76.800,00 | Aluguel comercial, luz, água, nuvem, combustível e contabilidade |
| **Subtotal Operacional Fixo (OPEX)** | **20.400,00** | **244.800,00** | Custo obrigatório recorrente para manter a empresa aberta |
| **Impostos (Simples Nacional - DAS)** | 1.701,42 *(média)* | 20.416,98 | Varia de R$ 405,00 (mês 1) a R$ 2.980,27 (mês 12) |
| **Total Operacional Corrente (OPEX + Impostos)** | **22.101,42** *(média)* | **265.216,98** | Custo total da operação rodando |
| **Investimento Inicial (CAPEX)** | Pontual *(Mês 0)* | 56.450,00 | 5 notebooks, 5 monitores, móveis, climatização e legalização |
| **Desembolso Total Bruto do Ano 1** | — | **321.666,98** | Faturamento necessário no Ano 1 para cobrir 100% dos custos e CAPEX |

#### Detalhamento das Faixas Mensais

* **Gasto Mensal no Início (Mês 1):** **R$ 20.805,00**  
  *(R$ 20.400,00 de custos fixos + R$ 405,00 de impostos sobre o faturamento inicial).*
* **Gasto Mensal no Final do 1º Ano (Mês 12):** **R$ 23.380,27**  
  *(R$ 20.400,00 de custos fixos + R$ 2.980,27 de impostos sobre o faturamento de 50 locadoras ativas).*