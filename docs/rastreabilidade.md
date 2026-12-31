# Rastreabilidade e critérios de aceite

Liga cada requisito de [requisitos](requisitos.md) à camada, ao pilar CID, ao controle, aos testes, à evidência e ao gate.

## 1. Convenções

- **Teste positivo** = `ID-P`; **teste negativo** = `ID-N`. Exemplo: `RNF-C-04-N`.
- **Camadas**: C1 apresentação, C2 aplicação, C3 dados, C4 infraestrutura e operação.
- **CID**: C confidencialidade, I integridade, D disponibilidade.

| Evidência | Significado |
|---|---|
| **Atual** | Há código ou teste no commit `4cf714a` que cobre o ponto indicado |
| **Parcial** | Há cobertura só do site estático ou de parte da regra |
| **Pendente** | Não existe implementação nem evidência |

> Os 18 testes de `tests/site.test.mjs` foram **lidos, não executados**, nesta entrega. "Atual" indica que o teste existe, não que passou. O resultado válido é o da execução da CI no PR.

## 2. Requisitos funcionais

| ID | Camada | CID | Controle | Teste positivo (P) | Teste negativo (N) | Evidência | Gate |
|---|---|---|---|---|---|---|---|
| RF-01 | C1–C3 | I, D | Catálogo com tipo e vigência de preço | 27 itens em 4 grupos e 3 planos são exibidos com o preço configurado | Contratar item em piloto pela API é recusado; `SOB_ORCAMENTO` com valor é rejeitado | **Parcial**: os testes "catálogo distingue piloto…" e "preço só aparece quando configurado" cobrem grupos e preços; contagem de 27, vigência e API pendentes | G1 (site), G3 |
| RF-02 | C1–C3 | C, I, D | Coleta mínima, aviso, protocolo e idempotência | Envio válido grava uma vez e mostra protocolo; no WhatsApp, a mensagem chega ao número oficial | Sem número, nenhum link externo é criado; reenvio não duplica; mensagem de 1.001 caracteres é recusada | **Parcial**: testes "links do WhatsApp…", "sem número…" e "prévia do contato…"; número real, formulário e aviso pendentes | G1 (canal), G3 |
| RF-03 | C2, C3 | C, I | Verificação de contato, MFA, sessão e papéis | Usuário com MFA entra e vê só a própria organização; remoção do vínculo encerra a sessão em até 1 min | Código usado ou vencido, sessão antiga e login interno sem MFA são recusados; recuperação responde igual para conta inexistente | Pendente | G3 |
| RF-04 | C2, C3 | I, C | Proposta versionada, hash e estados fechados | Aceite dentro da validade cria um pedido com os mesmos valores; total ímpar em centavos soma exatamente entrada + saldo | Segundo aceite, proposta vencida, valor vindo do navegador e transição proibida são recusados | Pendente | G3 |
| RF-05 | C2, C3 | I, C, D | Página do provedor, assinatura, unicidade e conciliação | Notificação autêntica muda a cobrança uma vez; conciliação lista a diferença inserida no teste | Retorno do navegador, repetição, ordem trocada e valor divergente não geram pagamento; solicitante não aprova o próprio estorno | Pendente | G5 |
| RF-06 | C2–C4 | I, C, D | Assinatura de pacote, licença e aprovação humana | Pacote assinado instala sem privilégio de administrador e funciona 7 dias sem conexão; aceite conclui o pedido | Pacote alterado, licença de outra organização e licença revogada são recusados; IA não executa ação sensível sem aprovação | Pendente | G3 |
| RF-07 | C1–C3 | C, I, D | Chamado por organização, verificação reforçada e auditoria | Chamado tem protocolo e prazo; pedido do titular é respondido e registrado | Cliente não vê nota interna nem chamado alheio; troca de contato sem verificação e anexo disfarçado são recusados | Pendente | G3, G4 |

### Requisitos da landing page (LP-RF)

A numeração é independente dos RF SaaS; veja a [correspondência](requisitos.md#correspondência-entre-lp-rf-e-rf). A evidência abaixo vale **somente para o baseline `4cf714a`**. O PR 2 (frontend posterior) deve anexar a própria evidência, com commit e execução da CI.

| ID | RF SaaS | Camada | CID | Controle | Teste positivo (P) | Teste negativo (N) | Evidência no baseline | Gate |
|---|---|---|---|---|---|---|---|---|
| LP-RF01 | RF-01, RF-02 | C1 | I, D | Texto e rótulo versionados | Há um `h1`, dois CTAs com destino e legenda "Simulação" | Remover o rótulo ou quebrar uma âncora faz o teste falhar | **Atual**: testes "hero traz a proposta…" e "página pronta não tem marcador…" | PR 2, G1 |
| LP-RF02 | RF-01 | C1 | I | Lista exata de títulos | Os quatro títulos exigidos aparecem uma vez cada, na seção de soluções | Título antigo, quinto card ou card ausente faz o teste falhar | **Pendente**: os títulos atuais são outros | PR 2 |
| LP-RF03 | RF-01, RF-04, RF-06 | C1, C2 | I, C | Estado de disponibilidade por produto e por conector | Start, Business, Pro, projeto do zero e piloto são distinguíveis; um conector aprovado funciona com os outros dois desligados | Piloto não exibe compra; conector sem aprovação não aparece como disponível nem é ativado | **Parcial**: teste "catálogo distingue piloto…"; não há conector para Amazon, Mercado Livre ou Shopee | PR 2; G3 por módulo |
| LP-RF04 | RF-02, RF-04, RF-06, RF-07 | C1 | I | Sequência fixa | A lista ordenada tem os seis passos na ordem definida | Trocar dois passos ou remover um faz o teste falhar | **Pendente**: há quatro passos e nenhum teste da sequência | PR 2 |
| LP-RF05 | RF-06 | C1, C4 | I, C | Revisão editorial e registro de autorização | Cada prova publicada tem fonte, autorização e data | Prova fictícia inserida na revisão é recusada; simulação não é apresentada como caso real | **Parcial**: conferido por leitura, sem teste nem registro | PR 2, G1 |
| LP-RF06 | RF-04, RF-05, RF-06 | C1, C2 | I, D | Preços centralizados e compra bloqueada por gate | Três planos com valores, escopo e aviso de custos de terceiros | "Comprar agora" e "Finalizar compra" não aparecem; preço escrito direto no HTML faz o teste falhar | **Atual**: testes "catálogo distingue piloto…", "preço só aparece…" e "fonte mantém sete CTAs…"; aviso de terceiros sem teste | PR 2; compra em G5 |
| LP-RF07 | RF-02, RF-04 | C1 | C, I | Diagnóstico em memória e pendência explícita | Cada jornada gera o resumo correspondente; sem canal oficial, o aviso aparece | Após o uso, armazenamento, cookies e URL do site não contêm o diagnóstico; não há requisição nem mensagem de "enviado" | **Parcial**: testes "sem número, botões levam ao contato…" e "script não usa HTML dinâmico…"; jornadas e verificação de rede pendentes | PR 2; canal em G1 |

## 3. Confidencialidade

| ID | Camada | CID | Controle | Teste positivo (P) | Teste negativo (N) | Evidência | Gate |
|---|---|---|---|---|---|---|---|
| RNF-C-01 | C1–C4 | C, I | TLS validado de ponta a ponta | API e banco conectam com TLS 1.2 ou superior e certificado confiável | TLS 1.1 e certificado inválido no JDBC falham | **Parcial**: `validar` exige `https://` no `siteUrl`; restante pendente | G4 |
| RNF-C-02 | C1–C4 | C | Cofre, busca de segredos e rotação | Rotação de teste termina em até 1 h sem indisponibilidade acima do SLO | Segredo sintético em PR, bundle ou imagem é detectado e bloqueia | **Parcial**: a CI confere as regras do `.gitignore`; busca no conteúdo pendente | G1, G2 |
| RNF-C-03 | C2 | C, D | Argon2id e espera progressiva | Senha forte + MFA autentica; após a espera, o titular entra | Senha vazada é recusada; a 6ª tentativa em 15 min é atrasada, sem bloquear outra origem | Pendente | G3 |
| RNF-C-04 | C2, C3 | C, I | Autorização por papel e organização | Cada papel executa as ações previstas na matriz | Para **toda** rota privada, sem login retorna `401`, papel errado `403` e objeto alheio `404` | Pendente | G2, G4 |
| RNF-C-05 | C3, C4 | C | Criptografia em repouso e chave separada | Backup cifrado é restaurado com a chave correta | Sem a chave, backup não abre; consulta direta não revela credencial de conector | Pendente | G4 |
| RNF-C-06 | C2, C3 | C | Campos permitidos em log e resposta; descarte | Rotina elimina registro sintético vencido e registra a execução | Dado sintético marcado não aparece em logs, erros ou mensagens a terceiros | **Parcial**: teste "script não usa HTML dinâmico e só guarda preferências…" limita o navegador; restante pendente | G3, G4 |
| RNF-C-07 | C4 | C, D | Firewall, rede privada e filtro de saída | API acessa o banco e os destinos aprovados | Varredura externa autorizada encontra só 443; conector não alcança endereço interno, nem por redirecionamento | Pendente | G4 |
| RNF-C-08 | C1–C3 | C | Página de pagamento do provedor | Pagamento de teste termina sem cartão na AUTOMAX | Número de cartão de teste enviado à API ou ao chamado é recusado e não aparece em log | Pendente; hoje não há campo de cartão no site | G5 |

## 4. Integridade

| ID | Camada | CID | Controle | Teste positivo (P) | Teste negativo (N) | Evidência | Gate |
|---|---|---|---|---|---|---|---|
| RNF-I-01 | C1, C2 | I, C | Validação, SQL parametrizado e escape | Nome com acento, apóstrofo e sinal `<` é gravado e exibido literalmente | Texto com SQL ou script não executa, inclusive no painel interno; campo `papel` extra retorna `400` | **Parcial**: site usa `textContent`, codificação de URL e proíbe `innerHTML`; API pendente | G2 |
| RNF-I-02 | C2, C3 | I | Cálculo no servidor e restrições | Totais conferem ao centavo com casos conhecidos | Valor negativo, moeda diferente e item órfão são recusados pelo banco | Pendente | G2 |
| RNF-I-03 | C2, C3 | I | Assinatura e evento único | Notificação autêntica é aceita com `2xx` | Corpo alterado, assinatura ausente e carimbo antigo são recusados; 20 cópias simultâneas geram um efeito | Pendente | G5 |
| RNF-I-04 | C2, C3 | I | `rowversion` e transação | Edição com versão atual é gravada | Segunda edição com versão antiga retorna `409` e nada muda | Pendente | G2 |
| RNF-I-05 | C2–C4 | I, C | Auditoria só de inserção e cópia externa | Ação administrativa e seu evento são gravados juntos e chegam à cópia em até 5 min | Conta da API não altera, apaga nem executa DDL; falha na auditoria desfaz a ação; lacuna gera alerta | Pendente | G4 |
| RNF-I-06 | C4 | I | Lockfile, SHA, SBOM, assinatura e revisão | Artefato rastreável ao commit e com assinatura válida é implantado | Lockfile divergente, artefato sem assinatura, push direto e dependência vulnerável são bloqueados | **Parcial**: `npm ci` e permissões restritas; actions por tag, SBOM, análise e proteção de branch pendentes ou não verificadas | G1, G2 |
| RNF-I-07 | C1 | I, C | CSP, CSRF e origem isolada | Site funciona completo com a CSP ativa | Script inline é bloqueado; escrita de outra origem é recusada; tela autenticada não abre em quadro | **Parcial**: teste proíbe HTML dinâmico; CSP e origem própria pendentes | G1 (CSP), G3 |

## 5. Disponibilidade

| ID | Camada | CID | Controle | Teste positivo (P) | Teste negativo (N) | Evidência | Gate |
|---|---|---|---|---|---|---|---|
| RNF-D-01 | C2–C4 | D | Monitoramento externo e SLO | Painel calcula 99,5% com dados conhecidos | Parada simulada é contabilizada e gera alerta | Pendente | G4, G6 |
| RNF-D-02 | C3, C4 | D, I | Backup e restauração | Restauração isolada termina em até 4 h, perde até 15 min e passa na verificação de integridade | Backup corrompido é detectado; conta da aplicação não apaga cópias | Pendente | G3, G4, G6 |
| RNF-D-03 | C2, C4 | D | Limites e tempo máximo | Uso normal com 50 usuários não é limitado | Excesso retorna `429`, corpo de 257 KB retorna `413`, e outro usuário continua atendido | Pendente | G3 |
| RNF-D-04 | C1, C2 | D, I | Catálogo independente e fila persistente | Após o retorno do terceiro, cada mensagem pendente produz um efeito | Com API ou terceiro fora do ar, o catálogo abre e nenhum pedido se perde | **Parcial**: site não depende de API; há testes do CTA e menu sem JavaScript. Fila pendente | G3 |
| RNF-D-05 | C2–C4 | D, C, I | Alertas, WAF e IDS/IPS | Cada sinal da lista de detecção gera alerta em até 5 min | Coletor desligado gera alerta de ausência; tráfego legítimo não é bloqueado | Pendente | G4 |
| RNF-D-06 | C2–C4 | D, I | Implantação reversível | Versão anterior volta em até 15 min e lê o banco migrado | Migração que falha no meio não deixa estado parcial nem libera a versão | Pendente | G3 |

## 6. Qualidade e verificação

| ID | Camada | CID | Controle | Teste positivo (P) | Teste negativo (N) | Evidência | Gate |
|---|---|---|---|---|---|---|---|
| RNF-Q-01 | C1 | D | WCAG 2.2 AA | Todo fluxo é concluído por teclado e leitor de tela | Contraste insuficiente, campo sem nome ou foco preso reprova | **Parcial**: testes estáticos de contraste, nomes, ids e movimento; navegador e leitor de tela pendentes | G1, G3 |
| RNF-Q-02 | C2, C3 | D | Carga e índices | 50 usuários por 15 min com p95 de até 500 ms em leitura e 1 s em escrita | Consulta lenta é interrompida e as conexões se recuperam | Pendente | G3 |
| RNF-Q-03 | C2 | I | Testes, estados e OpenAPI | 80% de linhas no domínio e 100% das transições cobertas | Resposta fora do contrato reprova a CI | Pendente; o site tem 18 testes, sem medição de cobertura | G2 |
| RNF-Q-04 | C2–C4 | C, I | Ambientes isolados | Homologação sobe do zero com dados sintéticos | Credencial de homologação não acessa produção | **Parcial**: testes usam dados fictícios; ambientes pendentes | G3, G4 |
| RNF-Q-05 | C1–C4 | C, I, D | Pentest autorizado e reteste | Relatório cobre as quatro camadas e as correções foram retestadas | Achado crítico ou alto aberto impede a liberação | Pendente | G4, G6 |

## 7. Metas operacionais propostas

| Meta | Valor | Como medir |
|---|---|---|
| SLO da API | 99,5% por mês | Verificações externas válidas ÷ total, a cada minuto |
| Tolerância mensal | 216 min em um mês de 30 dias | Manutenção anunciada também conta |
| Latência p95 | 500 ms leitura; 1 s escrita | Medida no servidor, sem terceiros |
| Sucesso de requisições | Pelo menos 99,5% sem erro `5xx` | Logs da borda |
| RPO | 15 min | Falha simulada − última transação recuperada |
| RTO | 4 h | Do acionamento ao fluxo crítico validado |
| Reversão de versão | 15 min | Do comando à verificação de saúde |
| Entrega de alerta crítico | 5 min | Evento gerado − alerta recebido |
| Notificação de pagamento | 99% processadas em 1 min | Recebimento − conclusão |

**Conflito conhecido:** uma recuperação completa pode levar 240 min e, sozinha, ultrapassa os 216 min mensais. Isso é aceitável como exceção em desastre, mas não como operação normal. Se o negócio exigir as duas metas no mesmo mês, será preciso reduzir o RTO ou financiar alta disponibilidade.

### Divergências com o plano Google

O plano foi consultado nesta revisão. As duas colunas são propostas, sem medição que as sustente; a tabela principal vale até a decisão no G0.

| Meta | Este documento | Plano Google | Recomendação para o G0 |
|---|---|---|---|
| RTO do backend | 4 h | Até 2 h | Adotar 2 h se o teste de restauração confirmar: cabe nos 216 min mensais e resolve o conflito acima |
| SLO da API | 99,5% | 99,5%, evoluindo para 99,9% | Manter 99,5%. Em 99,9% a tolerância é de cerca de 43 min por mês, incompatível com RTO de 2 h sem alta disponibilidade |
| Latência p95 | 500 ms leitura; 1 s escrita | Menos de 300 ms | Decidir após o primeiro teste de carga |
| RPO do backend | 15 min | Até 15 min | Sem divergência |
| Site estático | Sem meta própria | RPO 0 pelo Git; RTO de até 30 min; SLO de 99,5% | Adotar o RTO como meta de republicação. O RPO 0 vale só para commits já enviados ao repositório |

O SLO do site estático depende do GitHub Pages e não deve virar promessa contratual. As metas também não criam atendimento 24 horas, que o site declara não oferecer: o alerta é automático, mas o plantão precisa ser definido antes do G4.

## 8. Critérios de aceite

### Para cada requisito

1. Teste positivo e negativo automatizados quando possível; os manuais têm roteiro, data e responsável.
2. Evidência com commit, ambiente, resultado e link para a execução.
3. Dados sintéticos, sem segredo ou dado pessoal na evidência.
4. Ameaça ligada ao requisito revisada, com risco residual aceito pelo proprietário.
5. Este documento atualizado no mesmo PR.

### Para a primeira versão transacional

| # | Dado | Quando | Então |
|---|---|---|---|
| 1 | Duas organizações sintéticas, A e B | A tenta cada rota privada com identificadores de B | Nenhum dado de B é revelado ou alterado |
| 2 | Uma proposta enviada e válida | Dois aceites chegam ao mesmo tempo | Existe exatamente um pedido |
| 3 | Uma cobrança pendente | Chegam 20 cópias da mesma notificação autêntica | Existe um único efeito financeiro |
| 4 | Uma cobrança pendente | Chega notificação sem assinatura válida | O estado não muda e um alerta é registrado |
| 5 | O provedor fora do ar | O cliente tenta pagar | O pedido é mantido e a nova tentativa não duplica a cobrança |
| 6 | O banco perdido em teste | A equipe segue somente o procedimento escrito | O serviço volta em até 4 h, com perda de até 15 min |
| 7 | Um pedido falso de troca de contato | O suporte segue o procedimento | A conta não muda e o titular é avisado |
| 8 | Uma versão defeituosa | A reversão é acionada | A versão anterior atende em até 15 min |

### Para esta entrega documental

- [x] RF, RNF, ameaças, gates e rastreabilidade escritos.
- [x] Estado atual separado do futuro e dos números propostos.
- [x] LP-RF01 a LP-RF07 ligados aos RF SaaS, conforme a referência informada pelo usuário.
- [x] Plano Google consultado e divergências registradas.
- [ ] Correspondência entre LP-RF e RF aprovada por Produto.
- [ ] Diagramas Mermaid conferidos na visualização do PR.
- [ ] Testes existentes aprovados pela CI do PR.
- [ ] Revisão de Produto, DBA, AppSec e Encarregado (G0).
