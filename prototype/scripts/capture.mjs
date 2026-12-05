import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.resolve(projectRoot, '../images/prototype');
await mkdir(output, { recursive: true });
const executablePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const browser = await chromium.launch({ executablePath, headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const errors = [];
const notFound = [];
const completed = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('response', (response) => { if (response.status() === 404) notFound.push(response.url()); });

const nav = async (name) => {
  await page.getByRole('button', { name, exact: true }).click();
  await page.getByRole('heading', { name, exact: true, level: 1 }).waitFor();
};
const capture = async (name) => page.screenshot({ path: path.join(output, name), fullPage: true });

try {
  await page.goto('http://127.0.0.1:3000', { waitUntil: 'networkidle' });
  await page.evaluate(() => fetch('/api/reset', { method: 'POST' }));
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Bom dia. Como está a Maria?' }).waitFor();
  await capture('01-visao-geral.png');
  completed.push('Página inicial');

  await nav('Perfil do idoso');
  await page.getByLabel('Condições de saúde relevantes').fill('Hipertensão e mobilidade reduzida');
  await page.getByRole('button', { name: 'Guardar perfil' }).click();
  await page.getByText('Perfil do idoso guardado com sucesso.').waitFor();
  assert.equal(await page.getByLabel('Condições de saúde relevantes').inputValue(), 'Hipertensão e mobilidade reduzida');
  await capture('02-perfil-idoso.png');
  completed.push('F01 Perfil do idoso');

  await nav('Contactos familiares');
  await page.getByLabel('Nome completo').fill('Rita Silva');
  await page.getByLabel('Parentesco').fill('Neta');
  await page.getByLabel('Telefone').fill('915 111 222');
  await page.getByLabel('Email (opcional)').fill('rita.silva@example.com');
  await page.getByRole('button', { name: 'Adicionar contacto' }).click();
  await page.getByText('Contacto familiar adicionado.').waitFor();
  await page.getByText('Rita Silva', { exact: true }).waitFor();
  await capture('03-contactos-familiares.png');
  completed.push('F02 Contactos familiares');

  await nav('Tensão arterial');
  await page.getByLabel('Sistólica').fill('138');
  await page.getByLabel('Diastólica').fill('84');
  await page.getByLabel('Pulso').fill('73');
  await page.getByRole('button', { name: 'Registar medição' }).click();
  await page.getByText('Medição registada e classificada.').waitFor();
  await page.getByText('138/84', { exact: false }).first().waitFor();
  await capture('04-tensao-arterial.png');
  completed.push('F04 Tensão arterial');

  await nav('Deteção de quedas');
  await page.getByRole('button', { name: 'Simular queda' }).click();
  await page.getByRole('heading', { name: 'Está tudo bem?' }).waitFor();
  await capture('05-deteccao-queda.png');
  await page.getByRole('button', { name: 'Confirmar queda' }).click();
  await page.getByText('Queda confirmada. O incidente ficou registado.').waitFor();
  await page.getByText('Queda confirmada', { exact: true }).last().waitFor();
  completed.push('F03 Deteção e resolução de queda');

  await nav('Medicação');
  await page.getByLabel('Medicamento', { exact: true }).fill('Vitamina D');
  await page.getByLabel('Dose', { exact: true }).fill('1000 UI');
  await page.getByLabel('Horário', { exact: true }).fill('18:00');
  await page.getByLabel('Stock', { exact: true }).fill('30');
  await page.getByRole('button', { name: 'Adicionar medicamento' }).click();
  await page.getByText('Medicamento adicionado ao plano.').waitFor();
  await page.getByText('Vitamina D', { exact: true }).waitFor();
  const lisinopril = page.locator('.medication-list article').filter({ hasText: 'Lisinopril' });
  await lisinopril.getByRole('button', { name: 'Libertar dose' }).click();
  await lisinopril.getByRole('button', { name: 'Recolhida' }).waitFor();
  await lisinopril.getByRole('button', { name: 'Recolhida' }).click();
  await page.getByText('Recolha confirmada.').waitFor();
  const metformina = page.locator('.medication-list article').filter({ hasText: 'Metformina' });
  await metformina.getByRole('button', { name: 'Libertar dose' }).click();
  await metformina.getByRole('button', { name: 'Registar omissão' }).click();
  await page.getByText('Omissão registada e contactos notificados.').waitFor();
  await capture('06-medicacao.png');
  completed.push('F05 Medicação, recolha e omissão');

  await nav('Segurança doméstica');
  await page.getByRole('button', { name: 'Simular gás' }).click();
  await page.getByRole('heading', { name: 'Risco doméstico detetado' }).waitFor();
  await page.getByText('Fechada', { exact: true }).waitFor();
  await capture('07-seguranca-domestica.png');
  await page.getByRole('button', { name: 'Marcar como resolvido' }).click();
  await page.getByText('Incidente doméstico resolvido.').waitFor();
  await page.getByRole('button', { name: 'Simular fumo' }).click();
  await page.getByRole('heading', { name: 'Risco doméstico detetado' }).waitFor();
  await page.getByRole('button', { name: 'Marcar como resolvido' }).click();
  await page.getByText('Incidente doméstico resolvido.').waitFor();
  completed.push('F06 Segurança com gás e fumo');

  await nav('Sinais vitais');
  await page.getByLabel('Frequência cardíaca').fill('118');
  await page.getByLabel('Oxigénio').fill('90');
  await page.getByLabel('Temperatura').fill('38.2');
  await page.getByRole('button', { name: 'Registar leitura' }).click();
  await page.getByText('Leitura do wearable registada e analisada.').waitFor();
  await page.getByText('Última leitura requer atenção', { exact: true }).waitFor();
  await capture('08-sinais-vitais.png');
  completed.push('F08 Sinais vitais e anomalia');

  await nav('Emergência');
  await page.getByLabel('Motivo').fill('Queda confirmada com dor na anca');
  await page.getByLabel('Queda relacionada').selectOption({ index: 1 });
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Enviar pedido' }).click();
  await page.getByText('Pedido enviado ao serviço externo simulado.').waitFor();
  await page.getByText(/EMS-/).first().waitFor();
  await page.getByRole('button', { name: 'Simular resposta' }).click();
  await page.getByText('Resposta externa recebida e associada ao pedido.').waitFor();
  await page.getByText('Equipa atribuída. Resposta externa simulada.').waitFor();
  await capture('09-emergencia.png');
  completed.push('F11 Emergência e reconciliação');

  await nav('Configuração');
  await page.getByRole('button', { name: /Cuida\+ Casa/ }).click();
  await page.getByText('Configuração Casa aplicada.').waitFor();
  assert.equal(await page.getByRole('button', { name: 'Sinais vitais', exact: true }).count(), 0);
  assert.equal(await page.getByRole('button', { name: 'Emergência', exact: true }).count(), 0);
  await capture('10-configuracao-casa.png');
  await page.getByRole('button', { name: /Cuida\+ Instituição/ }).click();
  await page.getByText('Configuração Instituição aplicada.').waitFor();
  await page.getByRole('button', { name: 'Sinais vitais', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Emergência', exact: true }).waitFor();
  await capture('11-configuracao-institucional.png');
  completed.push('Configurações Casa e Instituição');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Cuida+ — início' }).click();
  await page.getByRole('heading', { name: 'Bom dia. Como está a Maria?' }).waitFor();
  const dimensions = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: window.innerWidth }));
  assert.ok(dimensions.content <= dimensions.viewport, `Overflow horizontal: ${dimensions.content} > ${dimensions.viewport}`);
  const mobileTargets = await page.locator('.nav-item').evaluateAll((items) => items.map((item) => item.getBoundingClientRect().height));
  assert.ok(mobileTargets.every((height) => height >= 44), 'Existem alvos de navegação com menos de 44 px');
  await capture('12-mobile.png');
  completed.push('Versão móvel sem overflow e alvos adequados');

  assert.deepEqual(errors, [], `Erros de consola: ${errors.join('\n')}`);
  assert.deepEqual(notFound, [], `Respostas 404: ${notFound.join('\n')}`);
  const report = { result: 'approved', flows: completed, consoleErrors: errors, notFound, screenshots: 12, viewportDesktop: '1440x1000', viewportMobile: '390x844' };
  await writeFile(path.join(output, 'validacao.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
