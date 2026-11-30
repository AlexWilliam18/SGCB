## 2 - Snowballing

## Snowballing
O snowballing na pesquisa de artigos científicos é uma técnica de busca de literatura onde você usa um artigo altamente relevante (chamado de artigo "semente") para encontrar outros trabalhos conectados a ele.

Essa técnica se divide em duas direções de busca:
Backward Snowballing (Busca para trás): Consiste em analisar a lista de referências citadas no final do artigo que você está lendo. O objetivo é descobrir os estudos mais antigos e fundamentais que serviram de base teórica para aquela pesquisa.

Forward Snowballing (Busca para frente): Consiste em descobrir quais trabalhos mais recentes citaram o artigo que você está lendo. Isso geralmente é feito usando plataformas acadêmicas (como Google Acadêmico, Scopus ou Web of Science) para rastrear o impacto do estudo e entender como o tema evoluiu desde a sua publicação.

## Artigos analisados - Backward Snowballing

**1º Artigos 1 e 4: Sistemas de Estoque em PHP e MySQL (IFFarroupilha / Unicatólica)**

Fundamentam a substituição de controles manuais e a redução de falhas humanas na engenharia de software de Pressman & Maxim e Sommerville, estruturando o banco de dados MySQL com base na modelagem relacional e normalização (1FN–3FN) de Elmasri & Navathe e Heuser, além de apoiar o controle de furos, alocação e ponto de reposição nas teorias logísticas de Dias, Ballou e Pozo.

**2º Artigo 2: Sistema Web de Agendamento com Node.js, Express e MySQL (IFTM)**

Baseia a integração cliente-servidor na arquitetura REST de Fielding e o processamento assíncrono (non-blocking I/O) de requisições simultâneas nas obras de Casciaro & Mammino e Flanagan, garantindo a integridade dos agendamentos contra conflitos de horário (double-booking) por meio das transações ACID descritas por Silberschatz, Korth & Sudarshan.

**3º Artigos 3 e 5: Aplicação Offline para Gestão de Estoques e Redução de Perdas (UFOP)**

Apoiam a persistência local contra duplicidades e perda de dados nos padrões de sincronização e concorrência (Optimistic/Pessimistic Offline Lock) de Fowler e Kleppmann, enquanto justificam a erradicação de controles manuais em papel ou planilhas isoladas pelo impacto financeiro e logístico demonstrado por Slack, Chambers & Johnston e Bowersox & Closs.

**4º Artigo 6: Sistema Web Integrado à Gestão de Microempresas (PUC Minas)**

Sustenta a fluidez de navegação e a rapidez operacional sem recarregamentos desnecessários de tela nas heurísticas de usabilidade de Nielsen e Krug, aliadas à teoria de Sistemas de Informação Gerenciais (SIG) de Laudon & Laudon para centralizar dados de clientes e inventário em relatórios de apoio à decisão.

**5º Artigo 7: Conversão de HTML para PDF com Puppeteer (Latenode)**

Embasa a configuração de margens, cabeçalhos e quebras de página diretamente nas especificações da W3C CSS Paged Media (regras @page e @media print), utilizando a arquitetura do Chrome DevTools Protocol (CDP) e do Google Chrome Labs para renderizar a árvore DOM via Chromium headless e convertê-la em documentos PDF.


## Artigos analisados - Forward Snowballing

**1º Artigos 1 e 4: Sistemas de Estoque em PHP e MySQL (IFFarroupilha / Unicatólica)**

Superam o forte acoplamento e as vulnerabilidades do código estrutural puro ao evoluírem, nos trabalhos posteriores, para arquiteturas desacopladas em camadas (MVC e APIs REST em Node.js/Express ou frameworks modernos), adotando Prepared Statements e ORMs (como Prisma e Sequelize) para blindar o banco de dados contra SQL Injection e implementar logs automatizados de auditoria no rastreamento de entradas e saídas.

**2º Artigo 2: Sistema Web de Agendamento com Node.js, Express e MySQL (IFTM)**

Avança de um sistema monolítico restrito ao controle interno da oficina para arquiteturas orientadas a eventos e microsserviços, nas quais estudos derivados implementam autenticação segura via middlewares (JWT), validação rigorosa de dados em trânsito, integração com APIs de mensageria para notificação automática de clientes e emissão integrada de ordens de serviço e comprovantes em PDF.

**3º Artigos 3 e 5: Aplicação Offline para Gestão de Estoques e Redução de Perdas (UFOP)**

Evoluem da limitação de manter um banco de dados isolado em um único aparelho móvel para o paradigma Local-First e Progressive Web Apps (PWA), integrando servidores locais em rede (LAN com Node.js e MySQL) ou bancos embarcados (IndexedDB / SQLite) a rotinas de sincronização em segundo plano que resolvem conflitos automaticamente assim que a conexão é restabelecida.

**4º Artigo 6: Sistema Web Integrado à Gestão de Microempresas (PUC Minas)**

Desdobra-se da manipulação manual de DOM em páginas tradicionais para interfaces reativas baseadas no conceito de Zero Page Reload, utilizando Fetch API assíncrona e arquiteturas Single Page Application (SPA) para atualizar listagens de estoque, cadastros de clientes e filtros de relatórios financeiros em tempo real, sem travamentos ou recarregamentos de tela.

**5º Artigo 7: Conversão de HTML para PDF com Puppeteer (Latenode)**

Soluciona o gargalo de alto consumo de memória RAM e CPU — causado pela abertura de um navegador completo a cada documento gerado — por meio do padrão arquitetural Singleton Browser Instance e pools de contexto em trabalhos posteriores, mantendo uma única instância do Chromium ativa em background no Node.js que apenas abre e descarta abas leves sob demanda para renderizar relatórios e notas fiscais em alta velocidade.