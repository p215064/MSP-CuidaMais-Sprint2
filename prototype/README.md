# Cuida+ | Protótipo do Sprint 2

Trabalho individual de Rodrigo Alexandre Vitória Mira, número 79432, para a unidade curricular de Modelação e Simulação de Processos.

O protótipo mantém as quatro funcionalidades básicas do Sprint 1 e acrescenta medicação, segurança doméstica, sinais vitais e comunicação com um serviço de emergência simulado. Inclui interface React com TypeScript, API Express, persistência local em JSON, testes automáticos e validação no navegador.

## Funcionalidades implementadas

| Código | Funcionalidade | Demonstração disponível |
| --- | --- | --- |
| F01 | Registo e edição da conta do idoso | Validação e atualização do perfil |
| F02 | Gestão de contactos familiares | Criação, prioridade e remoção |
| F03 | Deteção de quedas | Evento simulado, alerta e resolução |
| F04 | Monitorização da tensão arterial | Registo, classificação e histórico |
| F05 | Gestão de medicação | Stock, libertação, recolha e omissão |
| F06 | Prevenção de acidentes domésticos | Gás, fumo e ações de segurança |
| F08 | Monitorização de sinais vitais | Frequência cardíaca, SpO2, temperatura e anomalias |
| F11 | Comunicação com serviço de emergência | Consentimento, dados mínimos e resposta simulada |

F07, F09, F10 e F12 continuam fora do incremento. As novas F13 e F14 existem apenas no modelo de variabilidade e não estão implementadas.

## Configurações da linha de produto

A configuração Casa contém F01 a F06. A configuração Instituição contém as oito funcionalidades implementadas. A seleção pode ser alterada na página Configuração e modifica as opções disponíveis na navegação, mantendo a mesma base de código.

## Executar

Requisito: Node.js 20 ou superior.

Na pasta `prototype`, executar:

```bash
npm install
npm run dev -- --host 0.0.0.0 --port 3000
```

Abrir `http://localhost:3000`. A API é iniciada em `http://127.0.0.1:3001` e o Vite encaminha os pedidos `/api`. Os dados de demonstração ficam em `server/data/db.json`.

Para repor os dados iniciais, enviar `POST /api/reset`.

## Validar

```bash
npm test
npm run lint
npm run build
npm audit --omit=dev
```

A validação final inclui 10 testes automáticos da API, verificação ESLint, compilação TypeScript e Vite, e auditoria das dependências de produção.

Com o servidor de desenvolvimento em execução, o comando seguinte percorre os oito fluxos, testa as duas configurações e a versão móvel, e guarda as capturas e os resultados na pasta `../images/prototype`:

```bash
node scripts/capture.mjs
```

A medição de desempenho usa uma instância local temporária da API e não precisa do servidor de desenvolvimento:

```bash
node scripts/measure-performance.mjs
```

Os resultados ficam em `../images/prototype/desempenho.json`. Na execução documentada, o p95 foi 5,96 ms para o alerta de queda, 9,18 ms para o registo de tensão e 5,63 ms para os sinais vitais. Estes valores medem apenas a API local, sem dispositivos nem serviços externos.

## API

| Funcionalidade | Operações |
| --- | --- |
| Estado e configuração | `GET /api/state`, `PUT /api/configuration`, `POST /api/reset` |
| F01 | `PUT /api/elder` |
| F02 | `POST /api/contacts`, `DELETE /api/contacts/:id` |
| F03 | `POST /api/falls/simulate`, `POST /api/falls/:id/resolve` |
| F04 | `POST /api/readings` |
| F05 | `POST /api/medications`, `POST /api/medications/:id/dispense`, `POST /api/dispenses/:id/resolve` |
| F06 | `POST /api/safety/simulate`, `POST /api/safety/:id/resolve` |
| F08 | `POST /api/vitals` |
| F11 | `POST /api/emergencies`, `POST /api/emergencies/:id/acknowledge` |

## Evidências incluídas

A pasta `../images/prototype` contém 12 capturas reais da aplicação, o resultado da validação em `validacao.json` e a medição em `desempenho.json`. O relatório e os restantes modelos estão na raiz do pacote de entrega.

## Decisões e limites

A persistência JSON é suficiente para a demonstração individual, mas não substitui uma base de dados com vários utilizadores. Não foram implementados autenticação, cifragem nem integrações externas reais.

O wearable, o dispensador, os sensores, os atuadores, as notificações e o serviço de emergência são simulações explícitas. A classificação da tensão e dos sinais vitais serve apenas para demonstrar as regras do protótipo e não constitui diagnóstico. O protótipo não é um dispositivo médico e não substitui o contacto com o 112.
