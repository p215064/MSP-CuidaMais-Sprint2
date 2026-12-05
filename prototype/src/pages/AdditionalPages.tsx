import type { FormEvent } from 'react';
import { Activity, Building2, Check, Clock3, Flame, HeartPulse, Home, Package, Pill, Plus, Send, ShieldAlert, Siren, Thermometer } from 'lucide-react';
import type { State } from '../types';

export type Run = (action: () => Promise<unknown>, success: string) => Promise<void>;
type PageProps = { data: State; run: Run; busy: boolean };
const request = async (url: string, options?: RequestInit) => {
  const response = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', ...options?.headers } });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'Não foi possível concluir o pedido.');
  }
  return response.status === 204 ? null : response.json();
};
const formatDate = (value: string) => new Intl.DateTimeFormat('pt-PT', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(value));

export function MedicationPage({ data, run, busy }: PageProps) {
  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    run(() => request('/api/medications', { method: 'POST', body: JSON.stringify({ ...payload, stock: Number(payload.stock) }) }), 'Medicamento adicionado ao plano.');
    form.reset();
  };
  return <>
    <section className="feature-intro"><span className="feature-symbol"><Pill /></span><div><h2>Plano de medicação</h2><p>Horários, stock e registo de doses num único lugar.</p></div><span className="status-pill success">Dispensador simulado</span></section>
    <div className="two-column">
      <section className="panel"><div className="panel-title"><div><h2>Medicamentos</h2><p>Liberte uma dose e confirme o resultado.</p></div></div><div className="medication-list">{data.medications.map((medication) => {
        const pending = data.dispenses.find((item) => item.medicationId === medication.id && item.status === 'pending');
        return <article key={medication.id}><div className="medication-main"><span className="medication-icon"><Pill /></span><div><strong>{medication.name}</strong><span>{medication.dose} · todos os dias às {medication.schedule}</span><small><Package size={13} />{medication.stock} doses em stock</small></div></div>{pending ? <div className="dose-actions"><span>Dose por recolher</span><button className="secondary-button" disabled={busy} onClick={() => run(() => request(`/api/dispenses/${pending.id}/resolve`, { method: 'POST', body: JSON.stringify({ outcome: 'taken' }) }), 'Recolha confirmada.')}><Check />Recolhida</button><button className="text-button" disabled={busy} onClick={() => run(() => request(`/api/dispenses/${pending.id}/resolve`, { method: 'POST', body: JSON.stringify({ outcome: 'missed' }) }), 'Omissão registada e contactos notificados.')}>Registar omissão</button></div> : <button className="primary-button" disabled={busy || medication.stock === 0} onClick={() => run(() => request(`/api/medications/${medication.id}/dispense`, { method: 'POST', body: '{}' }), `${medication.name}: dose libertada.`)}><Clock3 />Libertar dose</button>}</article>;
      })}</div></section>
      <section className="panel"><div className="panel-title"><div><h2>Novo medicamento</h2><p>Acrescente um item ao plano diário.</p></div></div><form className="stack-form" onSubmit={add}><label>Medicamento<input name="name" required placeholder="Nome do medicamento" /></label><label>Dose<input name="dose" required placeholder="Ex.: 10 mg" /></label><div className="pressure-inputs"><label>Horário<input name="schedule" required type="time" defaultValue="08:00" /></label><label>Stock<input name="stock" required type="number" min="0" max="500" defaultValue="10" /></label></div><button className="primary-button" disabled={busy}><Plus />Adicionar medicamento</button></form></section>
    </div>
    <section className="panel"><div className="panel-title"><div><h2>Histórico de doses</h2><p>Últimos eventos registados pelo dispensador.</p></div></div>{data.dispenses.length ? <div className="incident-list">{data.dispenses.slice(0, 6).map((item) => <article key={item.id}><Pill /><div><strong>{item.medicationName} · {item.dose}</strong><span>{formatDate(item.dispensedAt)}</span></div><span className={`status-pill ${item.status === 'pending' ? 'warning' : item.status === 'missed' ? 'danger' : 'success'}`}>{item.status === 'pending' ? 'Por recolher' : item.status === 'taken' ? 'Recolhida' : 'Omitida'}</span></article>)}</div> : <p className="empty">Ainda não foram libertadas doses.</p>}</section>
  </>;
}

export function SafetyPage({ data, run, busy }: PageProps) {
  const active = data.safety.incidents.find((item) => item.status === 'active');
  return <>
    <section className={active ? 'feature-intro danger-zone' : 'feature-intro'}><span className="feature-symbol"><ShieldAlert /></span><div><h2>{active ? 'Risco doméstico detetado' : 'Casa monitorizada'}</h2><p>Sensores de gás e fumo ligados às ações de segurança.</p></div><span className={`status-pill ${active ? 'danger' : 'success'}`}>{active ? 'Ação automática executada' : 'Sem risco ativo'}</span></section>
    <section className="metrics-grid safety-metrics"><article className="metric-card"><span className="metric-icon teal"><Flame /></span><div className="metric-heading"><span>VÁLVULA DE GÁS</span></div><strong>{data.safety.gasValveOpen ? 'Aberta' : 'Fechada'}</strong><span className={`status-pill ${data.safety.gasValveOpen ? 'success' : 'danger'}`}>Atuador simulado</span></article><article className="metric-card"><span className="metric-icon coral"><ShieldAlert /></span><div className="metric-heading"><span>FOGÃO</span></div><strong>{data.safety.stoveOn ? 'Ligado' : 'Desligado'}</strong><span className="status-pill neutral">Estado do equipamento</span></article><article className="metric-card"><span className="metric-icon blue"><Activity /></span><div className="metric-heading"><span>SENSORES</span></div><strong>{data.safety.sensors.gasPpm} <small>ppm gás</small></strong><span className="muted-line">Fumo: {data.safety.sensors.smokeLevel}%</span></article></section>
    <section className="panel simulation"><div><h2>Testar segurança doméstica</h2><p>A simulação fecha a válvula, desliga o fogão e regista a notificação do cuidador.</p></div><div className="response-buttons"><button className="danger-button" disabled={busy || Boolean(active)} onClick={() => run(() => request('/api/safety/simulate', { method: 'POST', body: JSON.stringify({ type: 'gas' }) }), 'Fuga de gás simulada. Ações de segurança executadas.')}><Flame />Simular gás</button><button className="secondary-button" disabled={busy || Boolean(active)} onClick={() => run(() => request('/api/safety/simulate', { method: 'POST', body: JSON.stringify({ type: 'smoke' }) }), 'Fumo simulado. Ações de segurança executadas.')}><ShieldAlert />Simular fumo</button></div></section>
    {active && <section className="panel alert-response"><h2>Verificar o local</h2><p>{active.actions.join('. ')}. Depois de confirmar que o local está seguro, encerre o incidente.</p><div className="response-buttons"><button className="primary-button" disabled={busy} onClick={() => run(() => request(`/api/safety/${active.id}/resolve`, { method: 'POST', body: '{}' }), 'Incidente doméstico resolvido.')}><Check />Marcar como resolvido</button></div></section>}
    <section className="panel"><div className="panel-title"><div><h2>Histórico de segurança</h2><p>Eventos e ações efetuadas pelo sistema.</p></div></div>{data.safety.incidents.length ? <div className="incident-list">{data.safety.incidents.map((item) => <article key={item.id}><ShieldAlert /><div><strong>{item.type === 'gas' ? 'Fuga de gás' : 'Deteção de fumo'}</strong><span>{formatDate(item.detectedAt)} · {item.actions.join(', ')}</span></div><span className={`status-pill ${item.status === 'active' ? 'danger' : 'neutral'}`}>{item.status === 'active' ? 'Ativo' : 'Resolvido'}</span></article>)}</div> : <p className="empty">Sem incidentes domésticos registados.</p>}</section>
  </>;
}

export function VitalsPage({ data, run, busy }: PageProps) {
  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    run(() => request('/api/vitals', { method: 'POST', body: JSON.stringify({ heartRate: Number(payload.heartRate), oxygen: Number(payload.oxygen), temperature: Number(payload.temperature) }) }), 'Leitura do wearable registada e analisada.');
    form.reset();
  };
  const latest = data.vitals[0];
  return <>
    <section className="feature-intro"><span className="feature-symbol"><HeartPulse /></span><div><h2>Sinais vitais</h2><p>Leituras do wearable com identificação de valores fora da referência.</p></div><span className={`status-pill ${latest?.anomaly ? 'warning' : 'success'}`}>{latest?.anomaly ? 'Última leitura requer atenção' : 'Wearable ligado'}</span></section>
    <div className="two-column"><section className="panel"><div className="panel-title"><div><h2>Nova leitura</h2><p>Simule uma sincronização com o wearable.</p></div></div><form className="stack-form" onSubmit={add}><label>Frequência cardíaca<input name="heartRate" required type="number" min="30" max="220" placeholder="72" /><small>batimentos por minuto</small></label><div className="pressure-inputs"><label>Oxigénio<input name="oxygen" required type="number" min="50" max="100" placeholder="97" /><small>SpO2 %</small></label><label>Temperatura<input name="temperature" required type="number" min="30" max="45" step="0.1" placeholder="36.5" /><small>°C</small></label></div><button className="primary-button" disabled={busy}><Plus />Registar leitura</button></form></section><section className="panel"><div className="panel-title"><div><h2>Última sincronização</h2><p>{latest ? formatDate(latest.measuredAt) : 'Sem leituras'}</p></div></div>{latest && <div className="vital-cards"><div><HeartPulse /><strong>{latest.heartRate}</strong><span>bpm</span></div><div><Activity /><strong>{latest.oxygen}</strong><span>% SpO2</span></div><div><Thermometer /><strong>{latest.temperature}</strong><span>°C</span></div></div>}</section></div>
    <section className="panel"><div className="panel-title"><div><h2>Histórico do wearable</h2><p>Valores fora da referência ficam assinalados.</p></div></div><div className="reading-list">{data.vitals.slice(0, 8).map((vital) => <article key={vital.id}><span className={`reading-marker ${vital.anomaly ? 'warning' : 'success'}`} /><div><strong>{vital.heartRate} bpm · {vital.oxygen}% · {vital.temperature} °C</strong><span>{formatDate(vital.measuredAt)}</span></div><span className={`status-pill ${vital.anomaly ? 'warning' : 'success'}`}>{vital.anomaly ? 'Verificar' : 'Referência'}</span></article>)}</div></section>
  </>;
}

export function EmergencyPage({ data, run, busy }: PageProps) {
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = { reason: String(values.get('reason') || ''), consent: values.get('consent') === 'on', fallId: String(values.get('fallId') || '') || null };
    run(() => request('/api/emergencies', { method: 'POST', body: JSON.stringify(payload) }), 'Pedido enviado ao serviço externo simulado.');
    form.reset();
  };
  const confirmedFalls = data.falls.filter((fall) => fall.status === 'confirmed');
  return <>
    <section className="feature-intro"><span className="feature-symbol"><Siren /></span><div><h2>Integração com emergência</h2><p>Partilha controlada de dados e referência para acompanhar a resposta.</p></div><span className="status-pill info">Serviço externo simulado</span></section>
    <div className="two-column"><section className="panel"><div className="panel-title"><div><h2>Novo pedido</h2><p>Só são partilhados nome, condições e localização.</p></div></div><form className="stack-form" onSubmit={send}><label>Motivo<textarea name="reason" required rows={3} placeholder="Descreva a situação de emergência" /></label><label>Queda relacionada<select name="fallId" defaultValue=""><option value="">Nenhuma</option>{confirmedFalls.map((fall) => <option key={fall.id} value={fall.id}>{formatDate(fall.detectedAt)}</option>)}</select></label><label className="check-label"><input name="consent" type="checkbox" required /><span>Autorizo a partilha dos dados mínimos necessários para este pedido.</span></label><button className="danger-button" disabled={busy}><Send />Enviar pedido</button></form></section><section className="panel privacy-panel"><div className="panel-title"><div><h2>Dados a partilhar</h2><p>Pré-visualização antes do envio.</p></div></div><dl><div><dt>Nome</dt><dd>{data.elder.name}</dd></div><div><dt>Condições</dt><dd>{data.elder.conditions || 'Não indicadas'}</dd></div><div><dt>Localização</dt><dd>{data.elder.address}</dd></div></dl><p>Não são partilhados contactos familiares, histórico de medições ou notas de acompanhamento.</p></section></div>
    <section className="panel"><div className="panel-title"><div><h2>Pedidos registados</h2><p>Referência e estado da resposta externa.</p></div></div>{data.emergencies.length ? <div className="emergency-list">{data.emergencies.map((item) => <article key={item.id}><div><strong>{item.reference}</strong><span>{item.reason} · {formatDate(item.createdAt)}</span><small>{item.externalMessage || 'A aguardar confirmação do serviço.'}</small></div>{item.status === 'sent' ? <button className="secondary-button" disabled={busy} onClick={() => run(() => request(`/api/emergencies/${item.id}/acknowledge`, { method: 'POST', body: '{}' }), 'Resposta externa recebida e associada ao pedido.')}><Check />Simular resposta</button> : <span className="status-pill success">Confirmado</span>}</article>)}</div> : <p className="empty">Não existem pedidos de emergência.</p>}</section>
  </>;
}

export function ConfigurationPage({ data, run }: PageProps) {
  const select = (configuration: 'home' | 'institution') => run(() => request('/api/configuration', { method: 'PUT', body: JSON.stringify({ configuration }) }), `Configuração ${configuration === 'home' ? 'Casa' : 'Instituição'} aplicada.`);
  const features = [
    ['F01 a F04', 'Conta, contactos, quedas e tensão', true, true],
    ['F05', 'Gestão de medicação', true, true],
    ['F06', 'Prevenção de acidentes domésticos', true, true],
    ['F08', 'Sinais vitais com wearable', false, true],
    ['F11', 'Integração com emergência', false, true]
  ] as const;
  return <>
    <section className="feature-intro"><span className="feature-symbol"><Building2 /></span><div><h2>Configurações da linha de produto</h2><p>As duas aplicações partilham a mesma base e ativam opções diferentes.</p></div><span className="status-pill success">{data.configuration === 'home' ? 'Cuida+ Casa' : 'Cuida+ Instituição'}</span></section>
    <div className="configuration-grid"><button className={data.configuration === 'home' ? 'configuration-card selected' : 'configuration-card'} onClick={() => select('home')}><Home /><h2>Cuida+ Casa</h2><p>Acompanhamento familiar, medicação e segurança doméstica.</p><span>{data.configuration === 'home' ? 'Configuração ativa' : 'Ativar esta configuração'}</span></button><button className={data.configuration === 'institution' ? 'configuration-card selected' : 'configuration-card'} onClick={() => select('institution')}><Building2 /><h2>Cuida+ Instituição</h2><p>Inclui wearable e integração com o serviço de emergência.</p><span>{data.configuration === 'institution' ? 'Configuração ativa' : 'Ativar esta configuração'}</span></button></div>
    <section className="panel"><div className="panel-title"><div><h2>Funcionalidades incluídas</h2><p>Variação entre as duas configurações.</p></div></div><div className="feature-table"><div className="feature-row header"><span>Funcionalidade</span><span>Casa</span><span>Instituição</span></div>{features.map(([id, label, home, institution]) => <div className="feature-row" key={id}><span><strong>{id}</strong>{label}</span><span>{home ? <Check /> : 'Não incluída'}</span><span>{institution ? <Check /> : 'Não incluída'}</span></div>)}</div></section>
  </>;
}
