from pathlib import Path
import textwrap
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Rectangle, Circle, Ellipse, Polygon

ROOT = Path(__file__).resolve().parents[1]
IMG = ROOT / "images"
for folder in ["architecture", "sequences", "spl", "planning"]:
    (IMG / folder).mkdir(parents=True, exist_ok=True)
for folder in ["architecture", "sequences", "spl"]:
    (ROOT / "models" / folder).mkdir(parents=True, exist_ok=True)

INK = "#193b3b"
TEAL = "#147d72"
LIGHT = "#e7f4f0"
MUTED = "#637c78"
CORAL = "#b94e49"
AMBER = "#fff3dc"
GREY = "#f5f8f7"
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 10})


def canvas(title, subtitle, w=16, h=9):
    fig, ax = plt.subplots(figsize=(w, h))
    ax.set_xlim(0, w)
    ax.set_ylim(0, h)
    ax.axis("off")
    ax.text(0.35, h - 0.42, title, fontsize=17, fontweight="bold", color=INK, va="top")
    ax.text(0.35, h - 0.82, subtitle, fontsize=9.5, color=MUTED, va="top")
    return fig, ax


def save(fig, group, name):
    fig.savefig(IMG / group / f"{name}.png", dpi=170, bbox_inches="tight", facecolor="white")
    plt.close(fig)


def box(ax, x, y, w, h, title, body="", fill="white", stereo="«block»", size=9, edge=INK):
    patch = FancyBboxPatch((x, y), w, h, boxstyle="square,pad=0", facecolor=fill, edgecolor=edge, linewidth=1.25)
    ax.add_patch(patch)
    heading = f"{stereo}\n{title}" if stereo else title
    if body:
        ax.text(x + w / 2, y + h * 0.69, heading, ha="center", va="center", fontsize=size, color=INK, fontweight="bold")
        ax.plot([x, x + w], [y + h * 0.47, y + h * 0.47], color=edge, linewidth=0.8)
        ax.text(x + w / 2, y + h * 0.23, textwrap.fill(body, max(18, int(w * 13))), ha="center", va="center", fontsize=size - 1, color=MUTED)
    else:
        ax.text(x + w / 2, y + h / 2, heading, ha="center", va="center", fontsize=size, color=INK, fontweight="bold")
    return patch


def arrow(ax, start, end, label="", dashed=False, color=INK, both=False, size=8):
    style = "<|-|>" if both else "-|>"
    patch = FancyArrowPatch(start, end, arrowstyle=style, mutation_scale=12, linewidth=1.15, color=color, linestyle="--" if dashed else "-", shrinkA=2, shrinkB=2)
    ax.add_patch(patch)
    if label:
        x = (start[0] + end[0]) / 2
        y = (start[1] + end[1]) / 2 + 0.14
        ax.text(x, y, textwrap.fill(label, 32), ha="center", va="bottom", fontsize=size, color=MUTED, bbox=dict(facecolor="white", edgecolor="none", pad=0.6))


def actor(ax, x, y, name, scale=1):
    ax.add_patch(Circle((x, y + 0.58 * scale), 0.14 * scale, fill=False, edgecolor=INK, linewidth=1.3))
    ax.plot([x, x], [y + 0.44 * scale, y], color=INK, linewidth=1.3)
    ax.plot([x - 0.25 * scale, x + 0.25 * scale], [y + 0.29 * scale, y + 0.29 * scale], color=INK, linewidth=1.3)
    ax.plot([x, x - 0.22 * scale], [y, y - 0.35 * scale], color=INK, linewidth=1.3)
    ax.plot([x, x + 0.22 * scale], [y, y - 0.35 * scale], color=INK, linewidth=1.3)
    ax.text(x, y - 0.52 * scale, textwrap.fill(name, 19), ha="center", va="top", fontsize=9, color=INK)


def note(ax, text, y=0.28):
    ax.text(0.45, y, text, fontsize=8.7, color=MUTED, va="bottom")


# Contexto BDD
fig, ax = canvas("BDD de contexto do Cuida+", "O sistema é representado como uma caixa negra e ligado aos intervenientes e sistemas externos.")
box(ax, 5.5, 3.25, 5, 2.15, "Cuida+", "F01 a F06, F08 e F11\nInterface, controlo, domínio e persistência", LIGHT, size=12)
actor(ax, 1.7, 5.8, "Idoso")
actor(ax, 1.7, 2.45, "Familiar ou cuidador")
actor(ax, 13.9, 6.5, "Profissional de saúde")
actor(ax, 13.9, 3.9, "Serviço de emergência")
actor(ax, 4.0, 1.4, "Wearable")
actor(ax, 8.0, 1.4, "Sensores e atuadores")
actor(ax, 12.0, 1.4, "Dispensador")
arrow(ax, (2.1, 5.7), (5.5, 4.85), "consulta e responde")
arrow(ax, (2.1, 2.65), (5.5, 3.75), "acompanha e gere")
arrow(ax, (13.5, 6.25), (10.5, 4.9), "consulta sinais")
arrow(ax, (13.5, 4.0), (10.5, 4.15), "pedido e referência")
arrow(ax, (4.15, 1.9), (6.2, 3.25), "quedas e sinais vitais")
arrow(ax, (8.0, 1.9), (8.0, 3.25), "eventos e comandos")
arrow(ax, (11.85, 1.9), (9.7, 3.25), "doses e stock")
note(ax, "As fronteiras físicas e externas são representadas por adaptadores. No protótipo, essas integrações são simuladas.")
save(fig, "architecture", "01-contexto-bdd")

# Casos de uso
fig, ax = canvas("Diagrama de casos de uso", "Vista funcional das oito funcionalidades implementadas no Sprint 2.")
ax.add_patch(Rectangle((3.25, 0.7), 9.5, 7.25, fill=False, edgecolor=INK, linewidth=1.3))
ax.text(8, 7.68, "Cuida+", ha="center", fontsize=12, fontweight="bold", color=INK)
actor(ax, 1.25, 5.8, "Idoso")
actor(ax, 1.25, 2.35, "Familiar ou cuidador")
actor(ax, 14.35, 5.8, "Dispositivos físicos")
actor(ax, 14.35, 2.35, "Serviço de emergência")
use_cases = [
    (5.3, 6.65, "F01 Registar conta"), (9.9, 6.65, "F02 Adicionar contactos"),
    (5.3, 5.25, "F03 Detetar queda"), (9.9, 5.25, "F04 Monitorizar tensão"),
    (5.3, 3.85, "F05 Gerir medicação"), (9.9, 3.85, "F06 Prevenir acidentes"),
    (5.3, 2.45, "F08 Monitorizar sinais vitais"), (9.9, 2.45, "F11 Comunicar emergência"),
]
for x, y, label in use_cases:
    ax.add_patch(Ellipse((x, y), 3.55, 0.8, facecolor=GREY, edgecolor=TEAL, linewidth=1.2))
    ax.text(x, y, label, ha="center", va="center", fontsize=8.7, color=INK)
def association(start, end):
    ax.plot([start[0], end[0]], [start[1], end[1]], color=MUTED, linewidth=0.85)

for y in [6.65, 5.25, 3.85, 2.45]:
    association((1.55, 5.75), (3.55, y))
association((1.55, 5.75), (8.15, 5.25))
for end in [(8.15, 6.65), (3.55, 5.25), (8.15, 5.25), (3.55, 3.85), (8.15, 2.45)]:
    association((1.6, 2.55), end)
for end in [(7.05, 5.25), (7.05, 3.85), (7.05, 2.45), (11.65, 3.85)]:
    association((13.95, 5.65), end)
association((13.95, 2.45), (11.65, 2.45))
note(ax, "Os dispositivos participam através de eventos e comandos. O serviço de emergência recebe apenas os dados autorizados.")
save(fig, "architecture", "02-casos-uso")

# Vista lógica
fig, ax = canvas("Diagrama de blocos da vista lógica", "Decomposição por funcionalidade em objetos de interface, controlo e domínio.", 18, 10)
features = [
    ("F01", "Perfil", "ProfileController", "Elder"),
    ("F02", "Contactos", "ContactController", "FamilyContact"),
    ("F03", "Quedas", "FallController", "FallIncident"),
    ("F04", "Tensão", "ReadingController", "BloodReading"),
    ("F05", "Medicação", "MedicationController", "Medication e Dose"),
    ("F06", "Segurança", "SafetyController", "SafetyIncident"),
    ("F08", "Sinais vitais", "VitalsController", "VitalReading"),
    ("F11", "Emergência", "EmergencyController", "EmergencyRequest"),
]
for i, (fid, ui, controller, domain) in enumerate(features):
    x = 0.4 + i * 2.18
    box(ax, x, 7.25, 1.92, 1.25, f"{fid} {ui}", "React + TypeScript", LIGHT, "«interface»", 7.6)
    box(ax, x, 4.95, 1.92, 1.25, controller, "valida pedido HTTP", "white", "«control»", 7.1)
    box(ax, x, 2.65, 1.92, 1.25, domain, "regras e estado", GREY, "«domain»", 7.1)
    arrow(ax, (x + 0.96, 7.25), (x + 0.96, 6.2), "JSON")
    arrow(ax, (x + 0.96, 4.95), (x + 0.96, 3.9), "operação")
    arrow(ax, (x + 0.96, 2.65), (x + 0.96, 1.85), "", color=MUTED)
box(ax, 4.5, 0.65, 9, 1.2, "JsonStore", "Estado consistente, validações e escrita atómica", "#edf3f2", "«repository»", 10)
ax.text(0.45, 8.95, "Interface", color=TEAL, fontweight="bold", fontsize=10)
ax.text(0.45, 6.65, "Controlo", color=TEAL, fontweight="bold", fontsize=10)
ax.text(0.45, 4.35, "Domínio", color=TEAL, fontweight="bold", fontsize=10)
note(ax, "A configuração Casa ou Instituição controla a apresentação das opções F08 e F11 sem duplicar os restantes componentes.", 0.18)
save(fig, "architecture", "03-vista-logica")

# BDD de subsistemas
fig, ax = canvas("BDD da vista de desenvolvimento", "Organização do sistema em subsistemas e respetivas responsabilidades.")
box(ax, 5.5, 6.5, 5, 1.15, "Cuida+", "Sistema do Sprint 2", LIGHT, size=11)
subsystems = [
    (0.45, "Interface e acesso", "Páginas React\nNavegação e configuração\nCliente HTTP"),
    (4.45, "Acompanhamento", "F01, F02, F04 e F05\nServiços de domínio\nValidações"),
    (8.45, "Segurança e monitorização", "F03, F06 e F08\nEventos e anomalias\nAdaptadores físicos"),
    (12.45, "Integração e infraestrutura", "F11 e notificações\nPersistência JSON\nServiço externo"),
]
diamond = Polygon([[8, 6.55], [8.13, 6.4], [8, 6.25], [7.87, 6.4]], closed=True, facecolor=INK, edgecolor=INK)
ax.add_patch(diamond)
ax.plot([8, 8], [6.25, 6.0], color=INK, linewidth=1.15)
ax.plot([1.95, 13.95], [6.0, 6.0], color=INK, linewidth=1.15)
for x, title, body in subsystems:
    ax.plot([x + 1.5, x + 1.5], [6.0, 5.25], color=INK, linewidth=1.15)
    box(ax, x, 3.0, 3.1, 2.25, title, body, GREY, size=9)
note(ax, "As dependências entre subsistemas atravessam interfaces HTTP, repositórios e adaptadores, reduzindo o acoplamento direto.")
save(fig, "architecture", "04-subsistemas-bdd")


def ibd(name, title, parts, connections, footnote):
    fig, ax = canvas(title, "IBD com partes internas, interfaces e ligações entre componentes.")
    positions = [(0.65, 4.9), (4.65, 4.9), (8.65, 4.9), (12.45, 4.9), (2.7, 1.75), (6.7, 1.75), (10.7, 1.75)]
    coords = {}
    for index, (pid, typ, body) in enumerate(parts):
        x, y = positions[index]
        coords[pid] = (x + 1.4, y + 0.85)
        box(ax, x, y, 2.8, 1.7, f"{pid}: {typ}", body, LIGHT if index == 0 else GREY, "«part»", 8.2)
        ax.add_patch(Rectangle((x + 2.68, y + 0.73), 0.22, 0.22, facecolor="white", edgecolor=TEAL, linewidth=1))
    def edge_point(source, target, outgoing=True):
        sx, sy = coords[source]
        tx, ty = coords[target]
        dx, dy = tx - sx, ty - sy
        if abs(dx) > abs(dy):
            return (sx + (1.4 if dx > 0 else -1.4) * (1 if outgoing else -1), sy)
        return (sx, sy + (0.85 if dy > 0 else -0.85) * (1 if outgoing else -1))

    for source, target, label, dashed in connections:
        start = edge_point(source, target, True)
        end = edge_point(target, source, True)
        arrow(ax, start, end, label, dashed=dashed, size=7.5)
    note(ax, footnote)
    save(fig, "architecture", name)


ibd(
    "05-ibd-interface", "IBD do subsistema Interface e acesso",
    [("ui", "ReactUI", "dez vistas e formulários"), ("client", "RestClient", "fetch e JSON"), ("api", "ExpressAPI", "rotas e validação"), ("cfg", "ConfigurationService", "Casa ou Instituição"), ("state", "StateView", "estado partilhado")],
    [("ui", "client", "ação do utilizador", False), ("client", "api", "HTTP e JSON", False), ("api", "cfg", "ler ou alterar", False), ("cfg", "state", "configuração", False), ("state", "ui", "opções visíveis", True)],
    "A interface não acede diretamente ao ficheiro de dados. Todas as alterações passam pela API."
)
ibd(
    "06-ibd-acompanhamento", "IBD do subsistema Acompanhamento",
    [("api", "CareAPI", "F01, F02, F04 e F05"), ("profile", "ProfileService", "perfil do idoso"), ("health", "HealthService", "tensão e histórico"), ("med", "MedicationService", "stock e doses"), ("store", "JsonStore", "persistência local"), ("notify", "NotificationAdapter", "omissão simulada")],
    [("api", "profile", "F01 e F02", False), ("api", "health", "F04", False), ("api", "med", "F05", False), ("profile", "store", "guardar", False), ("health", "store", "guardar", False), ("med", "store", "registar", False), ("med", "notify", "dose omitida", False)],
    "O serviço de medicação impede doses pendentes duplicadas e desconta stock antes de registar a libertação."
)
ibd(
    "07-ibd-seguranca", "IBD do subsistema Segurança e monitorização",
    [("events", "EventAPI", "F03, F06 e F08"), ("fall", "FallService", "alerta e resolução"), ("safety", "SafetyService", "gás, fumo e ações"), ("vitals", "VitalsService", "limites e anomalias"), ("devices", "DeviceAdapters", "wearable e sensores"), ("store", "JsonStore", "incidentes e leituras"), ("notify", "NotificationAdapter", "avisos simulados")],
    [("devices", "events", "evento", False), ("events", "fall", "queda", False), ("events", "safety", "risco", False), ("events", "vitals", "leitura", False), ("fall", "store", "registar", False), ("safety", "store", "registar", False), ("vitals", "store", "registar", False), ("fall", "notify", "contactos", False), ("safety", "notify", "cuidador", False)],
    "Os adaptadores físicos têm uma fronteira explícita. No protótipo, os eventos são criados por controlos de simulação."
)
ibd(
    "08-ibd-integracao", "IBD do subsistema Integração e infraestrutura",
    [("api", "EmergencyAPI", "F11"), ("service", "EmergencyService", "consentimento e motivo"), ("privacy", "DataMinimizer", "nome, condições e localização"), ("adapter", "EmergencyAdapter", "referência e resposta"), ("store", "JsonStore", "pedido e reconciliação"), ("external", "ExternalService", "fronteira externa simulada")],
    [("api", "service", "pedido", False), ("service", "privacy", "selecionar dados", False), ("privacy", "adapter", "dados mínimos", False), ("adapter", "external", "envio simulado", True), ("service", "store", "guardar referência", False), ("external", "store", "confirmação", True)],
    "O adaptador permite substituir a simulação por um serviço real sem alterar o formato do pedido no domínio."
)

# Deployment BDD
fig, ax = canvas("BDD da vista de deployment", "Alocação dos subsistemas a máquinas, servidor e fronteiras externas.")
nodes = [
    (0.45, 4.2, "Dispositivo do utilizador", "Browser\nInterface React", "«device»"),
    (4.45, 4.2, "Servidor local Cuida+", "Node.js e Express\nJsonStore", "«server»"),
    (8.45, 4.2, "Dispositivos físicos", "Wearable\nDispensador e sensores", "«device»"),
    (12.45, 4.2, "Servidor de emergência", "Serviço externo\nReferência de pedido", "«server»"),
]
for x, y, title, body, stereo in nodes:
    box(ax, x, y, 3.1, 2.45, title, body, GREY, stereo, 9)
box(ax, 1.0, 1.35, 3.1, 1.25, "Interface e acesso", "alocado ao browser e à API", LIGHT, "«subsystem»", 8)
box(ax, 4.95, 1.35, 3.1, 1.25, "Domínio e persistência", "alocados ao servidor local", LIGHT, "«subsystem»", 8)
box(ax, 8.95, 1.35, 3.1, 1.25, "Adaptadores físicos", "ligação prevista aos dispositivos", LIGHT, "«subsystem»", 8)
box(ax, 12.95, 1.35, 2.6, 1.25, "EmergencyAdapter", "ligação prevista ao serviço", LIGHT, "«subsystem»", 8)
for x in [2.0, 6.0, 10.0, 13.9]:
    arrow(ax, (x, 2.6), (x, 4.2), "«allocate»", dashed=True)
note(ax, "A execução académica usa um servidor local. As máquinas físicas e o servidor externo representam a arquitetura prevista.")
save(fig, "architecture", "09-deployment-bdd")

# Deployment IBD
fig, ax = canvas("IBD da vista de deployment", "Ligações de comunicação entre máquinas e respetivos protocolos.")
box(ax, 0.65, 3.65, 3.0, 2.0, "browser: Client", "HTML, CSS e TypeScript", LIGHT, "«part»", 9)
box(ax, 5.0, 3.65, 3.0, 2.0, "host: LocalServer", "Vite, Express e JSON", LIGHT, "«part»", 9)
box(ax, 9.35, 3.65, 2.75, 2.0, "devices: CPS", "Sensores e atuadores", GREY, "«part»", 9)
box(ax, 13.0, 3.65, 2.5, 2.0, "ems: External", "Serviço simulado", GREY, "«part»", 9)
arrow(ax, (3.65, 4.65), (5.0, 4.65), "HTTP e JSON", both=True)
arrow(ax, (8.0, 4.65), (9.35, 4.65), "adaptadores simulados", dashed=True, both=True)
arrow(ax, (12.1, 4.65), (13.0, 4.65), "HTTPS previsto", dashed=True, both=True)
box(ax, 5.0, 1.1, 3.0, 1.25, "file: db.json", "escrita atómica local", GREY, "«artifact»", 8.5)
arrow(ax, (6.5, 3.65), (6.5, 2.35), "leitura e escrita", both=True)
note(ax, "As linhas tracejadas indicam integrações simuladas no protótipo. Não existe comunicação real com equipamentos ou emergência.")
save(fig, "architecture", "10-deployment-ibd")


# Diagramas de sequência
def sequence(name, title, participants, messages, footnote):
    width = max(16, len(participants) * 2.25)
    height = max(9, len(messages) * 0.52 + 2.8)
    fig, ax = canvas(title, "Diagrama de sequência da vista de processo.", width, height)
    xs = np.linspace(1.2, width - 1.2, len(participants))
    top = height - 1.55
    bottom = 0.85
    for x, participant in zip(xs, participants):
        box(ax, x - 0.85, top, 1.7, 0.72, participant, "", LIGHT, "", 8)
        ax.plot([x, x], [top, bottom], color="#8aa09c", linestyle="--", linewidth=1)
    start_y = top - 0.55
    for index, message in enumerate(messages):
        source, target, label = message[:3]
        dashed = len(message) > 3 and message[3] == "return"
        y = start_y - index * 0.52
        x1 = xs[participants.index(source)]
        x2 = xs[participants.index(target)]
        if source == target:
            arrow(ax, (x1, y), (x1 + 0.5, y - 0.2), label, dashed=dashed, size=7.3)
        else:
            arrow(ax, (x1, y), (x2, y), label, dashed=dashed, size=7.3)
            ax.add_patch(Rectangle((x2 - 0.055, y - 0.19), 0.11, 0.38, facecolor="#c4ddd6", edgecolor=TEAL, linewidth=0.6))
    note(ax, footnote, 0.25)
    save(fig, "sequences", name)


sequence(
    "01-f05-medicacao", "Sequência F05: Gestão de medicação",
    ["Cuidador", "UI", "API", "Medicação", "Store", "Dispensador", "Notificação"],
    [
        ("Cuidador", "UI", "Libertar dose"), ("UI", "API", "POST dispense"), ("API", "Medicação", "Validar stock e dose pendente"),
        ("Medicação", "Dispensador", "Libertar dose simulada"), ("Medicação", "Store", "Descontar stock e guardar pendente"),
        ("Store", "UI", "Dose por recolher", "return"), ("Cuidador", "UI", "Confirmar recolha ou omissão"),
        ("UI", "API", "POST resolve"), ("API", "Store", "Registar taken ou missed"),
        ("API", "Notificação", "Se omitted: avisar contactos"), ("API", "UI", "Estado atualizado", "return"),
    ],
    "Caminhos alternativos: stock vazio ou dose duplicada originam erro. A omissão cria notificações familiares simuladas."
)
sequence(
    "02-f06-seguranca", "Sequência F06: Prevenção de acidentes domésticos",
    ["Sensor", "API", "Segurança", "Atuadores", "Store", "Notificação", "Cuidador"],
    [
        ("Sensor", "API", "Evento de gás ou fumo"), ("API", "Segurança", "Validar e classificar risco"),
        ("Segurança", "Atuadores", "Fechar válvula e desligar fogão"), ("Atuadores", "Segurança", "Estado seguro", "return"),
        ("Segurança", "Store", "Guardar incidente e ações"), ("Segurança", "Notificação", "Avisar cuidador, simulação"),
        ("Store", "Cuidador", "Apresentar incidente ativo", "return"), ("Cuidador", "API", "Confirmar local seguro"),
        ("API", "Store", "Resolver incidente e normalizar sensores"), ("API", "Cuidador", "Incidente resolvido", "return"),
    ],
    "Se já existir um incidente ativo, o novo evento é rejeitado. O corte dos equipamentos é simulado no protótipo."
)
sequence(
    "03-f08-sinais-vitais", "Sequência F08: Monitorização de sinais vitais",
    ["Wearable", "UI", "API", "Sinais vitais", "Store", "Profissional"],
    [
        ("Wearable", "UI", "Sincronizar leitura simulada"), ("UI", "API", "POST vitals"),
        ("API", "Sinais vitais", "Validar frequência, SpO2 e temperatura"), ("Sinais vitais", "Sinais vitais", "Comparar limites"),
        ("Sinais vitais", "Store", "Guardar leitura e indicador de anomalia"), ("Store", "UI", "Histórico atualizado", "return"),
        ("UI", "Profissional", "Apresentar valores e estado"), ("Profissional", "UI", "Consultar leitura assinalada"),
    ],
    "Uma anomalia fica assinalada no painel. Este fluxo não envia automaticamente um pedido de emergência."
)
sequence(
    "04-f11-emergencia", "Sequência F11: Integração com serviço de emergência",
    ["Cuidador", "UI", "API", "Emergência", "Privacidade", "Adaptador", "Store"],
    [
        ("Cuidador", "UI", "Motivo, queda e consentimento"), ("UI", "API", "POST emergencies"),
        ("API", "Emergência", "Validar consentimento e pedido pendente"), ("Emergência", "Privacidade", "Selecionar dados mínimos"),
        ("Privacidade", "Adaptador", "Nome, condições e localização"), ("Adaptador", "Emergência", "Referência EMS simulada", "return"),
        ("Emergência", "Store", "Guardar pedido enviado"), ("Store", "UI", "Referência e estado", "return"),
        ("Cuidador", "UI", "Simular resposta externa"), ("UI", "API", "POST acknowledge"),
        ("API", "Store", "Associar confirmação ao mesmo pedido"), ("API", "UI", "Equipa atribuída", "return"),
    ],
    "Sem consentimento, o pedido é rejeitado. Notas, contactos e histórico de medições não são partilhados."
)

# Modelo de variabilidade SPL
fig, ax = canvas("Modelo de variabilidade da linha de produto Cuida+", "As 12 funcionalidades iniciais e duas novas opções, com distinção entre núcleo comum e variabilidades.", 18, 10)
box(ax, 6.75, 8.0, 4.5, 0.9, "Cuida+ SPL", "", LIGHT, "«feature»", 11)
box(ax, 1.0, 6.55, 6.4, 0.8, "Núcleo comum obrigatório", "", GREY, "«feature group»", 9)
box(ax, 10.2, 6.55, 6.8, 0.8, "Funcionalidades opcionais", "", GREY, "«feature group»", 9)
arrow(ax, (9, 8.0), (4.2, 7.35), "")
arrow(ax, (9, 8.0), (13.6, 7.35), "")
common = [("F01", "Conta do idoso"), ("F02", "Contactos familiares"), ("F03", "Deteção de quedas"), ("F04", "Tensão arterial")]
optional = [
    ("F05", "Gestão de medicação"), ("F06", "Segurança doméstica"), ("F07", "Conforto ambiental"),
    ("F08", "Sinais vitais"), ("F09", "Prevenção de úlceras"), ("F10", "Vigilância de deambulação"),
    ("F11", "Serviço de emergência"), ("F12", "Integração com farmácia"), ("F13", "Lembretes de consultas, nova"),
    ("F14", "Relatórios de bem-estar, nova"),
]
for i, (fid, label) in enumerate(common):
    y = 5.65 - i * 1.15
    box(ax, 1.25, y, 4.6, 0.72, f"{fid} {label}", "", "#eef6f3", "«mandatory»", 8.3)
    ax.plot([4.2, 4.2], [y + 0.72, 6.55], color=MUTED, linewidth=0.8)
    ax.plot([4.2, 5.85], [y + 0.36, y + 0.36], color=MUTED, linewidth=0.8)
    ax.add_patch(Circle((5.85, y + 0.36), 0.07, facecolor=INK, edgecolor=INK))
for i, (fid, label) in enumerate(optional):
    col = i // 5
    row = i % 5
    x = 8.2 + col * 4.75
    y = 5.65 - row * 1.15
    box(ax, x, y, 4.25, 0.72, f"{fid} {label}", "", AMBER if fid in ("F13", "F14") else "white", "«optional»", 7.8)
    ax.plot([x + 2.1, x + 2.1], [y + 0.72, 6.55], color=MUTED, linewidth=0.8)
    ax.add_patch(Circle((x + 2.1, y + 0.36), 0.07, facecolor="white", edgecolor=INK))
ax.text(0.8, 0.65, "Restrições: F11 requer F01. F12 requer F05. F14 requer F04. F08 e F11 estão ativas apenas na configuração Instituição.", fontsize=9, color=INK)
ax.text(0.8, 0.25, "F07, F09, F10, F12, F13 e F14 pertencem ao modelo da linha de produto, mas não ao protótipo deste sprint.", fontsize=9, color=MUTED)
save(fig, "spl", "01-feature-model")

all_features = common + optional
configs = {
    "Casa": {"F01", "F02", "F03", "F04", "F05", "F06"},
    "Instituição": {"F01", "F02", "F03", "F04", "F05", "F06", "F08", "F11"},
}
for index, (config, selected) in enumerate(configs.items(), start=2):
    fig, ax = canvas(f"Configuração da aplicação Cuida+ {config}", "Seleção de funcionalidades da linha de produto.", 13, 9)
    ax.text(4.2, 7.75, "Funcionalidade", fontsize=10, fontweight="bold", color=INK)
    ax.text(10.1, 7.75, "Selecionada", fontsize=10, fontweight="bold", color=INK)
    for row, (fid, label) in enumerate(all_features):
        y = 7.25 - row * 0.47
        if row % 2 == 0:
            ax.add_patch(Rectangle((0.75, y - 0.25), 11.5, 0.45, facecolor=GREY, edgecolor="none"))
        ax.text(1.0, y, fid, fontsize=9, color=TEAL, fontweight="bold")
        ax.text(2.0, y, label, fontsize=9, color=INK)
        ax.text(10.5, y, "Sim" if fid in selected else "Não", fontsize=9, color=TEAL if fid in selected else MUTED, fontweight="bold")
    note(ax, f"A configuração {config} contém {len(selected)} funcionalidades implementadas. As restantes permanecem disponíveis no modelo para outras configurações.", 0.18)
    save(fig, "spl", f"0{index}-configuracao-{config.lower()}")

# Planeamento individual
planning = [
    ("T01", "Rever Sprint 1 e rastreabilidade", 0, 1, 4), ("T02", "Confirmar âmbito e RNFs", 0, 1, 3),
    ("T03", "Contexto, casos de uso e vista lógica", 1, 1, 8), ("T04", "Diagramas de sequência", 2, 1, 6),
    ("T05", "Desenvolvimento e deployment", 2, 2, 7), ("T06", "Justificar RNFs e padrões", 3, 1, 3),
    ("T07", "Implementar API das quatro novas funções", 1, 2, 8), ("T08", "Integrar interface e configurações", 3, 2, 8),
    ("T09", "Testar fluxos e capturar protótipo", 4, 1, 4), ("T10", "Modelo SPL e duas configurações", 4, 1, 4),
    ("T11", "Atualizar gráficos, relatório e entrega", 5, 1, 5),
]
fig, ax = plt.subplots(figsize=(15, 7.2))
days = ["30 nov", "1 dez", "2 dez", "3 dez", "4 dez", "5 dez"]
for i, (tid, name, start, duration, hours) in enumerate(planning):
    y = len(planning) - 1 - i
    ax.barh(y, duration, left=start, height=0.58, color=TEAL if tid not in ("T09", "T11") else "#4d8d83")
    ax.text(start + 0.06, y, f"{tid}  {hours} h", va="center", ha="left", color="white", fontsize=8, fontweight="bold")
ax.set_yticks(range(len(planning)), [item[1] for item in planning][::-1])
ax.set_xticks(np.arange(6) + 0.5, days)
ax.set_xlim(0, 6)
ax.set_xticks(np.arange(7), minor=True)
ax.grid(which="minor", axis="x", color="#dce7e4")
ax.set_axisbelow(True)
ax.set_title("Sprint 2: Diagrama de Gantt atualizado", loc="left", fontsize=16, pad=18, color=INK, fontweight="bold")
ax.spines[:].set_visible(False)
ax.tick_params(length=0, labelsize=9)
fig.tight_layout()
save(fig, "planning", "gantt-sprint-2")

fig, ax = plt.subplots(figsize=(11, 5.8))
x = np.arange(7)
ideal = np.linspace(60, 0, 7)
actual = [60, 56, 47, 35, 25, 12, 0]
ax.plot(x, ideal, "--o", label="Ideal", color="#879b97")
ax.plot(x, actual, "-o", label="Trabalho concluído", color=TEAL, linewidth=2.5)
ax.fill_between(x, actual, alpha=0.08, color=TEAL)
ax.set_xticks(x, ["Início", "30 nov", "1 dez", "2 dez", "3 dez", "4 dez", "5 dez"])
ax.set_ylabel("Trabalho restante, horas")
ax.set_ylim(0, 65)
ax.grid(axis="y", alpha=0.22)
ax.spines[["top", "right"]].set_visible(False)
ax.legend(frameon=False)
ax.set_title("Sprint 2: Burndown do trabalho individual", loc="left", fontsize=16, pad=16, color=INK, fontweight="bold")
for xi, yi in zip(x, actual):
    ax.annotate(f"{int(yi)} h", (xi, yi), xytext=(0, 9), textcoords="offset points", ha="center", fontsize=9)
fig.tight_layout()
save(fig, "planning", "burndown-sprint-2")

# Catálogos editáveis e rastreabilidade
architecture_source = """Cuida+ Sprint 2: catálogo da arquitetura

Bloco de sistema: Cuida+
Subsistemas: Interface e acesso; Acompanhamento; Segurança e monitorização; Integração e infraestrutura.

Interface e acesso
Partes: ReactUI, RestClient, ExpressAPI, ConfigurationService, StateView.
Ligações: ReactUI para RestClient; RestClient para ExpressAPI; ExpressAPI para ConfigurationService.

Acompanhamento
Partes: CareAPI, ProfileService, HealthService, MedicationService, JsonStore, NotificationAdapter.
Funções: F01, F02, F04 e F05.

Segurança e monitorização
Partes: EventAPI, FallService, SafetyService, VitalsService, DeviceAdapters, JsonStore, NotificationAdapter.
Funções: F03, F06 e F08.

Integração e infraestrutura
Partes: EmergencyAPI, EmergencyService, DataMinimizer, EmergencyAdapter, JsonStore, ExternalService.
Função: F11. Partilha mínima: nome, condições e localização.

Deployment
Dispositivo do utilizador: Browser com interface React.
Servidor local: Vite, Express e JsonStore.
Dispositivos físicos: Wearable, dispensador, sensores e atuadores através de adaptadores simulados.
Serviço externo: EmergencyAdapter com comunicação simulada no protótipo.

Padrões
Camadas: separação entre apresentação, API, domínio e infraestrutura.
MVC na apresentação: vistas React, controladores HTTP e modelo de estado.
Repository: JsonStore concentra persistência e escrita atómica.
Adapter: isola wearable, dispensador, sensores, notificações e serviço externo.
"""
(ROOT / "models" / "architecture" / "catalogo-arquitetura.txt").write_text(architecture_source, encoding="utf-8")

traceability = """Funcionalidade;Requisito;Caso de uso;Controlo;Domínio;Sequência;Teste
F01;RF01;Registar conta;ProfileController;Elder;Não exigida;atualiza o perfil e rejeita dados inválidos
F02;RF02;Adicionar contactos;ContactController;FamilyContact;Não exigida;adiciona contactos por prioridade e remove
F03;RF03;Detetar queda;FallController;FallIncident;Não exigida;deteta queda, notifica contactos e resolve
F04;RF04;Monitorizar tensão;ReadingController;BloodReading;Não exigida;regista medição válida e valida limites
F05;RF05;Gerir medicação;MedicationController;Medication e Dose;01-f05-medicacao;liberta medicação e impede dose duplicada
F06;RF06;Prevenir acidentes;SafetyController;SafetyIncident;02-f06-seguranca;deteta risco e executa ações
F08;RF08;Monitorizar sinais vitais;VitalsController;VitalReading;03-f08-sinais-vitais;regista sinais vitais e assinala anomalia
F11;RF11;Comunicar emergência;EmergencyController;EmergencyRequest;04-f11-emergencia;partilha mínimos e reconcilia resposta
"""
(ROOT / "models" / "architecture" / "rastreabilidade.csv").write_text(traceability, encoding="utf-8")

spl_source = """Cuida+ SPL
Obrigatórias: F01, F02, F03, F04.
Opcionais: F05, F06, F07, F08, F09, F10, F11, F12, F13, F14.
Novas funcionalidades: F13 Lembretes de consultas; F14 Relatórios de bem-estar.
Restrições: F11 requer F01; F12 requer F05; F14 requer F04.
Configuração Casa: F01, F02, F03, F04, F05, F06.
Configuração Instituição: F01, F02, F03, F04, F05, F06, F08, F11.
Fora do protótipo: F07, F09, F10, F12, F13, F14.
"""
(ROOT / "models" / "spl" / "feature-model.txt").write_text(spl_source, encoding="utf-8")

requirements = (ROOT / "models" / "sysml" / "cuida-mais-requisitos.sysml").read_text(encoding="utf-8")
requirements = requirements.replace("package CuidaMais_Sprint1", "package CuidaMais_Sprint2")
requirements = requirements.replace("Cifragem, controlo de acesso, consentimento e minimização de dados.", "Controlo de acesso, consentimento, minimização de dados e proteção do armazenamento. No protótipo, a partilha externa exige consentimento.")
requirements = requirements.replace("Serviço local de alertas disponível 99,5% e recuperação automática.", "Serviço local de alertas disponível 99,5% e recuperação automática. No protótipo, a escrita atómica evita ficheiros parcialmente gravados.")
requirements = requirements.replace("Alerta local em ≤ 2 s no percentil 95; registo de medições em ≤ 1 s.", "Alerta local em ≤ 2 s no percentil 95 e registo de medições em ≤ 1 s. No protótipo, as respostas locais são síncronas e sem chamadas externas reais.")
(ROOT / "models" / "sysml" / "cuida-mais-requisitos-sprint-2.sysml").write_text(requirements, encoding="utf-8")

print("Diagramas do Sprint 2 criados:")
for group in ["architecture", "sequences", "spl", "planning"]:
    print(group, len(list((IMG / group).glob("*.png"))))
