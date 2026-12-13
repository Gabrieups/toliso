# SDD — Período explícito em despesas e pagamentos

## Objetivo

Permitir que a pessoa escolha o período de alocação ao criar despesas e pagamentos no aplicativo web e no mobile. A data continua registrada para rastreabilidade e auditoria, mas não determina o período. O campo começa com o período selecionado na tela de origem e aceita períodos passados e futuros. Na gestão de usuários do mobile, permitir navegar entre períodos e consultar o saldo devedor correspondente.

## Contexto atual

- `packages/core/src/period.ts` calcula o período de uma data, com base no fechamento, e `collectPeriods` e `isInPeriod` dependem da data. `packages/core/src/invoice.ts` agrupa despesas e pagamentos usando essa regra.
- O painel web em `apps/web/components/dashboard.tsx` possui `selectedPeriod`, mas filtra transações e pagamentos por data. Os formulários estão em `add-expense-modal.tsx` e `add-entry-modal.tsx`. O web possui lógica própria em `apps/web/lib/operations` e `dynamodb.ts`.
- No mobile, home e dashboard usam `usePeriodNavigation` e `PeriodNavigator`. A gestão em `apps/mobile/app/admin/users.tsx` usa somente `getCurrentPeriod()` e filtra por data. O relatório já recebe um período.
- A API .NET em `backend/src/Toliso.Backend.Api` modela compras por `Purchase` e `PurchaseOccurrence`, pagamentos por `Entry` e gera ocorrências parceladas ou recorrentes em `Purchases/PurchaseOccurrenceGenerator.cs`. `InvoiceCalculator` agrupa ocorrências por `DueDate` e pagamentos por `EntryDate`. `Reports/SendExpenseReport` também deriva períodos de datas. A criação de pagamento define a data atual no servidor.
- Os contratos de `packages/core/src/api.ts` e os tipos de `packages/core/src/types.ts` ainda não carregam período em despesas e pagamentos. Há contratos e modelos distintos entre a API web e a API .NET, portanto ambos os caminhos precisam ser tratados.
- O mobile atual chama `/api/v1` do web por `apps/mobile/src/api/client.ts` e `endpoints.ts`. As rotas `apps/web/app/api/v1` e as server actions usam as operações web e o DynamoDB. A API .NET expõe contratos próprios em `/v1`, incluindo compras em `/v1/purchases`. A alteração da API .NET é uma entrega adicional e não pressupõe que o mobile já a consuma diretamente.
- A recorrência web materializa 12 meses em `apps/web/lib/operations/transactions.ts`, enquanto a API .NET mantém um horizonte e o estende com `TopUp`. O cálculo de saldo da gestão web também está em `apps/web/app/actions/email.tsx`, com filtragem própria por data.

## Regras funcionais

1. Representar período como `YYYY-MM`, com mês entre 01 e 12. Validar também ano e formato no servidor. Exibir mês e ano em formato legível.
2. Nos formulários de criação, inicializar o campo com o período selecionado na tela que abriu o formulário. Permitir alterá-lo para qualquer mês passado ou futuro. Ao reabrir, inicializar novamente com a seleção vigente. Se uma entrada de criação não tiver seleção de período, usar o período corrente do aplicativo como padrão explícito.
3. Quando preenchido, o período identifica a alocação da despesa ou pagamento, independentemente da data e do fechamento do cartão. Para registros antigos com período nulo ou ausente, aplicar a lógica atual baseada na data, preservando as particularidades de cada consulta. Continuar preservando as datas e os metadados de auditoria existentes.
4. Para uma compra parcelada, o período escolhido é o da primeira parcela. Alocar as seguintes em meses consecutivos, inclusive na virada de ano. Para recorrência, usar o período inicial e avançar pelo intervalo de recorrência existente. Todas as partes de uma compra compartilhada usam o período da respectiva ocorrência. Preservar as regras atuais de valores e arredondamento.
5. Em gestão de usuários no mobile, disponibilizar controles de período anterior e seguinte, inclusive meses sem movimentação. Recalcular os saldos por usuário usando o período selecionado e enviar esse mesmo período no relatório. Preservar permissões e comportamento de administração existentes.
6. Operações de edição preservam o período explícito existente, inclusive ao editar a data. Para registros com período nulo, a lógica histórica continua baseada na data. Caso a edição recrie ocorrências, preservar os períodos explícitos ou nulos correspondentes.

## Modelo e contratos

- Adicionar `period` nullable às representações persistidas de transação/ocorrência e pagamento e às respostas de listagem, resumo e criação. Incluí-lo nos payloads de criação. No .NET, adicionar as colunas nullable em `PurchaseOccurrence` e `Entry`, com configuração EF e migração de esquema. Persistir também o período inicial da compra se necessário para regenerar e estender recorrências de forma determinística, preservando o comportamento histórico quando ausente.
- Os clientes enviam o período escolhido explicitamente. A API valida o valor e devolve erro de validação para períodos ausentes ou inválidos no novo contrato. Não usar a data para preencher silenciosamente novos lançamentos.
- Ajustar adaptadores entre os contratos existentes do web/mobile e os endpoints .NET, incluindo `CreatePurchaseRequest`, `PurchaseOccurrenceItem`, `CreateEntry` e `EntryResponse`. Identificar o caminho de integração efetivamente usado em cada ambiente antes da implementação. Atualizar os dois fluxos de persistência se ambos permanecerem ativos.
- O período do pagamento é único e independente do cartão. Aplicar pagamentos às faturas conforme a semântica atual de abatimento por usuário e período, sem introduzir vínculo com cartão nesta tarefa.
- Propagar `period` por `FormData` e pelos leitores das server actions, pelos corpos JSON das rotas web e pelos objetos gravados e retornados pelo DynamoDB. Preservar a propriedade em todas as parcelas e cópias por participante, em consultas e nos resumos. Revisar o mapeamento dos nomes e formatos entre as APIs, incluindo `customDate` no contrato web e `Date` no .NET.

## Migração gradual e escopo

- Nesta entrega, adicionar o campo nullable sem preencher registros antigos. No DynamoDB, tratar tanto atributo ausente quanto valor nulo. Novas criações devem enviar e persistir `period` válido.
- Em cada leitura e agregação, usar o período persistido quando presente. Quando nulo ou ausente, executar exatamente a regra histórica daquele fluxo, inclusive os diferentes fechamentos usados por faturas, blocos de pagamento e relatórios. Aplicar a decisão por registro para permitir dados antigos e novos na mesma consulta.
- As inclusões estão pausadas. Não é necessário manter compatibilidade de criação com versões antigas dos clientes.
- Fora do escopo desta entrega, os períodos dos registros antigos serão preenchidos no DynamoDB com base na data da operação e, posteriormente, os dados serão migrados para o Supabase. Esta especificação não determina o procedimento dessas etapas futuras.

## Alterações por componente

### Núcleo e web

- Atualizar tipos e contratos compartilhados. Adaptar `collectPeriods`, filtros e `buildInvoices` para usar o período persistido e recorrer à regra histórica para registros sem período.
- Propagar `selectedPeriod` do painel aos formulários, adicionar seletor acessível e enviar o valor nas actions, operações e armazenamento. Atualizar demais pontos de abertura dos formulários e a edição existente.
- Revisar painéis, faturas, histórico, saldo por usuário e `apps/web/lib/operations/reports.ts`, usando o período persistido com fallback histórico para cada registro sem período. Conferir consultas, serialização e persistência no DynamoDB.
- Incluir `apps/web/components/home.tsx` e `apps/web/app/actions/email.tsx`, especialmente `getUsersExpensesAction`, que calcula saldos administrativos separadamente do relatório. Rever `groupSharedTransactions` e `dedupeCardTransactions` em `packages/core/src/invoice.ts` para que agrupamento e deduplicação continuem corretos por período e não eliminem lançamentos distintos.
- Em `transactions.ts`, atribuir período a cada registro criado nos laços de recorrência, participantes e parcelas, usando o deslocamento correspondente. Preservar os limites e comportamento existentes para combinações atualmente aceitas, incluindo a edição e exclusão por grupo. Não derivar a sequência do período de `Date.setMonth`, que pode transbordar em fins de mês.

### Mobile

- Propagar o período selecionado em home e dashboard para os formulários de despesa e pagamento e por seus clientes de API. Garantir seleção de meses sem lançamentos e atualização dos dados após salvar.
- Adaptar `usePeriodNavigation`, agregações, faturas, estado compartilhado e `src/widgets/spending-summary.ts` para usar o período persistido e o fallback histórico por registro. O widget continua usando o período corrente como referência de visualização.
- Em `app/admin/users.tsx`, manter o período selecionado em estado e navegar por meses com `shiftPeriod` ou controle equivalente. Atualizar saldos e relatório ao mudar a seleção.
- O hook atual `usePeriodNavigation` navega entre períodos presentes nos dados, podendo saltar meses vazios. A gestão de usuários precisa avançar e retroceder um mês por vez. Os seletores dos formulários devem permitir escolher também anos sem registros, mesmo quando `PeriodNavigator` lista apenas anos existentes e o corrente.
- Em `src/state/data.tsx`, preservar o período nas respostas de resumo e faturas e no cache `AsyncStorage`. Caches existentes sem a propriedade usam o fallback histórico até a próxima sincronização. Confirmar atualização do widget e das notificações após sincronização, sem associar dados de usuários diferentes.
- Passar a seleção da tela de origem aos formulários mobile `src/components/forms/ExpenseSheet.tsx` e ao formulário de pagamento, respeitando o ciclo de abertura e descarte. Revisar `EditExpenseSheet.tsx` para não alterar período ao editar data. Atualizar textos que afirmem que o fechamento determina o ciclo de lançamentos quando deixarem de corresponder ao comportamento.

### API .NET

- Validar e persistir período na criação de compra e pagamento. Atualizar geração inicial e `TopUp` para manter a sequência de períodos independentemente das datas. Tratar a expansão de recorrência retroativa ou futura sem pular nem duplicar ocorrências e sem perder o horizonte já existente.
- Retornar período em compras, ocorrências, pagamentos e resumo. Atualizar `InvoiceCalculator`, relatórios e qualquer consulta ou agregação por período. Revisar o job de lembretes, que usa as faturas calculadas, mantendo o cálculo de datas de fechamento e vencimento a partir do período da fatura.
- Revisar `UpdatePurchase` e demais mutações para que alterações de data não modifiquem período. Manter autorização, validações de negócio e atomicidade da criação de compra, parcelas e divisões.

## Critérios de aceite e verificação

- Criar despesa e pagamento no web e no mobile com período padrão igual ao selecionado. Selecionar período anterior e futuro, salvar e confirmar que aparecem somente no período escolhido, com a data original preservada após recarregar.
- Criar despesa em data que atravessa o fechamento do cartão e confirmar que o período escolhido prevalece em painel, fatura, saldo, relatório e widget aplicáveis. Trocar a data na edição e confirmar que o período permanece.
- Criar compra compartilhada e parcelada com início em dezembro e confirmar que parcelas avançam para janeiro e meses seguintes, sem divergência de soma ou divisão. Verificar recorrência e sua extensão posterior com período inicial passado e futuro.
- Navegar para trás e para frente na gestão de usuários mobile, inclusive mês vazio e virada de ano. Conferir saldo por pessoa e período enviado ao relatório contra a versão web.
- Verificar rejeição de valores ausentes ou inválidos e preservação das regras de acesso. Exercitar criação, listagem, resumo e faturas nas integrações web e .NET, inclusive atualização de cache.
- Verificar a migração de esquema com registros existentes sem período, incluindo cartões com fechamentos distintos, compras compartilhadas, parceladas e recorrentes e pagamentos. Comparar resultados históricos antes e depois da alteração em cada fluxo. Testar conjuntos mistos com período preenchido, nulo e ausente, confirmando que um período explícito prevalece sobre a data. Executar os testes existentes e acrescentar testes específicos para essas regressões.
- Usar como base os testes existentes em `backend/tests/Toliso.Backend.UnitTests/Shared/PeriodCalculatorTests.cs`, `Purchases/PurchaseOccurrenceGeneratorTests.cs`, `Purchases/PurchaseShareResolverTests.cs` e `backend/tests/Toliso.Backend.IntegrationTests/PurchaseFlowTests.cs`. Cobrir adicionalmente criação e leitura de pagamentos, faturas e relatórios com dados mistos, os laços web de parcelas e recorrência, deduplicação de compras compartilhadas e a gestão de usuários. O Graphify não identificou ligações fortes de teste para os símbolos consultados, portanto a descoberta local de testes também deve orientar a execução.
- Exercitar no mobile o cache anterior sem `period`, carregamento sem rede e sincronização posterior, garantindo a transição para os valores explícitos e a atualização do widget. Verificar criação via rotas web usadas pelo mobile e, separadamente, via endpoints .NET. Cobrir seleção em ano sem registros, salto de mês e datas no fim do mês ou em virada de ano.
