// Lunares Pilates — Robô de agendamento para WhatsApp
// Protótipo rápido com whatsapp-web.js (QR Code).
// Rode: npm install && npm start, escaneie o QR com o WhatsApp do estúdio.
// Para produção / negócio, o caminho recomendado é migrar para a
// API oficial do WhatsApp Business (Meta Cloud API) — mesmo fluxo,
// só muda a camada de envio/recebimento. Veja o README.

const fs = require('fs');
const path = require('path');
const qrcode = require('qrcode-terminal');
const { Client, LocalAuth, List } = require('whatsapp-web.js');
const config = require('./config');
const calendar = require('./calendar');

const DB_PATH = path.join(__dirname, 'appointments.json');

// ---------- armazenamento simples (JSON) ----------
// Em produção, troque por banco de dados / Google Agenda.
// Formato: [{ id, phone, name, classType, date: '2026-12-09', hour: '09:00', createdAt }]
function loadAppointments() {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    return [];
  }
}
function saveAppointments(list) {
  fs.writeFileSync(DB_PATH, JSON.stringify(list, null, 2));
}

// ---------- datas e horários ----------
// Segunda a sexta, 8h às 20h. Último início 19h (aula de 60 min).
function isBusinessDay(date) {
  return config.studio.days.includes(date.getDay());
}
function nextBusinessDays(count = 5) {
  const out = [];
  const d = new Date();
  d.setDate(d.getDate() + 1); // a partir de amanhã
  while (out.length < count) {
    if (isBusinessDay(d)) out.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}
function fmtDate(date) {
  return date.toLocaleDateString('pt-BR', {
    weekday: 'short', day: '2-digit', month: '2-digit', timeZone: config.studio.timezone,
  });
}
function isoDate(date) {
  return date.toLocaleDateString('en-CA', { timeZone: config.studio.timezone });
}
function slotsForDay(iso) {
  const slots = [];
  for (let h = config.studio.openHour; h < config.studio.closeHour; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
  }
  return slots;
}
function freeSlots(iso) {
  const all = loadAppointments();
  // capacityPerSlot = 1: um agendamento por horário.
  // Com turma, conte por horário em vez de por dia — ajuste aqui.
  const byHour = {};
  all.filter((a) => a.date === iso).forEach((a) => {
    byHour[a.hour] = (byHour[a.hour] || 0) + 1;
  });
  return slotsForDay(iso).filter((h) => (byHour[h] || 0) < (config.capacityPerSlot ?? 1));
}

// ---------- estado da conversa (por telefone) ----------
const sessions = new Map(); // phone -> { step, classType, date, hour, name, list }

function resetSession(phone) {
  sessions.set(phone, { step: 'menu' });
}
function menuText() {
  return config.messages.welcome;
}

// ---------- bot ----------
const client = new Client({
  authStrategy: new LocalAuth({ dataPath: path.join(__dirname, '.wwebjs_auth') }),
  puppeteer: {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    // Se o Chrome baixado for outra versao, aponte para ele:
    // set PUPPETEER_EXECUTABLE_PATH=C:\Users\alex_\.cache\puppeteer\chrome\win64-159.0.8154.59\chrome-win64\chrome.exe
    ...(process.env.PUPPETEER_EXECUTABLE_PATH
      ? { executablePath: process.env.PUPPETEER_EXECUTABLE_PATH }
      : {}),
  },
});

client.on('qr', (qr) => {
  console.log('Escaneie o QR Code com o WhatsApp do Lunares Pilates:');
  qrcode.generate(qr, { small: true });
});
client.on('ready', () => console.log('✅ Lunares Pilates — robô pronto e conectado.'));
client.on('auth_failure', (m) => console.error('Falha de autenticação:', m));

let readyAt = 0;
client.on('ready', () => { readyAt = Date.now(); });

client.on('message', async (msg) => {
  if (msg.fromMe || msg.isStatus) return;
  // Nunca responder em grupos nem em listas de transmissão:
  // sem isso, o robô respondia a todo mundo que mandava mensagem.
  if (msg.from.endsWith('@g.us') || msg.from.endsWith('@broadcast')) return;
  // Ignorar mensagens antigas sincronizadas ao conectar
  // (só responde o que chegar depois de pronto).
  if (!readyAt || Date.now() - readyAt < 10000) return;
  if (msg.timestamp && Date.now() - msg.timestamp * 1000 > 120000) return;
  const phone = msg.from;
  // Telefone de verdade: o msg.from pode vir como @lid
  // (ex.: 26809219457174@lid), que não é o número da pessoa.
  // O contato traz o número real em .number.
  let phoneNumber = msg.from.replace(/@.*$/, '');
  try {
    const contact = await msg.getContact();
    if (contact && contact.number) phoneNumber = String(contact.number).replace(/\D/g, '');
  } catch { /* sem contato, usa o ID da mensagem */ }
  const text = (msg.body || '').trim().toLowerCase();

  if (!sessions.has(phone)) resetSession(phone);
  const s = sessions.get(phone);
  // Não sobrescrever o telefone digitado pela pessoa: a cada
  // mensagem o contato volta com o @lid, e apagaria o número
  // que ela acabou de digitar antes da confirmação.
  if (!s.typedPhone) s.phoneNumber = phoneNumber;

  const reply = async (t) => msg.reply(t);

  // Voltar ao menu a qualquer momento
  if (['menu', '0', 'oi', 'olá', 'ola', 'bom dia', 'boa tarde', 'boa noite'].includes(text)) {
    resetSession(phone);
    return reply(menuText());
  }

  // ---------- menu ----------
  if (s.step === 'menu') {
    if (text === '1') {
      s.step = 'choose_type';
      const types = config.classTypes.map((t) => `${t.id}️⃣ ${t.name} (${t.minutes} min)`).join('\n');
      return reply(`Qual tipo de aula?\n${types}\n\nDigite o número.`);
    }
    if (text === '2') {
      const mine = loadAppointments().filter((a) => a.phone === phone);
      if (!mine.length) return reply('Você ainda não tem agendamentos. Digite *1* para agendar ou *menu* para voltar.');
      const list = mine.map((a, i) => `${i + 1}. ${a.classType} — ${a.date.split('-').reverse().join('/')} às ${a.hour} (${a.name})`).join('\n');
      return reply(`Seus agendamentos no ${config.studio.name}:\n${list}\n\nDigite *menu* para voltar.`);
    }
    if (text === '3') {
      const mine = loadAppointments().filter((a) => a.phone === phone);
      if (!mine.length) return reply('Você não tem agendamentos para cancelar. Digite *menu* para voltar.');
      s.step = 'cancel_choose';
      s.list = mine;
      const list = mine.map((a, i) => `${i + 1}. ${a.classType} — ${a.date.split('-').reverse().join('/')} às ${a.hour}`).join('\n');
      return reply(`Qual agendamento quer cancelar?\n${list}\n\nDigite o número.`);
    }
    if (text === '4') {
      return reply(
        `*${config.studio.name}*\n` +
        `🕗 Segunda a sexta, das 8h às 20h\n` +
        `⏱️ Aulas de ${config.slotMinutes} min\n` +
        `📚 ${config.classTypes.map((t) => t.name).join(' • ')}\n\n` +
        `Digite *1* para agendar ou *5* para falar com uma atendente.`
      );
    }
    if (text === '5') {
      return reply('Claro! Uma atendente vai te responder por aqui em breve. Se preferir, digite *menu* para voltar ao atendimento automático.');
    }
    return reply('Não entendi. Digite *menu* para ver as opções.');
  }

  // ---------- agendar: tipo ----------
  if (s.step === 'choose_type') {
    const chosen = config.classTypes.find((t) => t.id === text);
    if (!chosen) return reply('Opção inválida. Digite o número do tipo de aula ou *menu* para voltar.');
    s.classType = chosen.name;
    s.step = 'choose_day';
    s.days = nextBusinessDays(5);
    // Lista para tocar: cada linha manda de volta o seu número,
    // que o passo de escolher o dia já entende.
    const rows = s.days.map((d, i) => ({ id: String(i + 1), title: fmtDate(d), description: '' }));
    rows.push({ id: '6', title: 'Outra data', description: 'Escolher outro dia' });
    const list = new List(
      `Você escolheu *${chosen.name}*.\nQual dia?`,
      'Escolher dia',
      [{ title: 'Próximos dias', rows }],
      'Lunares Pilates',
      'Toque em um dia para escolher'
    );
    await client.sendMessage(phone, list);
    return;
  }

  // ---------- agendar: dia ----------
  if (s.step === 'choose_day') {
    if (text === '6' || text === 'outra data') {
      s.step = 'choose_other_day';
      return reply('Qual data? Digite no formato dia/mês, ex.: 21/12');
    }
    // Se o WhatsApp mandar o título da linha em vez do número,
    // casa com o dia da lista.
    const byLabel = s.days ? s.days.findIndex((d) => fmtDate(d).toLowerCase() === text) : -1;
    const idx = byLabel >= 0 ? byLabel : parseInt(text, 10) - 1;
    if (Number.isNaN(idx) || !s.days || !s.days[idx]) {
      return reply('Dia inválido. Digite o número do dia ou *menu* para voltar.');
    }
    s.date = isoDate(s.days[idx]);
    s.dateLabel = fmtDate(s.days[idx]);
    const free = freeSlots(s.date);
    if (!free.length) return reply(`Sem horários livres em ${s.dateLabel}. Digite *menu* e tente outro dia.`);
    s.step = 'choose_hour';
    s.free = free;
    const hours = free.map((h, i) => `${i + 1}️⃣ ${h}`).join('\n');
    return reply(`Horários livres em ${s.dateLabel}:\n${hours}\n\nDigite o número do horário.`);
  }

  // ---------- agendar: outra data (dia/mês) ----------
  if (s.step === 'choose_other_day') {
    const m = (msg.body || '').trim().match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);
    if (!m) return reply('Data inválida. Digite no formato dia/mês, ex.: 21/12');
    const day = parseInt(m[1], 10);
    const month = parseInt(m[2], 10) - 1;
    let year = m[3] ? parseInt(m[3], 10) : new Date().getFullYear();
    if (year < 100) year += 2000;
    const d = new Date(year, month, day);
    if (d.getDate() !== day || d.getMonth() !== month || d.getFullYear() !== year) {
      return reply('Data inválida. Digite no formato dia/mês, ex.: 21/12');
    }
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const max = new Date(); max.setDate(max.getDate() + 30);
    if (d < today) return reply('Essa data já passou. Digite outra data no formato dia/mês, ex.: 21/12');
    if (d > max) return reply('Só agendamos até 30 dias à frente. Digite outra data no formato dia/mês, ex.: 21/12');
    if (!isBusinessDay(d)) return reply('Atendemos só de segunda a sexta. Digite outra data no formato dia/mês, ex.: 21/12');
    s.date = isoDate(d);
    s.dateLabel = fmtDate(d);
    const free = freeSlots(s.date);
    if (!free.length) return reply(`Sem horários livres em ${s.dateLabel}. Digite outra data ou *menu* para voltar.`);
    s.step = 'choose_hour';
    s.free = free;
    const hours = free.map((h, i) => `${i + 1}️⃣ ${h}`).join('\n');
    return reply(`Horários livres em ${s.dateLabel}:\n${hours}\n\nDigite o número do horário.`);
  }

  // ---------- agendar: horário ----------
  if (s.step === 'choose_hour') {
    const idx = parseInt(text, 10) - 1;
    if (Number.isNaN(idx) || !s.free || !s.free[idx]) {
      return reply('Horário inválido. Digite o número do horário ou *menu* para voltar.');
    }
    s.hour = s.free[idx];
    s.step = 'ask_name';
    return reply(`Ótimo! *${s.classType}* em ${s.dateLabel} às ${s.hour}.\nQual é o seu nome completo?`);
  }

  // ---------- agendar: nome + telefone + confirmação ----------
  if (s.step === 'ask_name') {
    s.name = msg.body.trim();
    // Quando o WhatsApp entrega só o @lid, o número detectado não é
    // o telefone de verdade — aí o robô pergunta o telefone.
    if (phone.endsWith('@lid')) {
      s.step = 'ask_phone';
      return reply(`Prazer, ${s.name}! Qual é o seu telefone com DDD? Ex.: 11999998888`);
    }
    s.step = 'confirm';
    return reply(
      `Confirme seu agendamento:\n` +
      `📍 ${config.studio.name}\n` +
      `🧘 ${s.classType}\n` +
      `📅 ${s.dateLabel} às ${s.hour}\n` +
      `👤 ${s.name}\n\n` +
      `Digite *sim* para confirmar ou *não* para cancelar.`
    );
  }
  if (s.step === 'ask_phone') {
    const digits = (msg.body || '').replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 13) {
      return reply('Telefone inválido. Digite só os números com DDD, ex.: 11999998888');
    }
    s.phoneNumber = digits;
    s.typedPhone = digits;
    s.step = 'confirm';
    return reply(
      `Confirme seu agendamento:\n` +
      `📍 ${config.studio.name}\n` +
      `🧘 ${s.classType}\n` +
      `📅 ${s.dateLabel} às ${s.hour}\n` +
      `👤 ${s.name}\n` +
      `📱 ${digits}\n\n` +
      `Digite *sim* para confirmar ou *não* para cancelar.`
    );
  }
  if (s.step === 'confirm') {
    if (text === 'sim' || text === 'confirmar') {
      // Reconfere a disponibilidade: o horário pode ter sido
      // ocupado por outro cliente depois de ser exibido.
      const stillFree = freeSlots(s.date);
      if (!stillFree.includes(s.hour)) {
        if (!stillFree.length) {
          resetSession(phone);
          return reply(`Esse horário em ${s.dateLabel} acabou de ser ocupado e não há mais horários livres nesse dia. Digite *menu* e tente outro dia.`);
        }
        s.step = 'choose_hour';
        s.free = stillFree;
        const hours = stillFree.map((h, i) => `${i + 1}️⃣ ${h}`).join('\n');
        return reply(`Esse horário em ${s.dateLabel} acabou de ser ocupado por outro cliente.\n\nHorários ainda livres em ${s.dateLabel}:\n${hours}\n\nDigite o número do horário.`);
      }
      const all = loadAppointments();
      const booking = {
        id: Date.now().toString(),
        phone, phoneNumber: s.phoneNumber, name: s.name, classType: s.classType,
        date: s.date, hour: s.hour,
        createdAt: new Date().toISOString(),
      };
      all.push(booking);
      saveAppointments(all);
      // Google Agenda (se configurada): cria o evento e guarda o ID.
      // Se a Agenda falhar, o agendamento local continua valendo.
      const eventId = await calendar.createEvent(booking, config.slotMinutes);
      if (eventId) {
        booking.googleEventId = eventId;
        saveAppointments(all);
      }
      resetSession(phone);
      return reply(
        `✅ Agendamento confirmado!\n` +
        `*${config.studio.name}* — ${booking.classType}\n` +
        `📅 ${s.dateLabel} às ${s.hour}\n` +
        `👤 ${s.name}\n\n` +
        `Chegue 10 minutos antes. Para cancelar, digite *3* no menu.`
      );
    }
    resetSession(phone);
    return reply('Tudo bem, agendamento cancelado. Digite *menu* para começar de novo.');
  }

  // ---------- cancelar ----------
  if (s.step === 'cancel_choose') {
    const idx = parseInt(text, 10) - 1;
    if (Number.isNaN(idx) || !s.list || !s.list[idx]) {
      return reply('Número inválido. Digite o número do agendamento ou *menu* para voltar.');
    }
    const target = s.list[idx];
    const all = loadAppointments().filter((a) => a.id !== target.id);
    saveAppointments(all);
    // Google Agenda (se configurada): apaga o evento correspondente.
    if (target.googleEventId) await calendar.deleteEvent(target.googleEventId);
    resetSession(phone);
    return reply(`Agendamento de ${target.date.split('-').reverse().join('/')} às ${target.hour} cancelado. Digite *1* para agendar outro horário ou *menu* para voltar ao menu.`);
  }

  return reply('Digite *menu* para ver as opções.');
});

client.initialize();
