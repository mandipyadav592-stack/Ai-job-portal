$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

$root = Split-Path -Parent $PSScriptRoot
$frontend = Join-Path $root "frontend"
$zipPath = Join-Path $root "frontend_deploy.zip"

Push-Location $frontend
try {
    npm ci
    npm run build:amplify
}
finally {
    Pop-Location
}

if (Test-Path -LiteralPath $zipPath) {
    Remove-Item -LiteralPath $zipPath
}

Compress-Archive -Path (Join-Path $frontend "dist\*") -DestinationPath $zipPath -Force
Write-Host "Created $zipPath"
