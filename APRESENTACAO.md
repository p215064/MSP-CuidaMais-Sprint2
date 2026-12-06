# Apresentação do Cuida+ Sprint 2

Rodrigo Alexandre Vitória Mira, número 79432

Trabalho individual

## 1. Antes de sair de casa

1. Leva o portátil carregado e o carregador.
2. Mantém a pasta `entrega-sprint-2` no computador. Não dependas do GitHub para executar o protótipo.
3. Faz duplo clique em `INICIAR_APRESENTACAO.bat`.
4. Na primeira execução, espera pela instalação das dependências. Depois disso, a aplicação funciona localmente sem Internet.
5. O programa abre `http://127.0.0.1:3000` e repõe os dados fictícios iniciais.
6. Abre também `MSP_Sprint2_CuidaMais.pdf`.
7. Fecha a janela `Cuida+ Servidor` depois do teste. No dia da apresentação, volta a executar o mesmo ficheiro uma única vez.
8. Se pedirem uma verificação rápida do ambiente, executa `INICIAR_APRESENTACAO.bat --verificar` na linha de comandos.

Não é preciso abrir o Visual Studio Code, o GitHub, o terminal da API e o Vite separadamente. O ficheiro de arranque trata desses passos.

## 2. Frase inicial

“O Cuida+ é um sistema ciber-físico de apoio a idosos. O objetivo é ajudar na monitorização, na prevenção de incidentes e no contacto com cuidadores. Neste sprint mantive as quatro funções básicas e acrescentei medicação, segurança doméstica, sinais vitais e integração com emergência. O trabalho foi realizado individualmente.”

Depois desta frase, passa diretamente ao protótipo. Não começes por explicar código nem por percorrer o relatório.

## 3. Roteiro principal do protótipo

A sequência foi escolhida para evitar retrocessos. A queda é confirmada antes de abrir a página de emergência, porque o pedido pode ficar associado a esse incidente.

### Passo 1: apresentar a configuração inicial

Mostra a página inicial durante alguns segundos.

Diz: “Esta é a configuração Instituição, que reúne as oito funcionalidades implementadas. Todos os dados são fictícios e os dispositivos e serviços externos estão identificados como simulações.”

### Passo 2: mostrar as quatro funções básicas

Em `Perfil do idoso`, mostra os dados da Maria.

Diz: “F01 permite registar e editar o perfil. A API valida os campos antes de guardar.”

Em `Contactos familiares`, mostra Ana e João.

Diz: “F02 gere os contactos e ordena-os por prioridade. Estes contactos são usados depois nas notificações simuladas.”

Em `Tensão arterial`, regista:

| Campo | Valor |
| --- | --- |
| Sistólica | 138 |
| Diastólica | 84 |
| Pulso | 73 |

Diz: “F04 regista a medição, classifica o resultado e mantém o histórico. A classificação é indicativa e não é um diagnóstico.”

Não é obrigatório editar o perfil nem criar outro contacto durante a apresentação. O objetivo é mostrar as regras sem gastar tempo em formulários repetitivos.

### Passo 3: demonstrar F03, deteção de quedas

1. Abre `Deteção de quedas`.
2. Clica em `Simular queda`.
3. Mostra o alerta e as notificações.
4. Clica em `Confirmar queda`.

Diz: “O evento cria um alerta e regista notificações simuladas para os contactos. O cuidador pode confirmar a queda ou assinalar um falso alarme. Vou confirmar para usar este incidente no fluxo de emergência.”

### Passo 4: demonstrar F05, medicação

1. Abre `Medicação`.
2. No Lisinopril, clica em `Libertar dose`.
3. Clica em `Recolhida`.
4. Na Metformina, clica em `Libertar dose`.
5. Clica em `Registar omissão`.

Diz: “O sistema controla stock e impede duas doses pendentes do mesmo medicamento. A recolha e a omissão ficam no histórico. Na omissão, os contactos são notificados por simulação.”

Se o tempo for curto, faz apenas o fluxo do Lisinopril.

### Passo 5: demonstrar F06, segurança doméstica

1. Abre `Segurança doméstica`.
2. Clica em `Simular gás`.
3. Mostra a válvula fechada e o fogão desligado.
4. Clica em `Marcar como resolvido`.

Diz: “Perante o risco, o sistema executa primeiro as ações de segurança. A válvula e o fogão são atuadores simulados. O incidente só é encerrado depois da verificação do local.”

### Passo 6: demonstrar F08, sinais vitais

Abre `Sinais vitais` e regista:

| Campo | Valor |
| --- | --- |
| Frequência cardíaca | 118 |
| Oxigénio | 90 |
| Temperatura | 38.2 |

Diz: “A leitura simula uma sincronização com o wearable. Estes valores ficam assinalados porque a frequência está acima de 110, o oxigénio abaixo de 92 e a temperatura é pelo menos 38. A aplicação assinala a anomalia, mas não faz diagnóstico nem chama automaticamente a emergência.”

### Passo 7: demonstrar F11, emergência

1. Abre `Emergência`.
2. Em `Motivo`, escreve `Queda confirmada com dor na anca`.
3. Seleciona a queda confirmada em `Queda relacionada`.
4. Assinala o consentimento.
5. Clica em `Enviar pedido`.
6. Mostra a referência EMS.
7. Clica em `Simular resposta`.

Diz: “O consentimento é obrigatório. Só são partilhados nome, condições e localização. A referência permite associar a resposta externa ao mesmo pedido. O serviço é simulado e o protótipo não contacta o 112.”

### Passo 8: mostrar a linha de produto

1. Abre `Configuração`.
2. Seleciona `Cuida+ Casa`.
3. Mostra que `Sinais vitais` e `Emergência` desaparecem da navegação.
4. Volta a selecionar `Cuida+ Instituição`.

Diz: “As duas aplicações usam a mesma base de código. Casa contém seis funções. Instituição acrescenta F08 e F11. Esta é a aplicação prática do modelo de variabilidade.”

Termina novamente na configuração Instituição para não deixar a demonstração incompleta.

## 4. Como mostrar o relatório sem te perderes

Não apresentes as 33 páginas por ordem. Usa apenas estas páginas no momento em que forem pedidas.

| Tema | Página | Explicação curta |
| --- | --- | --- |
| Planeamento individual | 4 | “Acumulei os três papéis e organizei 60 horas em tarefas com dependências.” |
| Contexto da arquitetura | 6 | “A interface comunica com a API, que aplica as regras e guarda os dados. Os dispositivos e o serviço externo estão nas fronteiras do sistema.” |
| Vista lógica | 8 | “Cada função separa interface, controlo e domínio, o que facilita manutenção e testes.” |
| Subsistemas | 9 | “Agrupei o sistema em interface e acesso, domínio e persistência, adaptadores físicos e integração externa.” |
| Sequência de medicação | 17 | “Mostra a ordem entre libertação, confirmação e atualização do stock.” |
| Sequência de emergência | 20 | “O consentimento é validado antes da partilha e a referência permite reconciliar a resposta.” |
| Modelo SPL | 21 | “As funcionalidades comuns e opcionais permitem criar as configurações Casa e Instituição.” |
| Testes | 31 | “Foram aprovados 10 testes da API, todos os fluxos no navegador, o build e a auditoria de dependências.” |
| Rastreabilidade | 32 | “Cada função tem correspondência com controlos, domínio, sequência quando exigida e verificação.” |

Se o docente pedir os restantes modelos, estão nas páginas 7 e 10 a 15. As capturas do protótipo estão nas páginas 24 a 30.

## 5. Explicação simples da arquitetura

Usa esta resposta mesmo que te peçam uma explicação técnica:

“A interface recebe as ações do utilizador. A API valida os dados e aplica as regras. O domínio representa entidades como quedas, doses e leituras. A persistência guarda o estado num ficheiro JSON. Os adaptadores separam o núcleo dos dispositivos e do serviço externo, que neste protótipo são simulados.”

Se perguntarem pela razão desta separação:

“Consigo alterar a interface ou substituir uma simulação por uma integração real sem reescrever as regras de negócio. Também fica mais fácil testar cada parte.”

## 6. Perguntas prováveis e respostas curtas

### O que é real no protótipo?

“A interface, a API, as validações, a persistência local, os testes e as capturas são reais. Wearable, dispensador, sensores, atuadores, notificações e serviço de emergência são simulações explícitas.”

### Porque usaste JSON?

“Porque é suficiente para demonstrar os fluxos com um único utilizador. Numa versão real usaria uma base de dados, autenticação, cifragem e controlos de acesso.”

### O que mudou desde o Sprint 1?

“Mantive F01 a F04 e acrescentei F05, F06, F08 e F11. Também completei a arquitetura, as sequências, o modelo SPL, as duas configurações e as evidências de teste.”

### Qual foi o teu contributo individual?

“Realizei o planeamento, os modelos, o desenvolvimento, os testes, as capturas e o relatório. Acumulei os papéis de Scrum Master, Quality Controller e Team Member, sem atribuir trabalho a membros fictícios.”

### Como garantiste privacidade?

“No fluxo de emergência exigi consentimento e limitei os dados partilhados ao nome, condições e localização. Autenticação e cifragem continuam identificadas como limitações do protótipo.”

### Como mediste o desempenho?

“Medi a API local. O p95 foi 5,96 ms para o alerta de queda, 9,18 ms para a tensão e 5,63 ms para os sinais vitais. Estes valores não incluem redes, dispositivos nem serviços externos.”

### Onde estão os testes?

“Os testes da API estão em `prototype/server/api.test.js`. O teste dos fluxos está em `prototype/scripts/capture.mjs`. Os resultados estão na página 31 e na pasta `images/prototype`.”

### O que ainda não está implementado?

“F07, F09, F10, F12, F13 e F14 estão apenas modeladas. Não as apresento como funcionalidades implementadas.”

## 7. Se alguma coisa falhar

### A página não abre

Confirma que a janela `Cuida+ Servidor` continua aberta. Abre manualmente `http://127.0.0.1:3000`.

### Os dados ficaram alterados por um teste anterior

Fecha o servidor e volta a executar `INICIAR_APRESENTACAO.bat`. O arranque chama `POST /api/reset` e repõe a demonstração.

### Uma ação foi repetida

Explica a validação apresentada pela aplicação. Por exemplo, uma segunda dose pendente do mesmo medicamento é rejeitada. Não insistas nem reinicies no meio da explicação.

### O protótipo não arranca no computador da sala

Usa o PDF nas páginas 24 a 30 e diz: “Tenho aqui capturas reais da execução validada. Vou explicar os mesmos fluxos por estas imagens.” Não apresentes uma captura como se fosse uma execução ao vivo.

### Não há Internet

O protótipo continua a funcionar localmente depois de instaladas as dependências. O relatório e o ZIP também estão no computador. Só o acesso ao GitHub precisa de Internet.

## 8. Fecho da apresentação

“Concluí um incremento com oito funcionalidades, duas configurações e rastreabilidade entre modelos, código e testes. As principais limitações são a persistência local, a ausência de autenticação e cifragem, e as integrações simuladas. Estas limitações estão assumidas no relatório e seriam tratadas antes de uma utilização real.”

Depois desta frase, para e responde às perguntas. Não acrescentes funcionalidades novas nem alteres código durante a apresentação.
