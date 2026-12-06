# Entrega do Sprint 2 | Cuida+

Autor: Rodrigo Alexandre Vitória Mira

Número de estudante: 79432

Modalidade: trabalho individual

Unidade curricular: Modelação e Simulação de Processos

Repositório indicado para a entrega: https://github.com/p215064/MSP-CuidaMais-Sprint2

## Conteúdo

| Pasta ou ficheiro | Conteúdo |
| --- | --- |
| `MSP_Sprint2_CuidaMais.pdf` | Relatório final com 33 páginas |
| `prototype/` | Interface React e TypeScript, API Express, persistência local e testes |
| `models/architecture/` | Catálogo e rastreabilidade da arquitetura |
| `models/spl/` | Modelo de variabilidade com 14 funcionalidades |
| `models/sysml/` | Requisitos do Sprint 1 revistos e requisitos do Sprint 2 |
| `models/bpmn/` | Processo principal e subprocessos revistos |
| `images/` | Diagramas, planeamento, capturas reais e resultados de validação |
| `scripts/` | Geração reproduzível dos modelos e do planeamento |
| `report/` | Documento de origem do relatório |
| `repository.txt` | Endereço do repositório de entrega |

O incremento implementa F01 a F06, F08 e F11. A configuração Casa contém seis funcionalidades e a configuração Instituição contém oito. F07, F09, F10, F12, F13 e F14 estão modeladas, mas não implementadas.

## Verificação final

Foram executados com sucesso 10 testes automáticos da API, ESLint, compilação TypeScript e Vite, e auditoria npm das dependências de produção. A auditoria encontrou zero vulnerabilidades conhecidas.

A execução no navegador percorreu os oito fluxos, as duas configurações e a versão móvel. Foram obtidas 12 capturas reais, sem erros de consola nem respostas 404. Os resultados estão em `images/prototype/validacao.json`.

A medição da API local está em `images/prototype/desempenho.json`. Os valores não incluem dispositivos nem serviços externos.

## Executar o protótipo

Na pasta `prototype`, com Node.js 20 ou superior:

```bash
npm install
npm run dev -- --host 0.0.0.0 --port 3000
```

Abrir `http://localhost:3000`.

Para repetir as verificações:

```bash
npm test
npm run lint
npm run build
npm audit --omit=dev
```

As instruções para capturas, desempenho, configurações e API estão em `prototype/README.md`.

## Preparar a apresentação

Fazer duplo clique em `INICIAR_APRESENTACAO.bat`. O ficheiro verifica os requisitos, instala as dependências apenas quando necessário, inicia a aplicação, repõe os dados de demonstração e abre o navegador.

`APRESENTACAO.md` contém o roteiro completo, as frases de explicação, as páginas do relatório, as perguntas prováveis e o plano de recurso. `RESUMO_APRESENTACAO.txt` é a versão curta para manter aberta durante a apresentação.

Para terminar o protótipo, fechar a janela `Cuida+ Servidor`.

## Submeter no Moodle

1. Abrir `MSP_Sprint2_CuidaMais.pdf` e confirmar o nome, o número 79432 e as 33 páginas.
2. Confirmar que o repositório indicado está público e que contém o relatório, o código, os modelos e as imagens.
3. No campo de submissão do Moodle, anexar o PDF.
4. No campo de texto, colar apenas o endereço `https://github.com/p215064/MSP-CuidaMais-Sprint2`, se for esse o formato pedido no enunciado.
5. Guardar o comprovativo ou a confirmação apresentada pelo Moodle depois da submissão.

O ZIP serve para conservar e transportar o projeto completo. Não substitui o PDF nem o endereço público quando estes são os dois elementos pedidos pelo Moodle.

Os dispositivos, as notificações e o serviço de emergência são simulações identificadas no relatório e na interface. Os dados utilizados são fictícios.
