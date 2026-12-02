/* =============================================================
   HemoLink – js/script.js
   Seções:
    1. Dados e regras                     8. Início e histórico de doações
    2. Utilitários                        9. Agenda e calendário
    3. Estado                            10. Checklist "Posso doar?"
    4. Tema                              11. Perfil e compatibilidade
    5. Autenticação                      12. Campanhas, apoio ao deslocamento e patrocínio
    6. Navegação e tela inicial          13. Conquistas e aprendizado
    7. Doações e lembrete                14. Inicialização
   ============================================================= */


/* =============================================================
   1. DADOS E REGRAS
   ============================================================= */

// M = masculino, F = feminino
const DONATION_INTERVAL_DAYS = { M: 60,  F: 90 };   // intervalo mínimo entre doações (dias)
const DAY_MS = 24 * 60 * 60 * 1000;

const STORAGE_KEYS = {
  users:   "hb_users",
  session: "hb_session",
  theme:   "hb_theme"
};


// Limite de doações em 12 meses
const ANNUAL_LIMIT = { M: 4, F: 3 };

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

// Compatibilidade de concentrado de hemácias: para quem doa / de quem recebe
const BLOOD_COMPAT = {
  "O-":  { give: BLOOD_TYPES,                       get: ["O-"] },
  "O+":  { give: ["O+", "A+", "B+", "AB+"],         get: ["O-", "O+"] },
  "A-":  { give: ["A-", "A+", "AB-", "AB+"],        get: ["A-", "O-"] },
  "A+":  { give: ["A+", "AB+"],                     get: ["A+", "A-", "O+", "O-"] },
  "B-":  { give: ["B-", "B+", "AB-", "AB+"],        get: ["B-", "O-"] },
  "B+":  { give: ["B+", "AB+"],                     get: ["B+", "B-", "O+", "O-"] },
  "AB-": { give: ["AB-", "AB+"],                    get: ["AB-", "A-", "B-", "O-"] },
  "AB+": { give: ["AB+"],                           get: BLOOD_TYPES }
};

// Checklist "Posso doar?" – regras gerais do Ministério da Saúde.
// Os prazos podem variar entre hemocentros; a triagem clínica decide.
const CHECKLIST = {
  basic: [
    { id: "b1", text: "Tenho entre 16 e 69 anos (menores de 18 com autorização dos responsáveis; a 1ª doação precisa ser antes dos 60)" },
    { id: "b2", text: "Peso mais de 50 kg" },
    { id: "b3", text: "Estou me sentindo bem e com saúde hoje" },
    { id: "b4", text: "Estou descansado(a) e dormi bem" },
    { id: "b5", text: "Estou alimentado(a) e hidratado(a), sem refeição gordurosa nas últimas 3 horas" },
    { id: "b6", text: "Tenho um documento oficial com foto" }
  ],
  temp: [
    { id: "t1",  text: "Gripe, resfriado, febre ou diarreia recente",                      wait: "Aguardar 7 dias depois que os sintomas passarem" },
    { id: "t2",  text: "Bebi álcool nas últimas 12 horas",                                  wait: "Aguardar 12 horas" },
    { id: "t3",  text: "Fumei nas últimas 2 horas",                                         wait: "Aguardar 2 horas" },
    { id: "t4",  text: "Estou grávida",                                                     wait: "Durante toda a gravidez" },
    { id: "t5",  text: "Tive bebê recentemente",                                            wait: "90 dias após parto normal ou 180 dias após cesariana" },
    { id: "t6",  text: "Estou amamentando um bebê com menos de 12 meses",                   wait: "Até o bebê completar 12 meses" },
    { id: "t7",  text: "Fiz tatuagem, maquiagem definitiva ou piercing recentemente",       wait: "6 a 12 meses, conforme o serviço" },
    { id: "t8",  text: "Extraí dente ou fiz tratamento de canal na última semana",          wait: "Aguardar 7 dias" },
    { id: "t9",  text: "Fiz endoscopia ou colonoscopia nos últimos 6 meses",                wait: "Aguardar 6 meses" },
    { id: "t10", text: "Fiz cirurgia de médio ou grande porte nos últimos 6 meses",         wait: "Cerca de 6 meses (varia conforme a cirurgia)" },
    { id: "t11", text: "Tomei vacina recentemente",                                         wait: "Gripe: 48 h · febre amarela e dengue: cerca de 4 semanas · outras: informe na triagem" },
    { id: "t12", text: "Tive dengue, zika ou chikungunya",                                  wait: "30 dias após a cura (dengue hemorrágica: 6 meses)" },
    { id: "t13", text: "Estive em área de malária nos últimos 12 meses",                    wait: "12 meses após o retorno" },
    { id: "t14", text: "Recebi transfusão de sangue no último ano",                         wait: "Aguardar 12 meses" },
    { id: "t15", text: "Tive situação de risco para infecção sexualmente transmissível",    wait: "Aguardar 12 meses" }
  ],
  definitive: [
    { id: "f1", text: "Hepatite após os 11 anos de idade" },
    { id: "f2", text: "HIV/AIDS" },
    { id: "f3", text: "Doença de Chagas" },
    { id: "f4", text: "HTLV (I ou II)" },
    { id: "f5", text: "Câncer (na maioria dos casos)" },
    { id: "f6", text: "Problema de coagulação do sangue" },
    { id: "f7", text: "Diabetes com complicações vasculares ou uso de insulina" },
    { id: "f8", text: "Uso de drogas injetáveis ilícitas" },
    { id: "f9", text: "Mal de Parkinson ou outra doença crônica grave (o médico da triagem avalia cada caso)" }
  ]
};


// Conquistas simbólicas. Cada uma tem um critério claro e é pessoal:
// não vale prêmio, desconto ou vantagem, e não existe ranking.
const ACHIEVEMENTS = [
  { id: "first",   icon: "drop",  title: "Primeira doação",       rule: "Ter a primeira doação de sangue confirmada.",                         test: s => s.donations >= 1 },
  { id: "five",    icon: "drop",  title: "5 doações",             rule: "Ter 5 doações confirmadas.",                                           test: s => s.donations >= 5 },
  { id: "ten",     icon: "star",  title: "10 doações",            rule: "Ter 10 doações confirmadas.",                                          test: s => s.donations >= 10 },
  { id: "regular", icon: "calendar",   title: "Doador(a) regular",     rule: "Fazer 3 doações confirmadas em um período de 12 meses.",               test: s => s.last12 >= 3 },
  { id: "ontime",  icon: "check", title: "Voltou no prazo",       rule: "Doar de novo em até 30 dias depois de liberado(a) para doar.",         test: s => s.onTime },
  { id: "planner", icon: "calendar",   title: "Planejador(a)",         rule: "Agendar uma doação no calendário.",                                    test: s => s.planned },
  { id: "ready",   icon: "check", title: "Preparado(a)",          rule: "Completar o checklist \"Posso doar?\" sem nenhum impedimento.",       test: s => s.ready },
  { id: "profile", icon: "heart", title: "Perfil completo",       rule: "Preencher tipo sanguíneo, nascimento e peso no perfil.",               test: s => s.profileDone },
  { id: "quiz",    icon: "star",  title: "Sabe tudo de doação",   rule: "Acertar pelo menos 4 de 5 perguntas no quiz Mitos e verdades.",        test: s => s.quizBest >= 4 }
];

// Quiz "Mitos e verdades" (a: true = verdade, false = mito)
const QUIZ = [
  { q: "Quem tem tatuagem nunca mais pode doar sangue.", a: false,
    why: "É mito. Depois de uma tatuagem é preciso esperar um tempo (de 6 a 12 meses, conforme o serviço), e depois a doação é liberada." },
  { q: "Para doar sangue, o ideal é ir em jejum.", a: false,
    why: "É mito. Você deve estar alimentado e hidratado. Só evite refeições gordurosas nas 3 horas antes." },
  { q: "O corpo repõe o líquido (plasma) doado em cerca de 24 a 48 horas.", a: true,
    why: "É verdade. As células do sangue levam algumas semanas para se recompor, por isso existe um intervalo entre as doações." },
  { q: "Uma única doação pode ajudar até 4 pessoas.", a: true,
    why: "É verdade. O sangue é separado em componentes (como hemácias, plasma e plaquetas) que podem beneficiar pacientes diferentes." },
  { q: "Doar sangue pode transmitir doenças para quem doa.", a: false,
    why: "É mito. Todo o material da coleta é estéril, descartável e usado uma única vez." }
];

// Campanhas de conscientização.
// Para exibir um apoiador: sponsor: { name: "Nome do apoiador", note: "Apoia a divulgação desta campanha" }
const CAMPAIGNS = [
  { tag: "Conscientização", title: "Junho Vermelho", sponsor: null,
    text: "Mês de mobilização para lembrar que os estoques de sangue precisam de doadores o ano todo. Em 14 de junho é o Dia Mundial do Doador de Sangue." },
  { tag: "Conscientização", title: "Doe com regularidade", sponsor: null,
    text: "Os intervalos existem para proteger a sua saúde: 60 dias para homens e 90 para mulheres. Marque a próxima doação no calendário e convide alguém para ir com você." },
  { tag: "Conscientização", title: "Doar é voluntário e altruísta", sponsor: null,
    text: "A doação de sangue não pode render pagamento, prêmio ou vantagem ao doador. Por isso o HemoLink reconhece a sua dedicação com conquistas simbólicas, sem recompensas materiais." }
];

// Caravanas e pontos de encontro organizados por hemocentros ou instituições parceiras.
// Formato: { title: "Caravana Hemope", date: "2026-12-10", meeting: "Local de saída", org: "Quem organiza" }
const CARAVANS = [];

// Diretrizes sugeridas para patrocínio institucional (validar com o hemocentro e o jurídico)
const SPONSOR_CONDITIONS = [
  "O patrocínio financia a campanha (divulgação, materiais, transporte coletivo organizado), nunca o doador.",
  "Nenhum brinde, desconto, cupom, crédito ou outra vantagem pode ser oferecido a quem doa por causa da doação.",
  "A campanha é alinhada com o hemocentro (por exemplo, o Hemope), que valida mensagens e logística.",
  "A marca aparece como \"Apoio institucional\", sem oferta comercial ligada à doação.",
  "Prestação de contas simples: o que foi financiado e quantas pessoas a campanha alcançou.",
  "Revisão jurídica antes de publicar."
];


/* =============================================================
   2. UTILITÁRIOS
   ============================================================= */

const $ = id => document.getElementById(id);

// Evita injeção de HTML em textos digitados pelo usuário
const esc = text => String(text).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

// Armazenamento local com fallback em memória (caso o navegador bloqueie)
const memoryStore = {};
const storage = {
  get(key) {
    try { return localStorage.getItem(key); }
    catch (e) { return memoryStore[key] ?? null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); }
    catch (e) { memoryStore[key] = value; }
  }
};

// Hash SHA-256 da senha (demonstração – em produção use um servidor)
async function hashPassword(text) {
  try {
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("hb:" + text));
    return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join("");
  } catch (e) {
    return btoa(unescape(encodeURIComponent(text)));
  }
}

const formatDateTime = iso =>
  new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

const formatDate = date => date.toLocaleDateString("pt-BR");

const svgIcon = name => `<svg class="i"><use href="#${name}"/></svg>`;

let toastTimer;
function toast(message) {
  const text = [message, pendingUnlock].filter(Boolean).join(" · ");   // junta o aviso de conquista, se houver
  pendingUnlock = "";
  if (!text) return;

  const el = $("toast");
  el.textContent = text;
  el.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("on"), 3200);
}


/* =============================================================
   3. ESTADO
   ============================================================= */

let users = {};
try { users = JSON.parse(storage.get(STORAGE_KEYS.users)) || {}; } catch (e) { /* começa vazio */ }

let me = null;               // usuário logado
let pendingUnlock = "";       // aviso de conquista a exibir no próximo toast
let meEmail = null;          // e-mail (chave) do usuário logado
let authMode = "login";      // "login" | "reg"

const saveUsers = () => storage.set(STORAGE_KEYS.users, JSON.stringify(users));

// Registra uma doação de sangue no histórico.
// status: "validada" (confirmada) · no futuro também "pendente" e "recusada" (comprovante)
function addDonation(extra) {
  me.hist.unshift({ t: "sangue", name: "Doação de sangue", d: new Date().toISOString(), status: "validada", ...extra });
  saveUsers();
}

// Doações confirmadas, da mais recente para a mais antiga
const getBloodDonations = () => me.hist.filter(h => h.t === "sangue" && (h.status || "validada") === "validada");


/* =============================================================
   4. TEMA (CLARO / ESCURO)
   ============================================================= */

const darkQuery = matchMedia("(prefers-color-scheme: dark)");

const currentTheme = () =>
  document.documentElement.dataset.theme || (darkQuery.matches ? "dark" : "light");

// Marca como ativo o botão do tema atual (login e cabeçalho)
function paintTheme() {
  const current = currentTheme();
  document.querySelectorAll(".theme button").forEach(btn =>
    btn.classList.toggle("on", btn.dataset.t === current));
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  storage.set(STORAGE_KEYS.theme, theme);
  paintTheme();
}

function initTheme() {
  const saved = storage.get(STORAGE_KEYS.theme);
  if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
  paintTheme();
  if (darkQuery.addEventListener) darkQuery.addEventListener("change", paintTheme);
}


/* =============================================================
   5. AUTENTICAÇÃO
   ============================================================= */

function setAuthMode(mode) {
  authMode = mode;
  const isRegister = mode === "reg";

  $("tl").className = isRegister ? "" : "on";
  $("tr").className = isRegister ? "on" : "";

  $("gn").classList.toggle("hide", !isRegister);   // nome
  $("gs").classList.toggle("hide", !isRegister);   // sexo
  $("gp").classList.toggle("hide", !isRegister);   // confirmar senha
  $("aname").required = isRegister;
  $("asex").required = isRegister;
  $("apass2").required = isRegister;

  $("apass").placeholder = isRegister ? "Crie uma senha (mínimo de 6 caracteres)" : "Digite sua senha";
  $("apass").autocomplete = isRegister ? "new-password" : "current-password";
  $("abtn").textContent = isRegister ? "Criar conta" : "Entrar";
  $("aerr").textContent = "";
}

async function submitAuth(event) {
  event.preventDefault();
  const email = $("amail").value.trim().toLowerCase();
  const password = $("apass").value;
  const error = $("aerr");
  error.textContent = "";

  if (authMode === "reg") {
    const name = $("aname").value.trim();
    if (name.length < 2) return error.textContent = "Informe seu nome.";
    if (!$("asex").value) return error.textContent = "Selecione o sexo.";
    if (password !== $("apass2").value) return error.textContent = "As senhas não coincidem.";
    if (users[email]) return error.textContent = "Este e-mail já tem cadastro.";

    users[email] = {
      name,
      sex: $("asex").value,
      pass: await hashPassword(password),
      hist: []
    };
    saveUsers();
  } else {
    const user = users[email];
    if (!user || user.pass !== await hashPassword(password)) {
      return error.textContent = "E-mail ou senha incorretos.";
    }
  }

  storage.set(STORAGE_KEYS.session, email);
  $("af").reset();
  startSession(email);
}

function startSession(email) {
  const user = users[email];
  if (!user) return;
  me = user;
  meEmail = email;

  // contas antigas: garante os campos novos
  me.sched = me.sched || [];
  me.profile = me.profile || {};
  me.check = me.check || {};
  me.badges = me.badges || {};
  me.quiz = me.quiz || { best: 0 };
  me.created = me.created || new Date().toISOString();

  $("auth").classList.add("hide");
  $("app").classList.remove("hide");
  $("uname").textContent = me.name.split(" ")[0];

  showView("home");
  if (!me.sex) askSex();   // contas antigas ainda sem o campo "sexo"
}

function logout() {
  storage.set(STORAGE_KEYS.session, "");
  me = null;
  closeModal();
  $("app").classList.add("hide");
  $("auth").classList.remove("hide");
  setAuthMode("login");
}

// Janela para contas antigas informarem o sexo (obrigatória)
function askSex() {
  $("mc").innerHTML = `
    <div class="eta">Complete seu perfil</div>
    <h2 style="font-size:1.2rem">Qual é o seu sexo?</h2>
    <p style="color:var(--mu);font-size:.92rem;margin:4px 0 18px">
      Usamos essa informação para definir o intervalo entre doações:
      60 dias para homens e 90 dias para mulheres.
    </p>
    <div class="mb">
      <button class="btn" onclick="setSex('M')">Masculino</button>
      <button class="btn" onclick="setSex('F')">Feminino</button>
    </div>`;
  $("modal").style.display = "flex";
}

function closeModal() {
  $("modal").style.display = "none";
}

// Clique fora do modal fecha, exceto enquanto o perfil está incompleto
function onBackdropClick(event) {
  if (event.target === $("modal") && me && me.sex) closeModal();
}

function setSex(sex) {
  me.sex = sex;
  saveUsers();
  closeModal();
  refresh();
}


/* =============================================================
   6. NAVEGAÇÃO E TELA INICIAL
   ============================================================= */

const VIEWS = ["home", "don", "camp", "ach", "chk", "prof"];

function showView(view) {
  VIEWS.forEach(v => {
    $("v-" + v).classList.toggle("hide", v !== view);
    $("n-" + v).className = v === view ? "on" : "";
  });
  refresh();
}

// Redesenha tudo que depende dos dados do usuário
function refresh() {
  const today = dateKey(new Date());
  me.sched = me.sched.filter(s => s.date >= today);   // descarta agendamentos que já passaram

  checkAchievements();
  $("sdate").min = dateKey(minScheduleDate());
  $("sdate-hint").textContent = scheduleHint();

  renderHome();
  renderReminder();
  renderCalendar();
  renderSchedules();
  renderDonations();
  renderCampaigns();
  renderAchievements();
  renderQuiz();
  renderChecklist();
  renderProfile();

  if (pendingUnlock) setTimeout(() => toast(""), 0);   // mostra a conquista se nenhum outro aviso o fizer
}


/* =============================================================
   7. DOAÇÕES E LEMBRETE
   ============================================================= */

// Calcula se o usuário já pode doar de novo e quando.
// Considera o intervalo mínimo e o limite de doações em 12 meses.
function getNextDonation() {
  const interval = DONATION_INTERVAL_DAYS[me.sex] || 60;
  const blood = getBloodDonations();
  if (!blood.length) return { ok: true, interval };

  let next = new Date(new Date(blood[0].d).getTime() + interval * DAY_MS);

  const limit = ANNUAL_LIMIT[me.sex] || 4;
  const recent = blood.filter(h => Date.now() - new Date(h.d) < 365 * DAY_MS);
  if (recent.length >= limit) {
    const free = new Date(new Date(recent[limit - 1].d).getTime() + 365 * DAY_MS);
    if (free > next) next = free;
  }

  const daysLeft = Math.ceil((next - Date.now()) / DAY_MS);
  return {
    ok: daysLeft <= 0,
    daysLeft,
    next,
    interval,
    progress: Math.max(0, Math.min(100, (1 - daysLeft / interval) * 100))
  };
}

// Link para criar o evento no Google Agenda
function buildCalendarLink(date) {
  const fmt = d => d.getFullYear()
    + String(d.getMonth() + 1).padStart(2, "0")
    + String(d.getDate()).padStart(2, "0");
  const end = new Date(date.getTime() + DAY_MS);

  return "https://calendar.google.com/calendar/render?action=TEMPLATE"
    + "&text=" + encodeURIComponent("Doar sangue – HemoLink")
    + "&details=" + encodeURIComponent("Você já pode doar sangue novamente. Doe sangue, salve vidas.")
    + "&dates=" + fmt(date) + "/" + fmt(end);
}

// Card de lembrete (telas Recompensas e Doações):
// 1) doação agendada  2) já está em época de doar, sem agendar  3) ainda no intervalo
function renderReminder() {
  if (!me.sex) {
    $("rem-home").innerHTML = $("rem-don").innerHTML = "";
    return;
  }

  const info = getNextDonation();
  const who = me.sex === "F" ? "mulheres" : "homens";
  const upcoming = me.sched[0];   // já filtrado: só datas de hoje em diante
  const scheduleBtn = `<button class="btn sm" onclick="goSchedule()">Agendar doação</button>`;
  let cls = "ok", title, text, action, bar = "";

  if (upcoming) {
    const days = Math.round((parseKey(upcoming.date) - startOfToday()) / DAY_MS);
    title = `Doação agendada para ${fmtKey(upcoming.date)}`;
    text = `${esc(upcoming.place)} · ${days === 0 ? "é hoje" : "em " + days + (days === 1 ? " dia" : " dias")}.`;
    action = `<a class="btn sec sm" target="_blank" rel="noopener" href="${buildCalendarLink(parseKey(upcoming.date))}">Lembrar na agenda</a>`;
  } else if (info.ok) {
    const first = !getBloodDonations().length;
    title = "Você já está em época de doar sangue";
    text = first
      ? "Você ainda não registrou nenhuma doação e não tem data marcada. Que tal agendar a primeira?"
      : `O intervalo para ${who} (${info.interval} dias) já passou e você ainda não agendou a próxima doação.`;
    action = scheduleBtn;
  } else {
    cls = "";
    title = `Próxima doação liberada em ${info.daysLeft} ${info.daysLeft === 1 ? "dia" : "dias"}`;
    text = `Você poderá doar a partir de ${formatDate(info.next)}. Já dá para deixar a data marcada.`;
    bar = `<div class="bar"><i style="width:${info.progress}%"></i></div>`;
    action = scheduleBtn;
  }

  $("rem-home").innerHTML = $("rem-don").innerHTML = `
    <div class="rem ${cls}">
      <div style="flex:1;min-width:220px">
        <h3>${title}</h3>
        <p>${text}</p>
        ${bar}
      </div>
      ${action}
    </div>`;
}

// Vai para a aba Doações, no formulário de agendamento
function goSchedule() {
  showView("don");
  $("sched-box").scrollIntoView({ behavior: "smooth", block: "center" });
}

/* FUTURO – confirmação por comprovante
   1. o usuário anexa o comprovante (foto/PDF) do hemocentro → status "pendente"
   2. o servidor analisa o documento (nome, data, local)
   3. se válido → status "validada" (entra no histórico e nas conquistas); senão → "recusada"
   addDonation já aceita { status, local } para guardar esses dados. */

// Botão "Registrar doação" (demonstração; respeita o intervalo)
function doarSangue() {
  const info = getNextDonation();
  if (!info.ok) {
    const dias = info.daysLeft === 1 ? "dia" : "dias";
    return toast(`Você poderá doar de novo em ${info.daysLeft} ${dias} (${formatDate(info.next)}).`);
  }

  addDonation({ local: "Registro manual (demonstração)" });

  const today = dateKey(new Date());
  me.sched = me.sched.filter(s => s.date > today);   // a doação de hoje cumpre o agendamento
  saveUsers();
  refresh();
  toast("Doação registrada. Obrigado por doar!");
}

/* =============================================================
   8. INÍCIO E HISTÓRICO DE DOAÇÕES
   ============================================================= */

function renderHome() {
  const blood = getBloodDonations();
  const info = getNextDonation();

  $("hstats").innerHTML = `
    <div class="stat"><b>${blood.length}</b><span>Doações de sangue</span></div>
    <div class="stat"><b>${blood.length ? formatDate(new Date(blood[0].d)) : "—"}</b><span>Última doação</span></div>
    <div class="stat"><b>${info.ok ? "Agora" : formatDate(info.next)}</b><span>Próxima liberada</span></div>
    <div class="stat"><b>${Object.keys(me.badges).length}/${ACHIEVEMENTS.length}</b><span>Conquistas</span></div>`;
}

// Uma linha do histórico de doações
function historyRow(h) {
  return `
    <div class="hi">
      <div class="ic">${svgIcon("drop")}</div>
      <div class="in">
        <b>${esc(h.name)}</b>
        <small>${formatDateTime(h.d)}${h.local ? " · " + esc(h.local) : ""}</small>
      </div>
      <span class="tag-ok">Confirmada</span>
    </div>`;
}

function renderDonations() {
  const blood = getBloodDonations();
  const last12 = blood.filter(h => Date.now() - new Date(h.d) < 365 * DAY_MS).length;

  $("dstats").innerHTML = `
    <div class="stat"><b>${blood.length}</b><span>Doações no total</span></div>
    <div class="stat"><b>${last12}</b><span>Nos últimos 12 meses</span></div>
    <div class="stat"><b>${blood.length ? formatDate(new Date(blood[0].d)) : "—"}</b><span>Última doação</span></div>`;

  $("dlist").innerHTML = blood.length
    ? `<div class="list">${blood.map(historyRow).join("")}</div>`
    : `<div class="list"><div class="empty">Nenhuma doação registrada ainda.<br><br>
         <button class="btn" onclick="goSchedule()">Agendar a primeira</button></div></div>`;
}


/* =============================================================
   9. AGENDA E CALENDÁRIO
   ============================================================= */

const pad = n => String(n).padStart(2, "0");
const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;   // "2026-11-05"
const parseKey = key => { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d); };
const fmtKey = key => key.split("-").reverse().join("/");                                 // "05/11/2026"
const startOfToday = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };

let calMonth = startOfToday();   // mês exibido no calendário
calMonth.setDate(1);

// Primeira data em que o usuário pode agendar uma doação
function minScheduleDate() {
  const info = getNextDonation();
  const today = startOfToday();
  if (info.ok) return today;
  const next = new Date(info.next.getFullYear(), info.next.getMonth(), info.next.getDate());
  return next > today ? next : today;
}

function goToday() {
  calMonth = startOfToday();
  calMonth.setDate(1);
  renderCalendar();
}

// Texto de ajuda do formulário de agendamento
function scheduleHint() {
  const info = getNextDonation();
  return info.ok
    ? "Você já pode doar. Escolha uma data a partir de hoje."
    : `Você poderá doar a partir de ${formatDate(info.next)}. Escolha uma data a partir daí.`;
}

function changeMonth(step) {
  calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + step, 1);
  renderCalendar();
}

// Calendário: dias em que doou (preenchido), agendados (tracejado) e liberação (verde)
function renderCalendar() {
  const y = calMonth.getFullYear(), m = calMonth.getMonth();
  const offset = new Date(y, m, 1).getDay();
  const total = new Date(y, m + 1, 0).getDate();

  const donated = new Set(getBloodDonations().map(h => dateKey(new Date(h.d))));
  const scheduled = new Set(me.sched.map(s => s.date));
  const info = getNextDonation();
  const eligible = info.ok ? null : dateKey(info.next);
  const today = dateKey(new Date());
  const min = dateKey(minScheduleDate());   // primeiro dia em que dá para agendar
  const selected = $("sdate").value;

  let cells = ["D", "S", "T", "Q", "Q", "S", "S"].map(w => `<span class="wd">${w}</span>`).join("");
  cells += '<span class="cd empty"></span>'.repeat(offset);

  for (let d = 1; d <= total; d++) {
    const key = `${y}-${pad(m + 1)}-${pad(d)}`;
    const cls = ["cd", donated.has(key) && "don", scheduled.has(key) && "sch", key === eligible && "elig",
                 key === today && "today", key === selected && "sel",
                 key < min && !donated.has(key) && !scheduled.has(key) && "off"].filter(Boolean).join(" ");
    const tip = donated.has(key) ? "Doação de sangue"
              : scheduled.has(key) ? "Doação agendada"
              : key === eligible ? "Liberada para doar a partir deste dia" : "";
    cells += `<button class="${cls}" title="${tip}" onclick="pickDay('${key}')">${d}</button>`;
  }

  const monthName = calMonth.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const title = monthName.charAt(0).toUpperCase() + monthName.slice(1);   // "Dezembro de 2026"
  $("cal").innerHTML = `
    <div class="cal-h">
      <button onclick="changeMonth(-1)" aria-label="Mês anterior">‹</button>
      <b>${title}</b>
      <button onclick="changeMonth(1)" aria-label="Próximo mês">›</button>
    </div>
    <div class="cal-g">${cells}</div>
    <div class="leg">
      <span><i style="background:var(--r)"></i>Doou</span>
      <span><i style="border:2px dashed var(--r)"></i>Agendada</span>
      <span><i style="border:2px solid var(--ok)"></i>Liberada</span>
      <span><i style="border:1px solid var(--mu)"></i>Hoje</span>
      <button class="linkbtn" onclick="goToday()">Ir para hoje</button>
    </div>`;
}

// Clique num dia do calendário: preenche a data do agendamento
function pickDay(key) {
  const min = dateKey(minScheduleDate());
  if (key < min) return toast(`Você poderá agendar a partir de ${fmtKey(min)}.`);
  $("sdate").value = key;
  renderCalendar();
  toast(`Data ${fmtKey(key)} selecionada. Escolha o local e confirme.`);
  $("sched-box").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function addSchedule() {
  const date = $("sdate").value;
  const place = $("splace").value;
  const transport = $("stransport").checked;   // interesse em apoio ao deslocamento (caravana/ponto de encontro)
  const min = dateKey(minScheduleDate());

  if (!date) return toast("Escolha uma data.");
  if (date < min) return toast(`Você poderá doar a partir de ${fmtKey(min)}.`);
  if (me.sched.some(s => s.date === date)) return toast("Você já tem uma doação agendada nesse dia.");

  me.sched.push({ id: Date.now().toString(36), date, place, transport });
  me.sched.sort((a, b) => a.date.localeCompare(b.date));
  me.planned = true;
  saveUsers();
  $("sdate").value = "";
  $("stransport").checked = false;
  refresh();
  toast("Doação agendada.");
}

function cancelSchedule(id) {
  me.sched = me.sched.filter(s => s.id !== id);
  saveUsers();
  refresh();
  toast("Agendamento cancelado.");
}

function renderSchedules() {
  $("slist").innerHTML = me.sched.length
    ? me.sched.map(s => {
        const day = parseKey(s.date);
        const days = Math.round((day - startOfToday()) / DAY_MS);
        const when = days === 0 ? "hoje" : days === 1 ? "amanhã" : `em ${days} dias`;
        const weekday = day.toLocaleDateString("pt-BR", { weekday: "long" });
        return `
          <div class="hi">
            <div class="in">
              <b>${fmtKey(s.date)} <span class="when-tag">${when}</span></b>
              <small>${weekday} · ${esc(s.place)}${s.transport ? " · interesse em apoio ao deslocamento" : ""}</small>
            </div>
            <a class="btn sec sm" target="_blank" rel="noopener" href="${buildCalendarLink(day)}">Agenda</a>
            <button class="btn sec sm" onclick="cancelSchedule('${s.id}')">Cancelar</button>
          </div>`;
      }).join("")
    : `<p class="note" style="margin:0">Nenhuma doação agendada. Escolha um dia no calendário ou use o campo de data.</p>`;
}


/* =============================================================
   10. CHECKLIST "POSSO DOAR?"
   ============================================================= */

function renderChecklist() {
  const group = (title, sub, items) => `
    <div class="grp">
      <h3>${title}<small>${sub}</small></h3>
      ${items.map(i => `
        <label class="ck">
          <input type="checkbox" ${me.check[i.id] ? "checked" : ""} onchange="toggleCheck('${i.id}', this.checked)">
          <span>${i.text}${i.wait ? `<small>${i.wait}</small>` : ""}</span>
        </label>`).join("")}
    </div>`;

  $("chk-groups").innerHTML =
      group("1. Requisitos básicos", "Marque os que se aplicam a você hoje", CHECKLIST.basic)
    + group("2. Impedimentos temporários", "Marque se algum se aplica: você poderá doar depois de esperar", CHECKLIST.temp)
    + group("3. Impedimentos definitivos", "Marque se algum se aplica", CHECKLIST.definitive);

  renderChecklistResult();
}

function toggleCheck(id, checked) {
  me.check[id] = checked;
  saveUsers();
  renderChecklistResult();
  checkAchievements();
  renderAchievements();
  if (pendingUnlock) toast("");
}

function resetChecklist() {
  me.check = {};
  saveUsers();
  renderChecklist();
}

// Resultado: definitivo → temporário/intervalo → requisitos faltando → apto
function renderChecklistResult() {
  const on = item => me.check[item.id];
  const definitive = CHECKLIST.definitive.filter(on);
  const temporary = CHECKLIST.temp.filter(on);
  const missing = CHECKLIST.basic.filter(i => !on(i));
  const answered = Object.values(me.check).some(Boolean);
  const info = getNextDonation();
  const list = items => `<ul>${items.map(i => `<li>${i}</li>`).join("")}</ul>`;
  let cls, title, body;

  if (definitive.length) {
    cls = "bad";
    title = "Há impedimento definitivo";
    body = `<p>Pelo que você marcou, a doação não é permitida. Cada caso é avaliado pelo médico da triagem, então vale conversar com o hemocentro.</p>`
         + list(definitive.map(i => i.text));
  } else if (temporary.length || !info.ok) {
    cls = "warn";
    title = "Adie a doação por enquanto";
    const items = temporary.map(i => `${i.text}: <em>${i.wait}</em>`);
    if (!info.ok) items.push(`Intervalo entre doações: você poderá doar a partir de ${formatDate(info.next)}`);
    body = list(items);
  } else if (!answered) {
    cls = "idle";
    title = "Responda o checklist abaixo";
    body = `<p>Marque o que se aplica a você e o resultado aparece aqui.</p>`;
  } else if (missing.length) {
    cls = "idle";
    title = `Falta confirmar ${missing.length} ${missing.length === 1 ? "requisito básico" : "requisitos básicos"}`;
    body = list(missing.map(i => i.text));
  } else {
    cls = "good";
    title = "Pelo checklist, você parece apto(a) a doar";
    body = `<p>Procure um hemocentro com documento com foto. A confirmação final é feita na triagem.</p>
            <button class="btn sm" style="margin-top:10px" onclick="goSchedule()">Agendar doação</button>`;
  }

  $("chk-result").innerHTML = `
    <div class="verdict ${cls}">
      <h3>${title}</h3>${body}
      <p class="note" style="margin:10px 0 0">Orientação baseada nas regras gerais do Ministério da Saúde. Os prazos podem variar entre hemocentros, e a decisão final é sempre da triagem clínica.</p>
    </div>`;
}


/* =============================================================
   11. PERFIL E COMPATIBILIDADE
   ============================================================= */

function ageFrom(birthKey) {
  if (!birthKey) return null;
  const b = parseKey(birthKey), n = new Date();
  let age = n.getFullYear() - b.getFullYear();
  if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) age--;
  return age;
}

function renderProfile() {
  const p = me.profile;
  const age = ageFrom(p.birth);
  const blood = getBloodDonations();
  const info = getNextDonation();

  const bloodOptions = ["", ...BLOOD_TYPES]
    .map(t => `<option value="${t}" ${p.blood === t ? "selected" : ""}>${t || "Selecione"}</option>`).join("");

  const hints = [];
  if (age !== null && (age < 16 || age > 69)) hints.push("Idade fora do intervalo geral para doação (16 a 69 anos).");
  if (age !== null && age >= 16 && age < 18) hints.push("Menores de 18 anos precisam de autorização dos responsáveis.");
  if (p.weight && Number(p.weight) <= 50) hints.push("Para doar, o peso precisa ser maior que 50 kg.");

  const compat = BLOOD_COMPAT[p.blood];
  const compatHtml = compat
    ? `<p style="margin-top:14px;font-size:.9rem"><b>${p.blood}</b> pode doar para: ${compat.give.join(", ")}<br>
       pode receber de: ${compat.get.join(", ")}</p>
       <p class="note" style="margin:4px 0 0">Compatibilidade de concentrado de hemácias.</p>`
    : `<p class="note" style="margin-top:14px">Informe seu tipo sanguíneo para ver a compatibilidade.</p>`;

  $("prof").innerHTML = `
    <div class="cols">
      <div class="box" style="max-width:none">
        <div class="fgrid">
          <div><label for="pname">Nome</label><input id="pname" value="${esc(me.name)}" placeholder="Digite seu nome completo" autocomplete="name"></div>
          <div><label for="pmail">E-mail</label><input id="pmail" value="${esc(meEmail)}" readonly></div>
          <div><label for="psex">Sexo</label>
            <select id="psex">
              <option value="M" ${me.sex === "M" ? "selected" : ""}>Masculino</option>
              <option value="F" ${me.sex === "F" ? "selected" : ""}>Feminino</option>
            </select></div>
          <div><label for="pblood">Tipo sanguíneo</label><select id="pblood">${bloodOptions}</select></div>
          <div><label for="pbirth">Data de nascimento</label><input id="pbirth" type="date" value="${p.birth || ""}" max="${dateKey(new Date())}"></div>
          <div><label for="pweight">Peso (kg)</label><input id="pweight" type="number" min="20" max="300" step="0.1" value="${p.weight || ""}" placeholder="Ex.: 65"></div>
          <div><label for="pcity">Cidade</label><input id="pcity" value="${esc(p.city ?? "Recife")}" placeholder="Ex.: Recife"></div>
        </div>
        <button class="btn" style="justify-self:start" onclick="saveProfile()">Salvar perfil</button>
      </div>

      <div class="box" style="max-width:none">
        <div style="display:flex;align-items:center;gap:14px">
          <div class="avatar">${esc(me.name.trim().charAt(0).toUpperCase())}</div>
          <div><b>${esc(me.name)}</b><br><small style="color:var(--mu)">${me.sex === "F" ? "Doa a cada 90 dias" : "Doa a cada 60 dias"}</small></div>
        </div>
        <div class="kv">
          <div><span>Tipo sanguíneo</span><b>${p.blood || "—"}</b></div>
          <div><span>Idade</span><b>${age !== null ? age + " anos" : "—"}</b></div>
          <div><span>Doações de sangue</span><b>${blood.length}</b></div>
          <div><span>Última doação</span><b>${blood.length ? formatDate(new Date(blood[0].d)) : "—"}</b></div>
          <div><span>Próxima liberada</span><b>${info.ok ? "Agora" : formatDate(info.next)}</b></div>
          <div><span>Conquistas</span><b>${Object.keys(me.badges).length} de ${ACHIEVEMENTS.length}</b></div>
          <div><span>Membro desde</span><b>${formatDate(new Date(me.created))}</b></div>
        </div>
        ${hints.map(h => `<p class="warnnote">${h}</p>`).join("")}
        ${compatHtml}
      </div>
    </div>`;
}

function saveProfile() {
  const name = $("pname").value.trim();
  const birth = $("pbirth").value;
  const weight = $("pweight").value;

  if (name.length < 2) return toast("Informe seu nome.");
  if (birth && birth > dateKey(new Date())) return toast("A data de nascimento não pode estar no futuro.");
  if (weight && (Number(weight) < 20 || Number(weight) > 300)) return toast("Informe um peso válido.");

  me.name = name;
  me.sex = $("psex").value;
  me.profile = { blood: $("pblood").value, birth, weight, city: $("pcity").value.trim() };
  saveUsers();
  $("uname").textContent = name.split(" ")[0];
  refresh();
  toast("Perfil salvo.");
}


/* =============================================================
   12. CAMPANHAS, APOIO AO DESLOCAMENTO E PATROCÍNIO
   ============================================================= */

function renderCampaigns() {
  $("camp-list").innerHTML = CAMPAIGNS.map(c => `
    <div class="camp">
      <span class="soon" style="margin:0">${c.tag}</span>
      <h3>${c.title}</h3>
      <p>${c.text}</p>
      ${c.sponsor ? `<div class="spons">Apoio institucional: <b>${esc(c.sponsor.name)}</b>${c.sponsor.note ? " · " + esc(c.sponsor.note) : ""}</div>` : ""}
    </div>`).join("");

  $("transport-box").innerHTML = `
    <div class="box" style="max-width:none">
      <p style="font-size:.93rem">Chegar ao hemocentro não deveria ser um obstáculo. Aqui o apoio ao deslocamento é pensado como ação coletiva, organizada pelo hemocentro ou por instituições parceiras (caravanas e pontos de encontro), sem dinheiro, créditos ou vantagens ao doador.</p>
      ${CARAVANS.length
        ? `<div class="list">${CARAVANS.map(c => `
            <div class="hi"><div class="in"><b>${esc(c.title)}</b>
              <small>${fmtKey(c.date)} · ${esc(c.meeting)} · ${esc(c.org)}</small></div></div>`).join("")}</div>`
        : `<p class="note" style="margin:0">Nenhuma caravana ou ponto de encontro disponível no momento. Ao agendar sua doação, marque o interesse em apoio e você será avisado(a) quando houver.</p>`}
      <p class="note" style="margin:0">Antes de ativar qualquer apoio, o formato precisa ser validado com o hemocentro e com a assessoria jurídica, dentro dos limites da lei.</p>
    </div>`;

  $("sponsor-box").innerHTML = `
    <div class="box" style="max-width:none">
      <p style="font-size:.93rem">Empresas e instituições podem apoiar a divulgação e a estrutura de campanhas de conscientização. Diretrizes sugeridas para o apoio:</p>
      <ol class="flow" style="color:var(--tx)">${SPONSOR_CONDITIONS.map(c => `<li>${c}</li>`).join("")}</ol>
      <p class="note" style="margin:0">Base legal: a doação de sangue deve ser voluntária e não remunerada, e o doador não pode receber remuneração ou benefício, direto ou indireto (Lei 10.205/2001; Portaria de Consolidação MS nº 5/2017).</p>
    </div>`;
}


/* =============================================================
   13. CONQUISTAS E APRENDIZADO (quiz)
   ============================================================= */

// Números usados nos critérios das conquistas
function achievementStats() {
  const blood = getBloodDonations();
  const interval = DONATION_INTERVAL_DAYS[me.sex] || 60;
  const oldest = [...blood].reverse();
  const p = me.profile;

  // voltou em até 30 dias depois de liberado(a)?
  const onTime = oldest.some((h, i) => i > 0 &&
    new Date(h.d) - (new Date(oldest[i - 1].d).getTime() + interval * DAY_MS) <= 30 * DAY_MS);

  return {
    donations: blood.length,
    last12: blood.filter(h => Date.now() - new Date(h.d) < 365 * DAY_MS).length,
    onTime,
    planned: Boolean(me.planned),
    ready: CHECKLIST.basic.every(i => me.check[i.id])
        && ![...CHECKLIST.temp, ...CHECKLIST.definitive].some(i => me.check[i.id]),
    profileDone: Boolean(p.blood && p.birth && p.weight),
    quizBest: me.quiz.best || 0
  };
}

// Desbloqueia as conquistas cujo critério foi cumprido (uma vez conquistada, fica salva)
function checkAchievements() {
  const stats = achievementStats();
  const fresh = [];
  ACHIEVEMENTS.forEach(a => {
    if (!me.badges[a.id] && a.test(stats)) {
      me.badges[a.id] = new Date().toISOString();
      fresh.push(a.title);
    }
  });
  if (fresh.length) {
    saveUsers();
    pendingUnlock = "Conquista desbloqueada: " + fresh.join(", ");
  }
}

function renderAchievements() {
  $("ach-grid").innerHTML = ACHIEVEMENTS.map(a => {
    const earned = me.badges[a.id];
    return `
      <div class="badge-card ${earned ? "got" : ""}">
        <div class="bi">${svgIcon(a.icon)}</div>
        <b>${a.title}</b>
        <small>${a.rule}</small>
        <span class="when">${earned ? "Conquistada em " + formatDate(new Date(earned)) : "Ainda não conquistada"}</span>
      </div>`;
  }).join("");
}

// ----- Quiz "Mitos e verdades" -----
let quizState = { mode: "idle", i: 0, score: 0, picked: null };

function startQuiz() {
  quizState = { mode: "play", i: 0, score: 0, picked: null };
  renderQuiz();
}

function answerQuiz(value) {
  if (quizState.picked !== null) return;
  quizState.picked = value;
  if (value === QUIZ[quizState.i].a) quizState.score++;
  renderQuiz();
}

function nextQuiz() {
  quizState.i++;
  quizState.picked = null;
  if (quizState.i >= QUIZ.length) {
    quizState.mode = "end";
    me.quiz = { best: Math.max(me.quiz.best || 0, quizState.score), date: new Date().toISOString() };
    saveUsers();
    return refresh();
  }
  renderQuiz();
}

function renderQuiz() {
  const box = $("quiz");
  const total = QUIZ.length;

  if (quizState.mode === "idle") {
    box.innerHTML = `
      <h3 style="font-size:1rem">Mitos e verdades sobre doação de sangue</h3>
      <p style="font-size:.92rem;color:var(--mu)">${total} perguntas rápidas, com a explicação de cada resposta.</p>
      ${me.quiz.best ? `<p class="note" style="margin:0">Seu melhor resultado: ${me.quiz.best} de ${total}</p>` : ""}
      <button class="btn" style="justify-self:start" onclick="startQuiz()">Começar</button>`;
    return;
  }

  if (quizState.mode === "end") {
    box.innerHTML = `
      <h3 style="font-size:1.1rem">Você acertou ${quizState.score} de ${total}</h3>
      <p style="font-size:.92rem;color:var(--mu)">${quizState.score >= 4
        ? "Conquista \"Sabe tudo de doação\" desbloqueada."
        : "Acerte 4 ou mais para desbloquear a conquista. Tente de novo!"}</p>
      <button class="btn" style="justify-self:start" onclick="startQuiz()">Jogar de novo</button>`;
    return;
  }

  const q = QUIZ[quizState.i];
  const answered = quizState.picked !== null;
  const right = quizState.picked === q.a;
  box.innerHTML = `
    <div class="eta" style="margin:0">Pergunta ${quizState.i + 1} de ${total}</div>
    <div class="bar" style="margin:0"><i style="width:${quizState.i / total * 100}%"></i></div>
    <h3 class="qq">${q.q}</h3>
    ${answered
      ? `<div class="fb ${right ? "ok" : "no"}"><b>${right ? "Correto!" : "Não foi dessa vez."}</b> ${q.why}</div>
         <button class="btn" style="justify-self:start" onclick="nextQuiz()">${quizState.i + 1 === total ? "Ver resultado" : "Próxima"}</button>`
      : `<div class="mb"><button class="btn sec" onclick="answerQuiz(false)">Mito</button>
         <button class="btn sec" onclick="answerQuiz(true)">Verdade</button></div>`}`;
}


/* =============================================================
   14. INICIALIZAÇÃO
   ============================================================= */

function init() {
  initTheme();
  const email = storage.get(STORAGE_KEYS.session);
  if (email && users[email]) startSession(email);
}

init();
