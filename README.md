# Robô de WhatsApp — Lunares Pilates

Agendamento automático no WhatsApp, segunda a sexta, das 8h às 20h.

## O que o robô faz

- Menu: agendar, ver agendamentos, cancelar, horários, falar com atendente
- Agendar: tipo de aula → dia (próximos 5 dias úteis) → horário livre → nome → confirmação
- Guarda os agendamentos em `src/appointments.json`
- Volta ao menu digitando `menu` a qualquer momento

## Fluxo

```
Cliente: oi
Bot: Olá! Aqui é o Lunares Pilates... 1 Agendar / 2 Ver / 3 Cancelar / 4 Horários / 5 Atendente
Cliente: 1
Bot: Qual tipo de aula? 1 Reformer / 2 Mat / 3 Avaliação inicial
Cliente: 1
Bot: Qual dia? 1 seg 09/12 / 2 ter 10/12 ...
Cliente: 2
Bot: Horários livres... 1 08:00 / 2 09:00 ...
Cliente: 3
Bot: Qual é o seu nome completo?
Cliente: Maria Silva
Bot: Confirme... digite sim
Cliente: sim
Bot: ✅ Agendamento confirmado!
```

## Como rodar (protótipo com QR Code)

```bash
cd whatsapp-lunares-pilates-bot
npm install
npm start
```

1. Aparece um QR Code no terminal
2. Abra o WhatsApp do estúdio no celular → Aparelhos conectados → Conectar um aparelho → escaneie
3. Mande `oi` de outro celular para o número do estúdio e teste o fluxo

> A sessão fica salva em `src/.wwebjs_auth` — não apague, senão precisa escanear de novo. Não compartilhe essa pasta.

## Configurar

Tudo em `src/config.js`:

- `studio.days`, `openHour: 8`, `closeHour: 20`
- `slotMinutes: 60` — troque para 50 se a aula for de 50 min
- `classTypes` — tipos de aula (hoje: Reformer, Mat, Avaliação inicial)
- `capacityPerSlot: 1` — 1 = individual. Aumente se for turma.

## O que falta confirmar com o estúdio

- [ ] Tipos de aula e duração exata
- [ ] É individual ou turma? Quantas vagas por horário?
- [ ] Primeira aula precisa de avaliação? Tem valor diferente?
- [ ] Quer lembrete automático antes da aula? (ex.: 1 dia antes / 2h antes)
- [ ] Quer integrar com Google Agenda ou planilha, ou só o arquivo JSON já resolve?
- [ ] Número do WhatsApp do estúdio é o mesmo do atendimento, ou um número só para o robô?

## Para produção — caminho oficial

Este protótipo usa `whatsapp-web.js` (não oficial, via QR). Funciona bem para testar e para volume baixo, mas a Meta pode bloquear.

Para um estúdio em produção, o recomendado é a **API oficial do WhatsApp Business (Meta Cloud API)**:
mesmo fluxo de agendamento, só muda a camada de envio/recebimento, sem QR Code e sem risco de bloqueio do número. Precisa de conta Meta Business e número comercial.

## Arquivos

- `src/index.js` — bot completo
- `src/config.js` — horários, tipos de aula, mensagens
- `src/appointments.json` — agendamentos salvos
- `package.json` — dependências
