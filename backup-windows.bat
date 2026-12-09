@echo off
REM Lunares Pilates — backup da sessao do WhatsApp e dos agendamentos
REM Clique duas vezes. Cria uma pasta na Area de Trabalho com a data de hoje.
set DEST=%USERPROFILE%\Desktop\backup-lunares-%date:~6,4%-%date:~3,2%-%date:~0,2%
mkdir "%DEST%" 2>nul
xcopy /E /I /Y "%~dp0src\.wwebjs_auth" "%DEST%\.wwebjs_auth" >nul
copy /Y "%~dp0src\appointments.json" "%DEST%\" >nul
echo Backup feito em:
echo %DEST%
echo.
echo Guarde essa pasta num lugar seguro e nao compartilhe:
echo ela tem a sessao do WhatsApp do estudio.
pause
