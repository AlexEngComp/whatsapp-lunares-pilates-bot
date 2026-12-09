# Rodar no seu PC Windows

Use para testar e para rodar provisoriamente, sem pagar nada.
O PC precisa ficar ligado: se desligar, dormir ou reiniciar,
o robô para e ninguém consegue agendar até você ligar de novo.

## 1. Instalar o necessário (só na primeira vez)

1. Instale o **Node.js 20 LTS** em https://nodejs.org
   (marque a opção de instalar as ferramentas extras, se aparecer).
2. Instale o **Git para Windows** em https://git-scm.com/download/win
3. Confira no Prompt de Comando:
   ```cmd
   node -v
   npm -v
   git --version
   ```

No Windows não precisa instalar o Chromium separado:
o `npm install` já baixa o navegador que o robô usa.

## 2. Baixar o robô

```cmd
git clone https://github.com/AlexEngComp/whatsapp-lunares-pilates-bot.git
cd whatsapp-lunares-pilates-bot
npm install
npx puppeteer browsers install chrome
```

O último comando baixa o Chrome que o robô usa. Sem ele,
o `npm start` dá o erro "Could not find Chrome".

## 3. Ligar o robô

```cmd
npm start
```

Ou clique duas vezes em `start-windows.bat`.

Aparece um QR Code no terminal. Escaneie com o WhatsApp
do Lunares Pilates. Depois disso, deixe a janela aberta.

## 4. Não deixar o PC dormir

Configurações → Sistema → Energia e bateria:
- Tela: nunca desligar (ou o tempo que preferir)
- Suspensão: **Nunca**

Se for notebook, configure para não suspender ao fechar a tampa
enquanto estiver na tomada.

## 5. Ligar sozinho ao iniciar o Windows (opcional)

1. Aperte `Win + R`, digite `shell:startup` e Enter.
2. Crie um atalho para `start-windows.bat` dentro dessa pasta.
3. Na próxima vez que o Windows iniciar, o robô abre junto.
   Você ainda precisa escanear o QR só na primeira vez;
   depois a sessão fica salva em `src\.wwebjs_auth`.

## 6. Backup

Copie de tempos em tempos estas duas pastas/arquivos:
- `src\.wwebjs_auth` — sessão do WhatsApp (sem ela, precisa escanear o QR de novo)
- `src\appointments.json` — agendamentos

## Limites de rodar no PC

- Se o PC desligar, reiniciar ou perder a internet, o robô para.
- Não feche a janela do terminal enquanto o robô estiver rodando.
- Para o estúdio em produção, uma VPS continua mais confiável
  (Oracle grátis com CNPJ do estúdio, ou Railway a ~US$ 6–10/mês).
