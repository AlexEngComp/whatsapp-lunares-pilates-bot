// Lunares Pilates — Google Agenda (opcional)
// Se não houver credencial configurada, o robô só grava no
// appointments.json local e segue funcionando normalmente.
// Para ativar, veja GOOGLE_AGENDA.md.

const fs = require('fs');
const path = require('path');

let calendar = null;
let auth = null;

function isConfigured() {
  return Boolean(process.env.GOOGLE_CALENDAR_ID) &&
    (process.env.GOOGLE_SERVICE_ACCOUNT_FILE ||
     process.env.GOOGLE_SERVICE_ACCOUNT_JSON ||
     fs.existsSync(path.join(__dirname, '..', 'google-service-account.json')));
}

function getCalendar() {
  if (calendar) return calendar;
  if (!isConfigured()) return null;
  // Carregado só quando configurado, para não quebrar quem não usa Agenda.
  const { google } = require('googleapis');
  const keyFile = process.env.GOOGLE_SERVICE_ACCOUNT_FILE ||
    path.join(__dirname, '..', 'google-service-account.json');
  const credentials = process.env.GOOGLE_SERVICE_ACCOUNT_JSON
    ? JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON)
    : undefined;
  auth = new google.auth.GoogleAuth({
    ...(credentials ? { credentials } : { keyFile }),
    scopes: ['https://www.googleapis.com/auth/calendar'],
  });
  calendar = google.calendar({ version: 'v3', auth });
  return calendar;
}

function formatPhone(booking) {
  const p = (booking.phoneNumber || booking.phone || '').replace(/@.*$/, '').replace(/\D/g, '');
  if (!p) return '';
  // 5511999999999 -> +55 (11) 99999-9999
  const m = p.match(/^(\d{2})(\d{2})(\d{4,5})(\d{4})$/);
  if (m) return `+${m[1]} (${m[2]}) ${m[3]}-${m[4]}`;
  // 11999999999 -> (11) 99999-9999
  const br = p.match(/^(\d{2})(\d{4,5})(\d{4})$/);
  if (br) return `(${br[1]}) ${br[2]}-${br[3]}`;
  return `+${p}`;
}

function calendarId() {
  return process.env.GOOGLE_CALENDAR_ID;
}

// Cria o evento. Devolve o ID do evento, ou null se não configurado/falhar.
// Nunca joga erro para cima: um agendamento confirmado no WhatsApp
// não pode ser perdido porque a Agenda falhou.
async function createEvent(booking, slotMinutes) {
  try {
    const cal = getCalendar();
    if (!cal) {
      console.log('Google Agenda: não configurada, agendamento só no arquivo local.');
      return null;
    }
    const start = new Date(`${booking.date}T${booking.hour}:00-03:00`);
    const end = new Date(start.getTime() + (slotMinutes || 60) * 60000);
    const res = await cal.events.insert({
      calendarId: calendarId(),
      requestBody: {
        summary: `${booking.classType} — ${booking.name}`,
        description: `Agendamento pelo WhatsApp do Lunares Pilates.\nCliente: ${booking.name}\nTelefone: ${formatPhone(booking)}`,
        start: { dateTime: start.toISOString(), timeZone: 'America/Sao_Paulo' },
        end: { dateTime: end.toISOString(), timeZone: 'America/Sao_Paulo' },
      },
    });
    console.log('Google Agenda: evento criado:', res.data.id);
    return res.data.id || null;
  } catch (e) {
    console.error('Google Agenda: não consegui criar o evento:', e.message);
    return null;
  }
}

async function deleteEvent(eventId) {
  try {
    const cal = getCalendar();
    if (!cal || !eventId) return;
    await cal.events.delete({ calendarId: calendarId(), eventId });
  } catch (e) {
    console.error('Google Agenda: não consegui apagar o evento:', e.message);
  }
}

module.exports = { isConfigured, createEvent, deleteEvent };
