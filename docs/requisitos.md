# Requisitos AUTOMAX

| Campo | Valor |
|---|---|
| Situação | Proposta para revisão (issue #3) |
| Base analisada | commit `4cf714a`, em 31/12/2026 |
| Documentos irmãos | [arquitetura](arquitetura.md) · [ameaças e CID](ameacas-cid.md) · [rastreabilidade](rastreabilidade.md) · [política de segurança](../SECURITY.md) |

## 1. Como ler este documento

- **Atual**: existe no commit base e foi conferido por leitura do código. Nenhum teste foi executado para escrever este documento.
- **Futuro**: ainda não existe. Não há backend, banco de dados, login, pagamento nem endpoint próprio.
- **Proposto**: número ou regra sugerida aqui, que só vale depois da aprovação no gate G0.
- **Deve** indica obrigação verificável. Um requisito sem teste positivo e negativo na [rastreabilidade](rastreabilidade.md) não está pronto para implementação.

### Origem e limites

Há duas séries de requisitos, com numeração independente:

- **LP-RF01 a LP-RF07**: requisitos da landing page, conforme a referência original do Prompt Mestre informada pelo usuário na revisão de 31/12/2026.
- **RF-01 a RF-07**: requisitos do futuro sistema SaaS, derivados do conteúdo do site e dos temas do pedido (host, terceiros, pagamentos, dados e suporte).

O mesmo número **não** indica o mesmo assunto. A ligação está na [correspondência entre LP-RF e RF](#correspondência-entre-lp-rf-e-rf). A issue #3 não foi aberta diretamente, porque o trabalho foi feito sem rede.

O plano Google foi consultado **nesta revisão**, na tarefa `automax-cid-frontend-20261231`; ele ainda não estava disponível na primeira versão. Foram aproveitados os estágios, a separação entre PR 1 (requisitos) e PR 2 (frontend) e os critérios do site estático. As metas divergentes estão na [rastreabilidade](rastreabilidade.md#7-metas-operacionais-propostas), para decisão no G0.

A base conceitual de segurança é o material *Segurança em Sistemas da Informação* (FICR), nos tópicos informados no pedido: CID; ciclo entender, proteger, controlar, detectar e testar; políticas, autenticação, autorização, criptografia, assinatura, redes privadas, firewall, IDS/IPS, pentest e mitigação.

## 2. Situação atual

| Fato | Onde conferir |
|---|---|
| Landing page estática (Vite, HTML, CSS, GSAP) no GitHub Pages | `vite.config.js`, `.github/workflows/publicar.yml` |
| 27 itens de catálogo em 4 grupos, mais 3 planos (Start, Business, Pro) | `index.html`, `config/site.config.js` |
| Central de Vendas — Start é piloto em desenvolvimento, sem preço nem instalação | `index.html`, seção `catalogo` |
| WhatsApp vazio e e-mail institucional pendente; os CTAs levam a `#contato` | `config/site.config.js`, `scripts/build/template.mjs` |
| `noindex` ativo **somente porque** o WhatsApp está vazio | `scripts/build/template.mjs`, função `renderizar` |
| Nenhum dado de visitante é enviado ou gravado; só três preferências de exibição no `localStorage` | `src/main.js` |
| 18 testes Node definidos | `tests/site.test.mjs` |
| Site não transacional: ninguém compra, paga ou cria conta | `index.html` |

> **Atenção:** preencher `whatsapp` com um número em formato válido remove o `noindex` e ativa os sete CTAs de uma só vez. Como o push em `main` publica automaticamente, essa edição equivale à abertura comercial do site e deve passar pelo G1.

## 3. Escopo e atores

**Dentro do escopo futuro:** catálogo, solicitação de diagnóstico, contas, proposta e contratação, pagamento, entrega e licença, suporte e administração.

**Integrações planejadas:** conectores oficiais da Central de Vendas com Amazon, Mercado Livre e Shopee. Cada um é um módulo independente, com aprovação da plataforma, credenciais, testes e liberação próprios. A falta ou falha de um não bloqueia os demais. **Nenhum está disponível hoje.**

**Fora do escopo:** operar um marketplace próprio, em que terceiros vendam pela AUTOMAX; armazenamento de dados de cartão, emissão fiscal, atendimento 24 horas, aplicativo móvel nativo e desenvolvimento ilimitado incluído em mensalidade.

| Ator | Pode | Não pode |
|---|---|---|
| Visitante | Ver catálogo, pedir diagnóstico | Ver qualquer dado de cliente |
| Cliente | Ver e agir sobre dados da própria organização | Ver outra organização, alterar valores |
| Cliente administrador | Tudo do cliente, mais convidar e remover membros | Conceder papéis internos |
| Comercial | Tratar solicitações, criar propostas | Estornar, alterar auditoria |
| Suporte | Ver e responder chamados | Ver segredos de conectores, estornar |
| Financeiro | Conciliar e solicitar estorno | Aprovar o próprio estorno |
| Administrador interno | Gerir catálogo, papéis e licenças | Alterar ou apagar auditoria |

## 4. Requisitos funcionais

Prioridade: **M** (obrigatório na primeira versão transacional), **S** (importante), **P** (posterior).

### RF-01 · Catálogo público (M)

**Atual:** atendido de forma estática. **Futuro:** itens e preços com vigência, mantidos pela administração.

| ID | Regra verificável |
|---|---|
| RF-01.1 | O catálogo deve exibir os 27 itens nos grupos Automações (8), Sites (7), Manutenção (3) e Adicionais (9), além dos 3 planos. |
| RF-01.2 | Cada preço deve ter tipo `FIXO`, `A_PARTIR` ou `SOB_ORCAMENTO`. `SOB_ORCAMENTO` nunca exibe valor. |
| RF-01.3 | Item em piloto ou inativo não pode ser contratado, nem por chamada direta à API. |
| RF-01.4 | Alteração de preço cria nova vigência. Propostas já enviadas mantêm o valor original. |
| RF-01.5 | Sem a API, o catálogo estático deve continuar legível. |

### RF-02 · Solicitação de diagnóstico (M)

**Atual:** parcial. O visitante escolhe uma opção e vê a mensagem; o canal está desativado. **Futuro:** formulário próprio e/ou WhatsApp.

| ID | Regra verificável |
|---|---|
| RF-02.1 | O formulário deve coletar somente nome, um meio de contato, empresa (opcional), interesse e mensagem de até 1.000 caracteres. |
| RF-02.2 | O aviso de privacidade deve estar visível antes do envio, e a versão exibida deve ser registrada. |
| RF-02.3 | A resposta de sucesso só aparece após a gravação e informa um protocolo não sequencial. |
| RF-02.4 | Reenvio com a mesma chave de idempotência retorna o mesmo protocolo e não duplica o registro. |
| RF-02.5 | Antes de ativar o formulário, o texto "Este site não guarda seus dados de contato" deve ser corrigido, pois deixará de ser verdadeiro. |

### RF-03 · Conta, autenticação e autorização (M)

**Atual:** inexistente.

| ID | Regra verificável |
|---|---|
| RF-03.1 | A conta só é ativada após a confirmação do meio de contato, por código ou link de uso único válido por até 15 minutos. |
| RF-03.2 | Usuários internos e clientes administradores devem usar MFA. Sem MFA, o acesso é negado. |
| RF-03.3 | Todo recurso privado deve verificar papel **e** vínculo com a organização, no servidor. |
| RF-03.4 | Recuperação de acesso deve ter resposta idêntica para conta existente e inexistente. |
| RF-03.5 | Troca de senha, remoção de vínculo ou mudança de papel encerra as sessões afetadas em até 1 minuto. |

### RF-04 · Proposta e contratação (M)

**Atual:** inexistente; o site informa que os serviços são contratados após definição de escopo.

| ID | Regra verificável |
|---|---|
| RF-04.1 | A proposta deve registrar escopo incluído, exclusões, itens, valores, custos de terceiros, validade e versão. |
| RF-04.2 | Somente proposta `ENVIADA` e dentro da validade pode ser aceita, e apenas uma vez. |
| RF-04.3 | O aceite registra usuário, data em UTC, versão e hash SHA-256 do documento aceito. |
| RF-04.4 | O pedido copia os valores da versão aceita. Valor enviado pelo navegador é rejeitado. |
| RF-04.5 | A implantação é dividida em entrada de 50%, arredondada em centavos, e saldo igual a `total − entrada`. |

Estados do pedido: `AGUARDANDO_ENTRADA → EM_EXECUCAO → ENTREGUE → CONCLUIDO`. `CANCELADO` é permitido a partir dos dois primeiros. Outra transição retorna `409`.

### RF-05 · Pagamento por provedor (M)

**Atual:** inexistente. Provedor **não escolhido**.

| ID | Regra verificável |
|---|---|
| RF-05.1 | O pagamento ocorre em página hospedada pelo provedor. Número, validade e código do cartão não passam pela AUTOMAX. |
| RF-05.2 | A cobrança só muda para `PAGA` por notificação autêntica do provedor, nunca pelo retorno do navegador. |
| RF-05.3 | Valor, moeda e referência da notificação devem coincidir com a cobrança. Divergência vai para `EM_ANALISE`. |
| RF-05.4 | A mesma notificação recebida várias vezes produz um único efeito. |
| RF-05.5 | Estorno exige um solicitante e um aprovador diferentes. |
| RF-05.6 | A conciliação diária deve listar toda diferença entre cobranças e provedor. |

### RF-06 · Entrega, licença e instalação (S)

**Atual:** inexistente. A Central de Vendas — Start é apenas piloto.

| ID | Regra verificável |
|---|---|
| RF-06.1 | Serviço consultivo só passa a `ENTREGUE` com evidência anexada, e a `CONCLUIDO` com aceite do cliente e saldo pago. |
| RF-06.2 | Produto pronto só é liberado após a entrada paga e com licença vinculada à organização. |
| RF-06.3 | Todo pacote deve ter versão, hash SHA-256 e assinatura digital verificável antes da instalação. |
| RF-06.4 | Licença pode ser revogada. Sem contato com o servidor, o produto funciona por até 7 dias (proposto). |
| RF-06.5 | Credencial de conector é gravável e substituível, mas nunca exibida de volta. |
| RF-06.6 | Ação sensível sugerida por IA só é executada após aprovação humana registrada, como o site promete. |

### RF-07 · Suporte, administração e direitos do titular (M)

**Atual:** inexistente.

| ID | Regra verificável |
|---|---|
| RF-07.1 | O chamado deve ter protocolo, categoria, severidade, responsável, prazo e histórico. |
| RF-07.2 | O cliente vê somente chamados da própria organização. Notas internas nunca chegam ao cliente. |
| RF-07.3 | Suporte não recebe senha nem código de MFA e não troca meio de contato sem verificação reforçada. |
| RF-07.4 | Pedido do titular de dados (acesso, correção, eliminação) é uma categoria própria, com prazo e resposta registrados. |
| RF-07.5 | Ações administrativas devem gerar evento de auditoria na mesma transação. |
| RF-07.6 | Anexos: até 10 MB, tipos em lista permitida, verificação antes da liberação e download fora da origem do site. |

### Correspondência entre LP-RF e RF

"Baseline" é o commit `4cf714a`. O frontend posterior (PR 2) **não foi avaliado aqui**: o que ele mudar exige evidência própria no PR dele.

| ID | Requisito da landing page | RF SaaS ligado | CID | Critério positivo | Critério negativo | Baseline `4cf714a` | Gate |
|---|---|---|---|---|---|---|---|
| LP-RF01 | Hero com proposta, dois CTAs e demonstração real ou simulação | RF-01, RF-02 | I, D | Proposta, dois CTAs e demonstração identificada estão visíveis | Simulação sem rótulo ou CTA sem destino reprova | **Atendido**: dois CTAs e "Simulação" rotulada | PR 2 (regressão), G1 |
| LP-RF02 | Quatro cards: "Automações e agentes de IA", "Sistemas personalizados", "Sites e experiências digitais", "Integrações e suporte técnico" | RF-01 | I | Existem exatamente os quatro títulos | Card a mais, a menos ou com outro título reprova | **Não atendido**: há quatro cards, com outros títulos | PR 2 |
| LP-RF03 | Start pré-configurado só quando pronto; Business e Pro consultivos; projeto do zero separado; Central de Vendas piloto com integrações modulares | RF-01, RF-04, RF-06 | I, C | Cada modalidade está identificada e o piloto informa que não está disponível | Piloto comprável ou conector anunciado sem aprovação individual reprova | **Parcial**: modalidades e piloto presentes; as três plataformas não são citadas | PR 2; G3 por módulo |
| LP-RF04 | Seis passos: diagnóstico, requisitos, proposta, desenvolvimento e testes, entrega, suporte | RF-02, RF-04, RF-06, RF-07 | I | Os seis passos aparecem nessa ordem | Passo ausente, unido ou fora de ordem reprova | **Não atendido**: há quatro passos | PR 2 |
| LP-RF05 | Qualidade e provas autorizadas, sem métricas inventadas | RF-06 | I, C | Toda prova tem fonte e autorização registradas | Número, depoimento ou logotipo sem comprovação reprova | **Parcial**: não há métrica nem depoimento; falta o registro de autorização | PR 2, G1 |
| LP-RF06 | Planos e mensalidades com escopo e custos de terceiros; compra só após licenciamento e pagamento | RF-04, RF-05, RF-06 | I, D | Plano, escopo, mensalidade e custos à parte estão visíveis | Botão de compra antes da liberação de licença e pagamento reprova | **Atendido** como informação; não há compra | PR 2 (regressão); compra em G5 |
| LP-RF07 | Contato com jornadas "solução pronta" e "sob medida"; canais oficiais pendentes; diagnóstico mínimo | RF-02, RF-04 | C, I | As duas jornadas geram um resumo só em memória e a pendência fica clara | Coleta de dado pessoal, gravação do diagnóstico ou falsa confirmação de envio reprova | **Parcial**: pendência e opção sem dado pessoal presentes; faltam as duas jornadas identificadas | PR 2; canal em G1 |

**LP-RF07 e RF-02 não se confundem:** no site estático, o diagnóstico não coleta nome nem contato. O formulário do RF-02, que coleta, só recebe dados reais após o G4.

#### Critérios adicionais do PR 2 (plano Google)

- Os 27 itens e os preços centralizados permanecem inalterados.
- Nenhum dado do diagnóstico vai para `localStorage`, `sessionStorage`, cookies ou URL do site.
- Conteúdo e catálogo são legíveis sem JavaScript, com 320 px de largura e com zoom de 400%, sem rolagem horizontal.
- Existe uma `404.html` acessível, com `noindex` e retorno ao início. **Não existe no baseline.**
- O `noindex` permanece até o G1.

#### Estágios e gates

| Estágio (plano Google) | Conteúdo | Gates |
|---|---|---|
| 0 | Site estático, sem compra e sem dado pessoal gravado | G0, PR 2, G1 |
| 1 | API de solicitações e SQL Server privado | G2, G3, G4 |
| 2 | Contas, papéis, licenças e pagamentos | G2 a G5 |
| 3 | Pentest recorrente, mitigação e recuperação testada | G6 |

O plano Google situa MFA, criptografia em repouso e firewall no estágio 2. Aqui eles são exigidos já no **G4**, antes de qualquer dado real, inclusive no estágio 1. O primeiro pentest também antecede o G4.

## 5. Requisitos não funcionais

Todos os números são **propostos**. "Camada" segue a [arquitetura](arquitetura.md): C1 apresentação, C2 aplicação, C3 dados, C4 infraestrutura e operação.

### 5.1 Confidencialidade

| ID | Requisito | Critério de medida | Camada |
|---|---|---|---|
| RNF-C-01 | Criptografia em trânsito | TLS 1.2 ou superior em toda conexão; JDBC com `encrypt=true` e `trustServerCertificate=false`; HTTP nunca transporta sessão | C1–C4 |
| RNF-C-02 | Segredos fora do código | Zero segredo em repositório, bundle, imagem ou log; rotação em até 1 hora após exposição | C1–C4 |
| RNF-C-03 | Autenticação resistente a abuso | Argon2id; mínimo de 12 caracteres; recusa de senha vazada; 5 falhas em 15 min por conta + origem ativam espera progressiva, sem bloqueio permanente | C2 |
| RNF-C-04 | Autorização negada por padrão | 100% das rotas privadas com teste de papel e de outra organização; objeto alheio responde `404` | C2, C3 |
| RNF-C-05 | Criptografia em repouso | Banco, volumes, anexos e backups cifrados; credenciais de conectores cifradas também na aplicação, com chave fora do banco | C3, C4 |
| RNF-C-06 | Minimização e retenção | Zero senha, token, cartão ou mensagem integral em log; descarte automático conforme a tabela de retenção | C2, C3 |
| RNF-C-07 | Rede privada | SQL Server sem endereço público; entrada pública somente na porta 443; administração por canal privado com MFA | C4 |
| RNF-C-08 | Isolamento de cartão | Nenhum campo, tabela, log ou rota aceita dados de cartão | C1–C3 |

### 5.2 Integridade

| ID | Requisito | Critério de medida | Camada |
|---|---|---|---|
| RNF-I-01 | Entrada validada | Esquema com limites em 100% das rotas; campo desconhecido retorna `400`; SQL sempre parametrizado; texto de usuário exibido com escape | C1, C2 |
| RNF-I-02 | Valores confiáveis | Totais calculados no servidor; `decimal(19,2)`; restrições `CHECK` e `FOREIGN KEY` ativas | C2, C3 |
| RNF-I-03 | Notificações autênticas e idempotentes | Assinatura conferida sobre o corpo bruto; tolerância de 5 min quando houver carimbo de tempo; unicidade por provedor + evento | C2, C3 |
| RNF-I-04 | Concorrência controlada | Atualização com versão antiga retorna `409`; zero atualização perdida | C2, C3 |
| RNF-I-05 | Auditoria protegida | Conta da aplicação só insere; cópia externa em até 5 min; adulteração detectável | C2–C4 |
| RNF-I-06 | Cadeia de suprimentos | Instalação pelo lockfile; actions fixadas por SHA; SBOM; artefato assinado; nenhuma vulnerabilidade crítica ou alta sem exceção formal | C4 |
| RNF-I-07 | Navegador endurecido | CSP sem script inline; sem inserção de HTML dinâmico; proteção contra enquadramento nas telas autenticadas | C1 |

### 5.3 Disponibilidade

| ID | Requisito | Critério de medida | Camada |
|---|---|---|---|
| RNF-D-01 | Disponibilidade da API | 99,5% por mês, medida externamente a cada minuto | C2–C4 |
| RNF-D-02 | Recuperação | RPO de 15 min e RTO de 4 h; restauração testada todo mês | C3, C4 |
| RNF-D-03 | Contenção de abuso | Limites por origem e conta; corpo JSON até 256 KB; excesso retorna `429` ou `413`; toda chamada externa com tempo limite | C2, C4 |
| RNF-D-04 | Degradação controlada | Falha de terceiro não derruba o catálogo nem perde pedido; envio por fila persistente com repetição | C1, C2 |
| RNF-D-05 | Detecção | Alerta crítico entregue em até 5 min; eventos de aplicação, rede e host correlacionados; relógios em UTC | C2–C4 |
| RNF-D-06 | Reversão | Versão anterior restaurada em até 15 min; migração compatível com a versão anterior | C2–C4 |

### 5.4 Qualidade e verificação

| ID | Requisito | Critério de medida | Camada |
|---|---|---|---|
| RNF-Q-01 | Acessibilidade | WCAG 2.2 AA nos fluxos RF-01 a RF-07; zero falha crítica automatizada, mais verificação manual por teclado e leitor de tela | C1 |
| RNF-Q-02 | Desempenho | p95 de até 500 ms em leitura e 1 s em escrita, sem contar terceiros, com 50 usuários simultâneos | C2, C3 |
| RNF-Q-03 | Manutenibilidade | Cobertura de 80% de linhas no domínio e 100% das transições de estado; API descrita em OpenAPI | C2 |
| RNF-Q-04 | Ambientes isolados | Credenciais, bancos e redes separados; fora de produção, somente dados sintéticos | C2–C4 |
| RNF-Q-05 | Teste de segurança | Pentest com autorização escrita antes do G4 e, depois, anual ou após mudança relevante; zero achado crítico ou alto aberto | C1–C4 |

## 6. Dados pessoais e retenção

Prazos **propostos**, sujeitos a validação jurídica e do encarregado (LGPD).

| Dado | Finalidade | Retenção proposta |
|---|---|---|
| Solicitação sem contratação | Responder ao interessado | 12 meses após o último contato |
| Conta e vínculos | Executar o contrato | Vigência do contrato e prazo legal aplicável |
| Proposta, pedido e cobrança | Contrato e obrigações legais | A definir pelo jurídico e contábil |
| Chamados e anexos | Suporte | 24 meses; anexos por 6 meses |
| Logs técnicos | Segurança e diagnóstico | 90 dias |
| Auditoria | Comprovação de ações | 5 anos |
| Backups | Recuperação | 35 dias |

Dado eliminado pode permanecer no backup até a expiração. Após uma restauração, as eliminações registradas devem ser reaplicadas.

## 7. Gates

Um gate só passa quando **todos** os itens têm evidência anexada. Exceções exigem justificativa, prazo, responsável e aprovação de Produto e AppSec. Item crítico não admite exceção.

### G0 · Aprovação dos requisitos

- [ ] Correspondência entre LP-RF01 a LP-RF07 e RF-01 a RF-07 aprovada por Produto.
- [ ] Pessoas designadas para cada papel responsável da [arquitetura](arquitetura.md#4-ativos-dados-e-responsáveis).
- [ ] Números propostos (SLO, RPO, RTO, retenção, limites) aprovados ou substituídos.
- [ ] Decisões em aberto da arquitetura com responsável e data.

### G1 · Abertura comercial do site estático

- [ ] Titularidade do WhatsApp confirmada e mensagem de teste recebida por uma pessoa da AUTOMAX.
- [ ] E-mail institucional ativo ou removido do texto.
- [ ] Aviso de privacidade publicado e revisado.
- [ ] Preços e condições conferidos por Produto.
- [ ] `publicar.yml` usando `npm run build` no lugar de `build:preview`.
- [ ] Branch `main` protegida com revisão obrigatória; actions fixadas por SHA; CSP aplicada.
- [ ] Busca de segredos no conteúdo do repositório ativa na CI.
- [ ] CI aprovada, incluindo um novo teste que fixe os 27 itens e os 3 planos.
- [ ] Acessibilidade do site verificada em navegador, por teclado e leitor de tela.
- [ ] Remoção do `noindex` autorizada expressamente no PR.

### G2 · Integração de código do backend

- [ ] CI com testes unitários, de integração e de autorização, todos aprovados.
- [ ] Análise estática, busca de segredos e análise de dependências sem achado crítico ou alto.
- [ ] Migração testada em banco vazio e na versão anterior.
- [ ] Modelo de ameaças e rastreabilidade atualizados no mesmo PR.

### G3 · Homologação

- [ ] Fluxos RF-01 a RF-07 validados de ponta a ponta com dados sintéticos.
- [ ] Teste dinâmico de segurança, carga e acessibilidade sem impedimento aberto.
- [ ] Restauração e reversão executadas dentro de RTO e RNF-D-06.
- [ ] Falha simulada de cada terceiro sem perda de pedido.

### G4 · Produção com dados reais

- [ ] Pentest concluído, correções retestadas e zero achado crítico ou alto aberto.
- [ ] SQL Server inacessível pela internet, comprovado por verificação externa autorizada.
- [ ] MFA ativo para todo acesso interno; contas padrão removidas.
- [ ] Backup em conta separada, restaurado com sucesso; alertas testados.
- [ ] Bases legais, retenção, contratos com operadores e plano de incidente aprovados.

### G5 · Pagamentos reais (depende do G4)

- [ ] Assinatura inválida, repetição, ordem trocada e valor divergente testados no ambiente de testes do provedor.
- [ ] Conciliação e estorno com dupla aprovação demonstrados.
- [ ] Escopo PCI DSS confirmado com o provedor.
- [ ] Contrato, cancelamento e direito de arrependimento revisados pelo jurídico.

### G6 · Operação contínua

- [ ] Todo mês: restauração de backup, revisão de vulnerabilidades e de SLO.
- [ ] Todo trimestre: revisão de acessos e exercício de incidente.
- [ ] Todo ano ou após mudança relevante: pentest e revisão do modelo de ameaças.

G6 vencido há mais de 30 dias suspende novas funcionalidades até a regularização.
