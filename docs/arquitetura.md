# Arquitetura AUTOMAX: atual e futura

Base: commit `4cf714a`. A seção 1 descreve o que existe. Da seção 2 em diante, tudo que estiver marcado como futuro é **projeto**, ainda sem código.

## 1. Arquitetura atual

O site é estático. O navegador baixa arquivos do GitHub Pages e não chama nenhuma API da AUTOMAX.

```mermaid
flowchart LR
  subgraph TB1["Fronteira 1: dispositivo do visitante"]
    NAV["Navegador"]
    LS[("localStorage: tema, contraste, movimento")]
  end
  subgraph TB2["Fronteira 2: GitHub"]
    REPO["Repositório"]
    CI["GitHub Actions"]
    PAGES["GitHub Pages"]
  end
  subgraph TB3["Fronteira 3: estação de desenvolvimento"]
    DEV["Pessoa desenvolvedora"]
  end
  subgraph TB4["Fronteira 4: terceiros"]
    NPM["Registro npm"]
    WA["WhatsApp"]
  end
  NAV <-->|"A1: HTTPS, arquivos públicos"| PAGES
  NAV <--> LS
  NAV -.->|"A2: link wa.me, INATIVO"| WA
  DEV -->|"A3: push e pull request"| REPO
  REPO --> CI
  CI -->|"A3: publicação"| PAGES
  NPM -->|"A4: dependências"| CI
```

| Fluxo | Conteúdo | Situação |
|---|---|---|
| A1 | HTML, CSS, JS, imagens e fonte. O GitHub recebe dados técnicos da conexão, como o IP | Ativo |
| A2 | Mensagem que o próprio visitante revisa e envia | Inativo: número vazio |
| A3 | Código, validação de PR e publicação a cada push em `main` | Ativo |
| A4 | Pacotes instalados por `npm ci` com lockfile | Ativo |

### Controles existentes

- `npm ci` com `package-lock.json`; permissões de workflow restritas; validação de PR só com leitura.
- Verificação de que as **regras** do `.gitignore` cobrem segredos e artefatos locais.
- Mensagem exibida por `textContent` e codificada na URL; valores de configuração com escape no HTML.
- Teste que proíbe `innerHTML`, `eval` e gravação de outras chaves no `localStorage`.
- `rel="noopener"` nos links externos do WhatsApp.

### Lacunas observadas

| Lacuna | Consequência | Gate |
|---|---|---|
| Sem CSP no `index.html` | Não há segunda barreira contra script injetado | G1 |
| Actions referenciadas por tag (`@v4`, `@v3`), não por SHA | Tag alterada executa código diferente na publicação | G1 |
| Push em `main` publica direto; proteção da branch **não verificada** | Mudança pode ir ao ar sem revisão | G1 |
| Não há busca de segredos no conteúdo nem análise de dependências nos workflows | Vazamento ou vulnerabilidade pode passar despercebido | G1/G2 |
| Endereço `usuario.github.io/projeto` compartilha origem com outros projetos da mesma conta | O caminho não isola `localStorage` nem scripts. Hoje o efeito é mínimo; com login, seria inaceitável | G2 |
| A publicação usa `build:preview`, que não exige configuração completa | Adequado à prévia, inadequado após a abertura | G1 |
| Nenhum teste fixa a quantidade de 27 itens | A remoção acidental de um item não seria detectada | G1 |

## 2. Arquitetura futura

Uma API REST em **Java 21 com Spring Boot** é o único componente que acessa um **único SQL Server**, usando o **Microsoft JDBC Driver**. É um monólito modular: um só artefato implantável, com módulos `catalogo`, `solicitacao`, `identidade`, `contratacao`, `pagamento`, `entrega`, `suporte` e `auditoria`.

```mermaid
flowchart TB
  subgraph Z1["Zona 1: internet, não confiável"]
    NAV["Navegador: visitante, cliente ou equipe"]
  end
  subgraph Z2["Zona 2: borda pública"]
    EST["Frontend estático"]
    WAF["Proxy reverso: TLS, WAF e limites"]
  end
  subgraph Z3["Zona 3: aplicação, rede privada"]
    API["API REST: Java 21 e Spring Boot"]
    WRK["Tarefas em segundo plano: fila de saída"]
  end
  subgraph Z4["Zona 4: dados, rede privada restrita"]
    SQL[("SQL Server único")]
    OBJ[("Anexos e pacotes assinados")]
  end
  subgraph Z5["Zona 5: gestão e segurança"]
    SEG["Cofre de segredos e chaves"]
    OBS["Logs, métricas, alertas e IDS/IPS"]
    BKP[("Backup imutável em conta separada")]
    CD["CI/CD com aprovação"]
  end
  subgraph Z6["Zona 6: terceiros"]
    PAG["Provedor de pagamento"]
    MSG["WhatsApp e e-mail"]
    CON["Conectores e provedor de IA"]
  end
  NAV -->|"F1: HTTPS"| WAF
  NAV -->|"A1: HTTPS"| EST
  NAV -->|"F2: login e sessão"| WAF
  WAF --> API
  API -->|"F3: JDBC com TLS"| SQL
  WRK -->|"F3: JDBC com TLS"| SQL
  API -->|"F4: cria cobrança"| PAG
  PAG -->|"F4: notificação assinada"| WAF
  WRK -->|"F5: mensagens e integrações"| MSG
  WRK -->|"F5: saída permitida"| CON
  API -->|"F6: pacote e licença"| OBJ
  NAV -->|"F7: suporte e administração"| WAF
  CD -->|"F8: artefato assinado"| API
  SEG -->|"F8: segredo em execução"| API
  SQL -->|"F9: backup cifrado"| BKP
  API -->|"F9: logs sem dados sensíveis"| OBS
```

Cada seta que cruza uma zona atravessa uma *trust boundary*: exige autenticação da origem, validação da entrada, autorização, criptografia e registro. As ameaças de cada fluxo estão em [ameaças e CID](ameacas-cid.md).

### Regras entre zonas

| Origem → destino | Permitido | Negado |
|---|---|---|
| Internet → borda | 443 | Demais portas |
| Borda → aplicação | Porta da API, somente a partir do proxy | Acesso direto pela internet |
| Aplicação → SQL Server | Porta do banco, a partir da API e das tarefas | Qualquer outra origem |
| Aplicação → terceiros | Lista de destinos aprovados | Endereços internos, metadados do host e destinos livres |
| Equipe → gestão | Rede privada ou VPN, com MFA | RDP, SSH ou SQL públicos |
| Produção ↔ outros ambientes | Nada | Toda conexão |

## 3. As quatro camadas

O pedido fala em "quatro camadas" sem nomeá-las; esta é a divisão adotada em todos os documentos.

| Camada | Inclui | Responsabilidade de segurança |
|---|---|---|
| **C1 Apresentação** | Navegador e frontend estático | Exibir com segurança. Nunca decide preço, papel ou pagamento |
| **C2 Aplicação** | API e tarefas em segundo plano | Autenticar, autorizar, validar e aplicar regras |
| **C3 Dados** | SQL Server, anexos e backups | Restrições, permissões mínimas, criptografia e recuperação |
| **C4 Infraestrutura e operação** | Host, rede, CI/CD, segredos, monitoramento e terceiros | Isolar, atualizar, detectar e recuperar |

## 4. Ativos, dados e responsáveis

Classificação: **Público**, **Interno**, **Confidencial** (dado pessoal ou comercial) e **Restrito** (exposição causa dano grave). Os papéis são funções. **As pessoas ainda precisam ser designadas no G0**, e uma pessoa pode acumular funções, exceto solicitar e aprovar o mesmo estorno.

| Ativo | Dados | Classe | Prioridade CID | Papel responsável | Situação |
|---|---|---|---|---|---|
| Site e domínio | Textos, preços, marca | Público | I, D | Produto | Atual |
| Contato comercial configurado | Número de WhatsApp | Público | I | Produto | Pendente |
| Repositório e workflows | Código, histórico, permissões | Interno | I, C | Frontend / Operações | Atual |
| Preferências de exibição | Tema, contraste, movimento | Público | — | Frontend | Atual |
| Solicitações | Nome, contato, mensagem | Confidencial | C, I | Comercial | Futuro |
| Contas e sessões | Contato, hash de senha, segredo de MFA | Restrito | C, I | Backend / AppSec | Futuro |
| Propostas e pedidos | Escopo, valores, aceite | Confidencial | I, C | Comercial | Futuro |
| Cobranças e eventos | Referência, valor, estado; **sem cartão** | Confidencial | I, D | Financeiro | Futuro |
| Pacotes e licenças | Binário, assinatura, vínculo | Interno / Confidencial | I, D | Produto / Backend | Futuro |
| Credenciais de conectores | Tokens de sistemas do cliente | Restrito | C, I | Backend / AppSec | Futuro |
| Chamados e anexos | Mensagens e arquivos | Confidencial | C, D | Suporte | Futuro |
| SQL Server e backups | Todos os dados transacionais | Restrito | C, I, D | DBA | Futuro |
| Auditoria e logs | Quem fez o quê e quando | Confidencial | I, C | AppSec | Futuro |
| Segredos e chaves | Banco, provedor, assinatura | Restrito | C, I | Operações / AppSec | Futuro |
| Direitos do titular | Pedidos e respostas LGPD | Confidencial | C, I | Encarregado | Futuro |

## 5. Contrato da API futura

- Base `/api/v1`, JSON em UTF-8, datas em UTC (ISO 8601), identificadores públicos não sequenciais.
- Erros em `application/problem+json`, com `traceId` e sem pilha, consulta SQL ou versão de componente.
- `Idempotency-Key` obrigatório ao criar solicitação, aceite e cobrança.
- Atualização com controle de versão: valor antigo retorna `409`.
- Listagens paginadas, com máximo de 100 itens.
- Sessão opaca em cookie `__Host-`, `HttpOnly`, `Secure` e `SameSite=Lax`, com token CSRF nas escritas. Nenhum token no `localStorage`.
- CORS limitado à origem exata do frontend; nunca `*` com credenciais.

| Recurso ilustrativo | RF | Acesso |
|---|---|---|
| `GET /catalogo` | RF-01 | Público |
| `POST /solicitacoes` | RF-02 | Público, com limite |
| `/sessoes`, `/organizacoes/{id}/membros` | RF-03 | Público no login; demais autenticados |
| `/propostas/{id}`, `POST /propostas/{id}/aceite` | RF-04 | Organização dona |
| `POST /pedidos/{id}/cobrancas` | RF-05 | Organização dona |
| `POST /webhooks/pagamentos` | RF-05 | Provedor, por assinatura |
| `/licencas`, `/entregas` | RF-06 | Organização dona |
| `/chamados`, `/admin/*` | RF-07 | Organização dona / equipe com MFA |

São nomes de projeto: **nenhum desses endpoints existe hoje.**

## 6. Modelo conceitual de dados

```mermaid
erDiagram
  ORGANIZACAO ||--o{ VINCULO : possui
  USUARIO ||--o{ VINCULO : participa
  USUARIO ||--o{ SESSAO : abre
  ITEM_CATALOGO ||--o{ PRECO_VIGENCIA : tem
  SOLICITACAO |o--o{ PROPOSTA : origina
  ORGANIZACAO ||--o{ PROPOSTA : recebe
  PROPOSTA ||--|{ PROPOSTA_ITEM : contem
  ITEM_CATALOGO ||--o{ PROPOSTA_ITEM : referencia
  PROPOSTA ||--o| PEDIDO : gera
  PEDIDO ||--|{ COBRANCA : divide
  COBRANCA ||--o{ EVENTO_PAGAMENTO : recebe
  COBRANCA ||--o{ ESTORNO : pode_ter
  PEDIDO ||--o{ ENTREGA : produz
  PEDIDO ||--o{ LICENCA : concede
  ORGANIZACAO ||--o{ CONECTOR : configura
  ORGANIZACAO ||--o{ CHAMADO : abre
  CHAMADO ||--o{ MENSAGEM_CHAMADO : contem
  MENSAGEM_CHAMADO ||--o{ ANEXO : inclui
```

`EVENTO_AUDITORIA` e `MENSAGEM_SAIDA` (fila persistente) ficam fora do diagrama porque se relacionam com qualquer entidade por tipo e identificador.

| Entidade | Regra garantida no banco |
|---|---|
| `USUARIO` | Contato normalizado e único; somente hash da senha |
| `VINCULO` | Único por usuário + organização; papel em lista fechada |
| `PRECO_VIGENCIA` | Tipo em lista fechada; `SOB_ORCAMENTO` exige valores nulos; vigências sem sobreposição, validadas em transação |
| `PROPOSTA` | Única por número + versão; imutável após o envio |
| `PEDIDO` | Único por proposta, o que impede aceite duplicado |
| `COBRANCA` | Tipo `ENTRADA`, `SALDO` ou `MENSALIDADE`; valor maior que zero; moeda `BRL`; referência externa única |
| `EVENTO_PAGAMENTO` | Único por provedor + identificador do evento |
| `ESTORNO` | Aprovador diferente do solicitante; soma dos estornos limitada ao valor pago, validada em transação |
| `CONECTOR` | Segredo cifrado pela aplicação; o banco não guarda a chave |
| `EVENTO_AUDITORIA` | Somente inserção; sem `UPDATE` ou `DELETE` para a conta da API |

### Diretrizes para o SQL Server

- Dinheiro em `decimal(19,2)`, datas em `datetime2(3)` UTC, textos em `nvarchar` com limite, e concorrência por `rowversion`.
- `organizacao_id` nas tabelas de cliente, com filtro obrigatório na aplicação. Row-Level Security deve ser avaliada como segunda barreira.
- Índices nas chaves estrangeiras e filtros frequentes, confirmados por plano de execução.
- `READ_COMMITTED_SNAPSHOT` avaliado em teste de carga para reduzir bloqueio entre leitura e escrita.
- Migrações versionadas, executadas por conta separada e no formato expandir, migrar e contrair.
- Exclusão lógica não atende, sozinha, um pedido de eliminação. O descarte deve ser real ou por anonimização.

| Conta de banco | Permissão | Uso |
|---|---|---|
| `app` | Leitura e escrita nas tabelas necessárias; só inserção na auditoria; sem DDL | API e tarefas |
| `migracao` | DDL, habilitada apenas durante a implantação | CI/CD |
| `leitura` | Consulta a visões sem dados restritos | Relatórios |
| `backup` | Somente backup | Rotina automática |
| Administração | Nominal, temporária e com MFA no acesso | Emergência auditada |

`sa` permanece desabilitada. A API nunca usa `db_owner`.

## 7. Banco único: consequência e recuperação

Um único SQL Server simplifica transações e operação, mas é **ponto único de falha**. O desenho aceita interrupção de até 4 h (RTO) e perda de até 15 min (RPO), sem alta disponibilidade automática.

| Rotina proposta | Frequência | Destino |
|---|---|---|
| Backup completo | Semanal | Conta separada, cifrado e imutável |
| Backup diferencial | Diário | Idem |
| Backup do log de transações | A cada 10 min, com cópia concluída em até 5 min | Idem |
| Verificação de integridade | Semanal | Relatório com alerta |
| Restauração completa cronometrada | Mensal | Ambiente isolado, com acesso de produção |

O modelo de recuperação deve ser `FULL`; sem isso, o backup de log não funciona e o RPO não é atingível. A chave ou o certificado que decifra o backup deve ser guardado separadamente e entrar no teste de restauração.

## 8. Ambientes

| Ambiente | Dados | Pagamento | Acesso | Implantação |
|---|---|---|---|---|
| Local | Sintéticos | Simulado | Pessoa desenvolvedora | Manual |
| CI | Sintéticos, descartáveis | Simulado | Automação | A cada PR |
| Homologação | Sintéticos | Ambiente de testes do provedor | Equipe autorizada | Automática após merge |
| Produção | Reais, após G4 | Real, após G5 | Mínimo, nominal, com MFA | Aprovação manual |

Copiar produção para outro ambiente é proibido, mesmo com mascaramento parcial.

## 9. Decisões

| ID | Decisão | Situação | Motivo e consequência |
|---|---|---|---|
| D-01 | Java 21 e Spring Boot REST | Definida no pedido | A versão do Spring Boot será fixada no G2, entre as linhas com suporte ativo |
| D-02 | SQL Server único com Microsoft JDBC Driver | Definida no pedido | Consistência simples; aceita o ponto único de falha da seção 7 |
| D-03 | Monólito modular | Proposta | Adequado ao tamanho atual; módulos preservam separação futura |
| D-04 | Domínio próprio, com `www` e `api` no mesmo site | Proposta | `github.io` com API em outro domínio tornaria a sessão um cookie de terceiros, que navegadores bloqueiam. Também elimina a origem compartilhada |
| D-05 | Página de pagamento hospedada pelo provedor | Proposta | Reduz o escopo de cartão; depende da disponibilidade do provedor |
| D-06 | Sessão opaca no servidor em vez de JWT no navegador | Proposta | Revogação imediata; exige consulta à sessão |
| D-07 | Fila de saída no próprio SQL Server | Proposta | Evita outro serviço e perda de mensagem; o consumidor deve ser idempotente |
| D-08 | GitHub Pages para o site; host separado para a API | Proposta | O Pages só serve arquivos estáticos |

### Em aberto para o G0

| Tema | Responsável | Critério de escolha |
|---|---|---|
| Host da API e do banco | Operações | Rede privada, região, custo, backup e atualização |
| Edição do SQL Server | DBA | Criptografia, tamanho, agendamento e custo, conferidos na documentação oficial da versão |
| Provedor de pagamento | Financeiro | Assinatura de notificação, ambiente de testes, estorno e contrato |
| WhatsApp e e-mail | Produto | Titularidade empresarial e contrato |
| Hospedagem do frontend após login | Frontend / AppSec | Suporte a cabeçalhos HTTP: CSP via `<meta>` não cobre `frame-ancestors` |
| Cofre de segredos e monitoramento | Operações / AppSec | Auditoria, rotação e custo |
| Provedor de IA | Produto / Encarregado | Uso dos dados, retenção e transferência internacional |
