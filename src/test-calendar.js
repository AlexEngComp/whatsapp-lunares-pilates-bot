// Teste isolado do Google Agenda — sem passar pelo WhatsApp.
// Uso: set GOOGLE_CALENDAR_ID=primary && node src\test-calendar.js
// Cria um evento de teste amanha as 10h e mostra o ID ou o erro exato.
const calendar = require('./calendar');

(async () => {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const date = tomorrow.toISOString().slice(0, 10);
  console.log('Agenda configurada:', calendar.isConfigured());
  console.log('GOOGLE_CALENDAR_ID:', process.env.GOOGLE_CALENDAR_ID || '(vazio)');
  const id = await calendar.createEvent(
    { date, hour: '10:00', classType: 'Pilates Reformer', name: 'Teste Ginga', phone: 'teste' },
    60
  );
  console.log('ID do evento criado:', id);
  if (id) console.log('OK — procure o evento "Pilates Reformer — Teste Ginga" no Google Agenda em', date, 'as 10h.');
  else console.log('FALHOU — veja a linha de erro acima.');
})();
