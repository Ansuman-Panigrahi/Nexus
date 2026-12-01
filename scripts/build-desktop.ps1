$ErrorActionPreference = "Stop"
$env:PATH = "$env:USERPROFILE\.cargo\bin;$env:PATH"
Write-Host "Building Nexus Windows Desktop (.exe / .msi)..." -ForegroundColor Cyan
npm.cmd --workspace=apps/desktop run tauri:build
Write-Host "Desktop build complete!" -ForegroundColor Green
