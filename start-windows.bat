@echo off
REM Lunares Pilates — iniciar o robo no Windows
REM Clique duas vezes neste arquivo. Deixe a janela aberta.
cd /d "%~dp0"
REM Google Agenda: ID da agenda "Alex Morais" (veja GOOGLE_AGENDA.md).
REM ATENCAO: nao use "primary" aqui. Com conta de servico, "primary"
REM e o calendario da propria conta de servico, que ninguem ve.
REM O ID certo esta em Configuracoes > Alex Morais > Integrar agenda.
set GOOGLE_CALENDAR_ID=primary
REM Chrome baixado pelo Puppeteer (versao 159). Sem isso o robo nao
REM acha o Chrome e falha com "Could not find Chrome".
set PUPPETEER_EXECUTABLE_PATH=%USERPROFILE%\.cache\puppeteer\chrome\win64-159.0.8154.59\chrome-win64\chrome.exe
echo Iniciando o robo do Lunares Pilates...
echo Se for a primeira vez, escaneie o QR Code com o WhatsApp do estudio.
npm start
pause
