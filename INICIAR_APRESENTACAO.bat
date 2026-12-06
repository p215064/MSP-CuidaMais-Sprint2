@echo off
setlocal EnableExtensions
title Cuida+ Sprint 2
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 goto sem_node
if not exist "prototype\package.json" goto ficheiros

if /i "%~1"=="--verificar" (
  if not exist "prototype\node_modules" (
    echo As dependencias ainda nao estao instaladas. Executa uma vez sem opcoes.
    pause
    exit /b 1
  )
  echo Node.js, dependencias e ficheiros do prototipo encontrados.
  echo O arranque completo abre a aplicacao em http://127.0.0.1:3000
  pause
  exit /b 0
)

if not exist "prototype\node_modules" (
  echo A instalar as dependencias. Este passo so e necessario na primeira execucao.
  cd /d "%~dp0prototype"
  call npm install
  if errorlevel 1 goto falha
  cd /d "%~dp0"
)

echo A iniciar o Cuida+...
start "Cuida+ Servidor" cmd /k "cd /d "%~dp0prototype" && npm run dev -- --host 127.0.0.1 --port 3000"

powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$ok=$false; 1..45 | ForEach-Object { if (-not $ok) { try { $r=Invoke-RestMethod -Uri 'http://127.0.0.1:3000/api/health' -TimeoutSec 1; if ($r.status -eq 'ok') { $ok=$true } } catch {}; if (-not $ok) { Start-Sleep -Milliseconds 500 } } }; if (-not $ok) { Write-Host 'O servidor nao respondeu dentro do tempo previsto.'; exit 1 }; Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:3000/api/reset' | Out-Null; Write-Host 'Dados de demonstracao repostos.'"
if errorlevel 1 goto falha

if /i not "%CUIDA_DEMO_SEM_NAVEGADOR%"=="1" start "" "http://127.0.0.1:3000"

echo.
echo O Cuida+ esta pronto para a apresentacao.
echo Os dados foram repostos e a configuracao Instituicao esta ativa.
echo.
echo Para terminar, fecha a janela com o titulo Cuida+ Servidor.
echo Nao e necessario voltar a executar este ficheiro durante a apresentacao.
echo.
pause
exit /b 0

:sem_node
echo Node.js 20 ou superior nao foi encontrado.
echo Instala o Node.js e volta a executar este ficheiro.
pause
exit /b 1

:ficheiros
echo A pasta prototype nao foi encontrada.
echo Mantem este ficheiro na raiz da pasta entrega-sprint-2.
pause
exit /b 1

:falha
echo.
echo Nao foi possivel preparar a demonstracao.
echo Se uma janela do servidor tiver aberto, fecha-a e tenta novamente.
echo Em alternativa, abre o PDF e usa as capturas das paginas 24 a 30.
pause
exit /b 1
