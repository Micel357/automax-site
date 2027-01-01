# Política de segurança

## O que está coberto

| Componente | Situação |
|---|---|
| Site estático publicado a partir da `main` | Coberto |
| Workflows, dependências e configuração deste repositório | Cobertos |
| API, banco de dados, contas e pagamentos | Ainda não existem; veja a [arquitetura](docs/arquitetura.md) |
| GitHub, WhatsApp e outros terceiros | Reporte diretamente ao fornecedor |

Somente a versão publicada mais recente recebe correções.

## Como reportar

1. Na aba **Security** deste repositório, use **Report a vulnerability**, se a opção estiver disponível.
2. Se não estiver, abra uma issue com o título "Solicitação de canal privado de segurança", **sem nenhum detalhe da falha**. A manutenção indicará um canal privado.

Ainda não há e-mail oficial de segurança. Desconfie de endereço ou telefone informado fora deste repositório.

> **Pendente para a manutenção:** confirmar que o reporte privado do GitHub está ativado e definir quem o recebe. Isso não foi verificado ao escrever esta política.

### O que enviar pelo canal privado

- Endereço, arquivo ou commit afetado.
- Passos mínimos para reproduzir e impacto esperado.
- Data do teste e, se houver, sugestão de correção.

Não envie senhas, tokens, dados pessoais ou dados de cartão. Se encontrou um segredo, informe **onde** ele está, sem copiar o valor.

## Regras para pesquisa

Esta política não autoriza ataques nem substitui um contrato de pentest. São aceitáveis a leitura do código e testes locais em cópia própria. Não faça:

- negação de serviço, envio em massa ou varredura agressiva;
- engenharia social ou contato com clientes;
- acesso, alteração ou retenção de dados de outras pessoas;
- testes contra GitHub, WhatsApp ou outro terceiro em nome da AUTOMAX.

Se encontrar dados de outra pessoa, pare e reporte. Não há programa de recompensa. Combine a divulgação pública com a manutenção após a correção.

## Triagem

Prazos **propostos**, em dias úteis, válidos depois que os responsáveis forem designados.

| Gravidade | Exemplo | Primeira resposta | Contenção ou correção |
|---|---|---|---|
| Crítica | Segredo ativo exposto, site adulterado, acesso a dados de clientes | 1 dia | Contenção imediata; correção em até 3 dias |
| Alta | Execução de script no site, publicação sem autorização | 2 dias | 7 dias |
| Média | Falha explorável só em condições específicas | 3 dias | 30 dias |
| Baixa | Endurecimento sem impacto direto | 5 dias | Próximo ciclo planejado |

1. Confirmar o recebimento e restringir o acesso ao relato.
2. Reproduzir em ambiente isolado, com dados sintéticos.
3. Classificar por impacto em confidencialidade, integridade e disponibilidade.
4. Designar responsável, corrigir com revisão e criar teste que impeça a repetição.
5. Informar o resultado a quem reportou.

## Resposta e recuperação

| Etapa | Ação |
|---|---|
| **Conter** | Suspender a publicação ou o componente. Revogar sessões e credenciais afetadas |
| **Preservar** | Guardar logs, commits e horários em UTC, com acesso restrito, antes de apagar qualquer coisa |
| **Erradicar** | Corrigir a causa. Segredo exposto deve ser **revogado e substituído**: apagar o commit não basta |
| **Recuperar** | Publicar versão íntegra conhecida; no futuro backend, restaurar backup verificado e conciliar pagamentos |
| **Validar** | Executar testes, conferir contato e preços publicados e observar por 72 horas |
| **Comunicar** | Avaliar com o jurídico e o encarregado os avisos à ANPD e aos titulares. O prazo regulatório é curto: a avaliação começa no primeiro dia |
| **Aprender** | Em até 10 dias úteis, registrar causa, linha do tempo, ações e donos; atualizar as [ameaças](docs/ameacas-cid.md) |

### Site atual adulterado

1. Interromper o workflow **Publicar site** e revisar os acessos ao repositório.
2. Comparar o conteúdo publicado e `config/site.config.js` com a última versão confiável.
3. Reverter por PR revisado e publicar novamente.
4. Se o contato comercial foi trocado, avisar pelos canais oficiais disponíveis e registrar as evidências.

Critérios de liberação e testes estão em [requisitos](docs/requisitos.md) e [rastreabilidade](docs/rastreabilidade.md).
