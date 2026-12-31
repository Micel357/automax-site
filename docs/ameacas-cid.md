# Ameaças, riscos e CID

Análise do commit `4cf714a` e do projeto futuro descrito em [arquitetura](arquitetura.md). É uma análise de projeto: **nenhum pentest, varredura ou teste de ataque foi realizado.** Os testes citados são os que devem ser feitos.

## 1. Método

- **STRIDE**: **S** falsificação de identidade, **T** adulteração, **R** repúdio, **I** exposição de informação, **D** negação de serviço, **E** elevação de privilégio.
- **P** (probabilidade) e **I** (impacto) vão de 1 a 5. **Risco = P × I**: baixo (1–5), médio (6–11), alto (12–15), crítico (16–25).
- As notas são julgamento inicial, sem histórico de incidentes, e devem ser revistas no G0.
- Nas tabelas, **Risco** é o valor antes das mitigações propostas. **Residual** é a estimativa depois delas e só vale com os testes aprovados.
- Risco residual alto ou crítico bloqueia o gate. Residual médio exige aceite registrado do proprietário.

Testes: `P` é o caso positivo e `N` o negativo do requisito, definidos em [rastreabilidade](rastreabilidade.md). Exemplo: `RNF-C-04-N`.

Proprietários (funções a designar no G0): **PRD** Produto, **FE** Frontend, **BE** Backend, **DBA**, **SEC** AppSec, **OPS** Operações, **FIN** Financeiro, **SUP** Suporte, **ENC** Encarregado de dados.

## 2. CID nas quatro camadas

| Camada | Confidencialidade | Integridade | Disponibilidade |
|---|---|---|---|
| **C1 Apresentação** | Nenhum segredo no bundle; sessão inacessível ao JavaScript | CSP; exibição com escape; navegador não decide valores | Catálogo legível sem API e sem JavaScript |
| **C2 Aplicação** | Autenticação, MFA e autorização por organização | Validação, idempotência, estados e assinaturas | Limites, tempos de espera e fila persistente |
| **C3 Dados** | Contas mínimas; criptografia em repouso e em trânsito | Restrições, transações, versão e auditoria protegida | Backup, restauração e capacidade |
| **C4 Infraestrutura e operação** | Rede privada, firewall e cofre de segredos | Artefato assinado, revisão e dependências verificadas | Monitoramento, atualização, reversão e resposta |

## 3. Ciclo de segurança

| Etapa | O que fazer | Evidência | Hoje |
|---|---|---|---|
| **Entender** | Inventário, classificação, fluxos, ameaças e responsáveis | Estes documentos aprovados | Em revisão |
| **Proteger** | Políticas, criptografia, assinatura, rede privada, firewall, configuração segura e correções | Configuração revisada e testes RNF | Parcial no site; pendente no backend |
| **Controlar** | Papéis, MFA, menor privilégio, dupla aprovação, revisão de acessos e de mudanças | Matriz de acesso e revisão trimestral | Pendente |
| **Detectar** | Logs, IDS/IPS, WAF, alertas de login, pagamento, auditoria e backup | Alerta de teste entregue em até 5 min | Pendente |
| **Testar** | Testes positivos e negativos, análise estática e dinâmica, pentest, restauração e exercício de incidente | Relatórios e retestes | 18 testes do site definidos; demais pendentes |

O resultado de "testar" realimenta "entender": achado de pentest ou incidente gera ameaça nova, requisito ou teste.

**IDS/IPS:** iniciar em modo de detecção, medir falsos positivos por 14 dias e só então ativar bloqueio, regra a regra. WAF e IPS são barreiras adicionais e não substituem validação e autorização na API.

## 4. Fluxos atuais

### A1 · Visitante ↔ GitHub Pages

| ID | Tipo | Ameaça | P | I | Risco | Mitigação | Teste | Residual | Dono |
|---|---|---|---|---|---|---|---|---|---|
| AM-01 | S, T | Conta com acesso ao repositório é tomada e o site passa a exibir contato ou preço falso | 2 | 5 | 10 médio | MFA nas contas, `main` protegida, revisão, comparação do contato publicado com o oficial | RNF-I-06-N, RNF-D-05-P | 5 baixo | OPS |
| AM-02 | I, T | Outro projeto da mesma conta compartilha a origem e lê ou altera o `localStorage` | 2 | 1 | 2 baixo | Domínio próprio antes de qualquer login (D-04) | RNF-I-07-N | 1 baixo | FE |
| AM-03 | D | Pages, Actions ou registro npm fica fora do ar | 2 | 2 | 4 baixo | Artefato reproduzível e procedimento de publicação alternativa | RNF-D-04-P | 2 baixo | OPS |
| AM-04 | S | Site clonado usa a marca para golpe por WhatsApp | 3 | 4 | 12 alto | Domínio próprio, canais oficiais divulgados, monitoramento e pedido de remoção | Exercício trimestral (G6): localizar clone fictício e percorrer o pedido de remoção | 8 médio | PRD |
| AM-05 | E | Script injetado executa na página; não há CSP hoje | 2 | 3 | 6 médio | CSP, ausência de HTML dinâmico, revisão de dependências | RNF-I-07-N | 3 baixo | FE |

### A2 · Navegador → WhatsApp (inativo)

| ID | Tipo | Ameaça | P | I | Risco | Mitigação | Teste | Residual | Dono |
|---|---|---|---|---|---|---|---|---|---|
| AM-06 | S, T | Número válido no formato, mas errado ou de terceiro, é publicado | 2 | 4 | 8 médio | Mensagem real de teste, dupla conferência e G1 | RF-02-P | 4 baixo | PRD |
| AM-07 | I | Visitante envia dado sensível pela conversa | 3 | 3 | 9 médio | Orientação antes do envio, acesso restrito ao aparelho e à conta, descarte | RNF-C-06-N | 6 médio | ENC |
| AM-08 | R | Combinado feito por conversa é contestado | 3 | 3 | 9 médio | Contratação só por proposta versionada e aceita (RF-04) | RF-04-P | 3 baixo | PRD |
| AM-09 | D | Conta de WhatsApp é bloqueada ou perdida | 3 | 3 | 9 médio | Conta empresarial, segundo canal e recuperação documentada | RNF-D-04-P | 4 baixo | PRD |

### A3 · Desenvolvimento → GitHub → publicação

| ID | Tipo | Ameaça | P | I | Risco | Mitigação | Teste | Residual | Dono |
|---|---|---|---|---|---|---|---|---|---|
| AM-10 | E | Tag de uma action é alterada e executa código com permissão de publicação | 2 | 5 | 10 médio | Fixar por SHA; manter permissões mínimas por job | RNF-I-06-N | 5 baixo | OPS |
| AM-11 | I | Segredo é enviado ao repositório; a CI atual verifica regras, não conteúdo | 3 | 4 | 12 alto | Busca de segredos antes do push e na CI; revogação imediata | RNF-C-02-N | 4 baixo | SEC |
| AM-12 | T, R | Push direto em `main` publica sem revisão ou responsável claro | 3 | 3 | 9 médio | Proteção de branch, revisão obrigatória e aprovação do ambiente | RNF-I-06-N | 3 baixo | OPS |

### A4 · Registro npm → CI

| ID | Tipo | Ameaça | P | I | Risco | Mitigação | Teste | Residual | Dono |
|---|---|---|---|---|---|---|---|---|---|
| AM-13 | S, T, E | Pacote malicioso ou com nome parecido entra na build | 2 | 5 | 10 médio | Lockfile, revisão de mudanças, análise de dependências, scripts de instalação restritos | RNF-I-06-N | 5 baixo | FE |

## 5. Fluxos futuros

### F1 · Navegador ↔ API

| ID | Tipo | Ameaça | P | I | Risco | Mitigação | Teste | Residual | Dono |
|---|---|---|---|---|---|---|---|---|---|
| AM-14 | S | Outro site usa a sessão da vítima (CSRF ou CORS permissivo) | 3 | 4 | 12 alto | Token CSRF, `SameSite`, origem exata no CORS | RNF-I-07-N | 4 baixo | BE |
| AM-15 | T | Injeção de SQL ou script, inclusive em mensagem lida depois pela equipe | 4 | 5 | 20 crítico | SQL parametrizado, validação, escape na exibição e CSP | RNF-I-01-N | 5 baixo | BE |
| AM-16 | I | Erro ou resposta revela campos internos, pilha ou versões | 3 | 3 | 9 médio | Respostas por lista permitida e erro padronizado | RNF-C-06-N | 3 baixo | BE |
| AM-17 | D | Robôs inundam formulários, uploads ou buscas | 4 | 3 | 12 alto | Limites por origem e conta, tamanho máximo, WAF, desafio progressivo | RNF-D-03-N | 6 médio | OPS |
| AM-18 | T, E | Campo extra altera papel, preço ou organização | 3 | 5 | 15 alto | Objeto de entrada próprio; campo desconhecido rejeitado | RNF-I-01-N | 5 baixo | BE |

### F2 · Identidade e sessão

| ID | Tipo | Ameaça | P | I | Risco | Mitigação | Teste | Residual | Dono |
|---|---|---|---|---|---|---|---|---|---|
| AM-19 | S | Senhas vazadas são testadas em massa | 4 | 4 | 16 crítico | MFA, recusa de senha vazada, espera progressiva e alerta | RNF-C-03-N | 6 médio | SEC |
| AM-20 | S, I | Sessão é roubada ou fixada | 3 | 5 | 15 alto | Cookie protegido, novo identificador no login, expiração e revogação | RF-03-N | 5 baixo | BE |
| AM-21 | I | Login ou recuperação revela quem possui conta | 3 | 2 | 6 médio | Mensagem e tempo de resposta equivalentes | RF-03-N | 2 baixo | BE |
| AM-22 | E | Cliente obtém papel administrativo | 2 | 5 | 10 médio | Negação por padrão; papel lido no servidor; papéis internos fora do convite | RNF-C-04-N | 5 baixo | BE |
| AM-23 | D | Atacante bloqueia contas errando a senha de propósito | 3 | 3 | 9 médio | Espera por conta + origem, sem bloqueio permanente | RNF-C-03-N | 3 baixo | BE |

### F3 · API ↔ SQL Server

| ID | Tipo | Ameaça | P | I | Risco | Mitigação | Teste | Residual | Dono |
|---|---|---|---|---|---|---|---|---|---|
| AM-24 | I, E | Cliente troca o identificador e acessa dados de outra organização | 4 | 5 | 20 crítico | Filtro obrigatório por organização, teste por rota, avaliação de Row-Level Security | RNF-C-04-N | 5 baixo | BE |
| AM-25 | E | Conta da aplicação tem privilégio excessivo | 3 | 5 | 15 alto | Contas separadas, sem DDL e sem `db_owner` | RNF-I-05-N | 5 baixo | DBA |
| AM-26 | S, I | Banco público ou certificado não validado permite interceptação | 3 | 5 | 15 alto | Rede privada, firewall e certificado validado no JDBC | RNF-C-01-N, RNF-C-07-N | 5 baixo | DBA |
| AM-27 | T | Duas edições simultâneas perdem uma alteração | 3 | 3 | 9 médio | `rowversion`, transação e resposta `409` | RNF-I-04-N | 3 baixo | BE |
| AM-28 | D | Consulta lenta, bloqueio ou conexões esgotadas param a API | 3 | 4 | 12 alto | Índices, tempo limite, conjunto de conexões dimensionado e teste de carga | RNF-Q-02-N | 6 médio | DBA |
| AM-29 | D | Perda do único SQL Server | 2 | 5 | 10 médio | Backup de log, restauração mensal e procedimento cronometrado | RNF-D-02-P | 8 médio | DBA |
| AM-30 | R | Alteração manual no banco não tem autoria | 3 | 4 | 12 alto | Acesso nominal temporário, auditoria do servidor e cópia externa | RNF-I-05-N | 4 baixo | DBA |

### F4 · Pagamentos

| ID | Tipo | Ameaça | P | I | Risco | Mitigação | Teste | Residual | Dono |
|---|---|---|---|---|---|---|---|---|---|
| AM-31 | S | Notificação falsa marca cobrança como paga | 4 | 5 | 20 crítico | Assinatura sobre o corpo bruto e consulta ao provedor em divergência | RNF-I-03-N | 5 baixo | BE |
| AM-32 | T | Notificação repetida ou fora de ordem duplica efeito | 4 | 4 | 16 crítico | Evento único, transação e transições fechadas | RF-05-N | 4 baixo | BE |
| AM-33 | T | Valor ou moeda é alterado antes do pagamento | 3 | 5 | 15 alto | Valor vem da proposta aceita e é comparado na notificação | RNF-I-02-N | 5 baixo | BE |
| AM-34 | R | Cliente contesta a compra ou a entrega | 3 | 3 | 9 médio | Aceite com hash, evidência de entrega e conciliação | RF-04-P, RF-06-P | 6 médio | FIN |
| AM-35 | I | Dado de cartão chega a formulário, log ou chamado | 2 | 5 | 10 médio | Página do provedor, detecção e remoção imediata do dado | RNF-C-08-N | 5 baixo | SEC |
| AM-36 | D | Provedor fica fora do ar | 3 | 3 | 9 médio | Cobrança pendente, repetição segura e aviso claro | RNF-D-04-N | 4 baixo | BE |
| AM-37 | E | Pessoa interna estorna para benefício próprio | 2 | 4 | 8 médio | Solicitante diferente do aprovador, limite e alerta | RF-05-N | 4 baixo | FIN |

### F5 · Mensagens, conectores e IA

| ID | Tipo | Ameaça | P | I | Risco | Mitigação | Teste | Residual | Dono |
|---|---|---|---|---|---|---|---|---|---|
| AM-38 | I | Dados vão ao destinatário errado ou em excesso ao terceiro | 3 | 4 | 12 alto | Contato confirmado, conteúdo mínimo e contrato com operador | RNF-C-06-N | 4 baixo | ENC |
| AM-39 | S | Token vazado envia mensagens em nome da AUTOMAX | 2 | 4 | 8 médio | Cofre, escopo mínimo, rotação e alerta de volume | RNF-C-02-N | 4 baixo | OPS |
| AM-40 | D | Terceiro lento ou indisponível prende a aplicação | 3 | 3 | 9 médio | Fila, tempo limite, repetição espaçada e interrupção temporária | RNF-D-04-N | 3 baixo | BE |
| AM-41 | E, I | Endereço informado no conector alcança a rede interna (SSRF) | 3 | 5 | 15 alto | Destinos permitidos, bloqueio de faixas internas também após redirecionamento e filtro de saída | RNF-C-07-N | 5 baixo | SEC |
| AM-42 | T, E | Texto de cliente ou documento manipula o agente de IA | 4 | 4 | 16 crítico | Conteúdo externo tratado como dado, ferramentas restritas e aprovação humana | RF-06-N | 8 médio | SEC |

### F6 · Entrega, licença e instalação

| ID | Tipo | Ameaça | P | I | Risco | Mitigação | Teste | Residual | Dono |
|---|---|---|---|---|---|---|---|---|---|
| AM-43 | T | Pacote adulterado é instalado no cliente | 2 | 5 | 10 médio | Assinatura digital, hash e download autenticado | RF-06-N | 5 baixo | BE |
| AM-44 | S | Licença é copiada para outra organização | 3 | 3 | 9 médio | Vínculo, validação periódica e revogação | RF-06-N | 6 médio | PRD |
| AM-45 | I | Credencial do sistema do cliente é exposta | 3 | 5 | 15 alto | Cifra na aplicação, sem releitura, escopo mínimo e rotação | RNF-C-05-N | 5 baixo | SEC |
| AM-46 | D | Falha do servidor de licença para a loja do cliente | 2 | 4 | 8 médio | Tolerância de 7 dias sem conexão e alerta | RF-06-P | 2 baixo | BE |
| AM-47 | R | Cliente nega ter recebido ou aprovado a entrega | 3 | 3 | 9 médio | Evidência, aceite registrado e auditoria | RF-06-P | 3 baixo | PRD |
| AM-48 | E | Instalador exige mais privilégio que o necessário | 2 | 4 | 8 médio | Execução sem administrador e permissões documentadas | RF-06-P | 4 baixo | BE |

### F7 · Suporte e administração

| ID | Tipo | Ameaça | P | I | Risco | Mitigação | Teste | Residual | Dono |
|---|---|---|---|---|---|---|---|---|---|
| AM-49 | S | Golpista convence o suporte a trocar o contato da conta | 4 | 4 | 16 crítico | Verificação reforçada, aviso ao contato antigo e espera de 24 h | RF-07-N | 6 médio | SUP |
| AM-50 | E, I | Pessoa interna consulta dados sem necessidade | 3 | 4 | 12 alto | Acesso por chamado, papel mínimo, auditoria e revisão trimestral | RNF-C-04-N | 6 médio | SEC |
| AM-51 | T | Anexo malicioso atinge a equipe ou outro cliente | 3 | 4 | 12 alto | Lista de tipos, verificação, quarentena e origem separada | RF-07-N | 4 baixo | SEC |
| AM-52 | R | Administrador nega ter feito uma ação | 2 | 4 | 8 médio | Conta nominal, MFA e auditoria na mesma transação | RNF-I-05-P | 4 baixo | SEC |
| AM-53 | I | Chamado ou nota interna aparece para outra organização | 3 | 4 | 12 alto | Filtro por organização e respostas distintas por papel | RF-07-N | 4 baixo | BE |

### F8 · Host e implantação

| ID | Tipo | Ameaça | P | I | Risco | Mitigação | Teste | Residual | Dono |
|---|---|---|---|---|---|---|---|---|---|
| AM-54 | S, E | Host é invadido por falha sem correção ou administração exposta | 3 | 5 | 15 alto | Rede privada, MFA, serviço sem root, correção crítica em até 72 h e IDS/IPS | RNF-C-07-N | 5 baixo | OPS |
| AM-55 | S, T | Artefato não autorizado é implantado | 2 | 5 | 10 médio | Credencial temporária da CI, assinatura verificada e aprovação | RNF-I-06-N | 5 baixo | OPS |
| AM-56 | D | Versão ou migração defeituosa interrompe o serviço | 3 | 4 | 12 alto | Homologação, migração compatível e reversão testada | RNF-D-06-P | 4 baixo | OPS |
| AM-57 | I | Segredo fica em imagem, variável exposta ou despejo de memória | 3 | 5 | 15 alto | Cofre em execução, varredura do artefato e diagnóstico restrito | RNF-C-02-N | 5 baixo | OPS |

### F9 · Backup, logs e alertas

| ID | Tipo | Ameaça | P | I | Risco | Mitigação | Teste | Residual | Dono |
|---|---|---|---|---|---|---|---|---|---|
| AM-58 | I | Backup é copiado por terceiro | 2 | 5 | 10 médio | Criptografia, chave separada e acesso mínimo | RNF-C-05-N | 5 baixo | DBA |
| AM-59 | D | Ransomware apaga o banco e os backups | 2 | 5 | 10 médio | Conta separada, cópia imutável e restauração mensal | RNF-D-02-N | 5 baixo | OPS |
| AM-60 | T, R | Invasor altera ou apaga os registros | 2 | 4 | 8 médio | Cópia externa em até 5 min, somente inserção e alerta de lacuna | RNF-I-05-N | 4 baixo | SEC |
| AM-61 | I | Logs acumulam dados pessoais ou tokens | 4 | 3 | 12 alto | Lista permitida de campos, mascaramento e descarte em 90 dias | RNF-C-06-N | 3 baixo | BE |

## 6. Cobertura STRIDE

"—" indica ameaça não aplicável ou sem relevância própria, com o motivo abaixo.

| Fluxo | S | T | R | I | D | E |
|---|---|---|---|---|---|---|
| A1 Site | 01, 04 | 01, 02 | — ¹ | 02 | 03 | 05 |
| A2 WhatsApp | 06 | 06 | 08 | 07 | 09 | — ² |
| A3 Publicação | 01 | 12 | 12 | 11 | 03 | 10 |
| A4 npm | 13 | 13 | — ³ | 11 | 03 | 13 |
| F1 API | 14 | 15, 18 | 52 ⁴ | 16 | 17 | 18 |
| F2 Identidade | 19, 20 | 18 | 52 ⁴ | 20, 21 | 23 | 22 |
| F3 Banco | 26 | 27 | 30 | 24, 26 | 28, 29 | 24, 25 |
| F4 Pagamentos | 31 | 32, 33 | 34 | 35 | 36 | 37 |
| F5 Terceiros e IA | 39 | 42 | 52 ⁴ | 38, 41 | 40 | 41, 42 |
| F6 Entrega | 44 | 43 | 47 | 45 | 46 | 48 |
| F7 Suporte | 49 | 51 | 52 | 50, 53 | 17 | 50 |
| F8 Host | 54, 55 | 55 | 12 | 57 | 56 | 54 |
| F9 Backup e logs | — ⁵ | 60 | 60 | 58, 61 | 59 | — ⁵ |

1. Não há transação no site a ser negada; a autoria das mudanças é tratada em A3.
2. O link não concede privilégio na AUTOMAX.
3. O lockfile registra a versão, e a autoria da mudança é tratada em A3.
4. Coberto pelo mesmo controle de auditoria: conta nominal, evento na mesma transação e cópia externa.
5. O acesso indevido às contas de gestão é tratado em AM-54 e AM-59.

## 7. Temas prioritários

| Tema | Principal cuidado | Quem decide | Bloqueia |
|---|---|---|---|
| **Host** | Nenhuma administração ou banco na internet; correções com prazo; host substituível a partir de configuração versionada | Operações | G4 |
| **Terceiros** | Contrato, dados enviados, localização, aviso de incidente, plano de saída e token com escopo mínimo | Produto / Encarregado | G4 |
| **Pagamentos** | Navegador nunca confirma pagamento; assinatura, unicidade e conciliação são inseparáveis | Financeiro | G5 |
| **Dados** | Isolamento por organização em toda rota; coleta mínima; restauração comprovada | DBA / Encarregado | G4 |
| **Suporte** | É o caminho mais fácil para tomar uma conta; verificação não pode depender da boa vontade do atendente | Suporte | G4 |

Riscos críticos antes das mitigações: **AM-15, AM-19, AM-24, AM-31, AM-32, AM-42 e AM-49**. Seus testes negativos não admitem exceção de gate.

## 8. Detecção mínima

| Sinal | Condição inicial proposta | Resposta |
|---|---|---|
| Falhas de login | 50 em 5 min no sistema, ou 5 em 15 min por conta + origem | Limitar, investigar e avisar |
| Acesso a outra organização | 5 negações em 10 min pela mesma conta | Encerrar sessão e investigar |
| Notificação de pagamento inválida | 3 em 10 min | Verificar segredo e origem |
| Cobrança paga sem evento correspondente | Qualquer ocorrência | Congelar entrega e conciliar |
| Lacuna na auditoria | Qualquer ocorrência | Tratar como incidente |
| Backup de log atrasado | Mais de 15 min | Acionar DBA: o RPO está em risco |
| Saída para destino não aprovado | Qualquer ocorrência | Bloquear e investigar |
| Mudança do contato publicado | Qualquer diferença do oficial | Reverter o site |

## 9. Regras para pentest

1. Autorização escrita com alvo, período, técnicas permitidas, contato de emergência e critério de parada.
2. Execução em homologação equivalente à produção, com contas e dados sintéticos.
3. GitHub, provedor de pagamento, WhatsApp e demais terceiros ficam fora do alvo sem autorização deles.
4. Sem negação de serviço ou engenharia social, salvo autorização específica.
5. Relatório com evidência, gravidade, correção e reteste, guardado com acesso restrito.
6. Achado crítico ou alto bloqueia o G4; os médios têm responsável e prazo.
