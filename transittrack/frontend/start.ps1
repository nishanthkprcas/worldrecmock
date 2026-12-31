$ErrorActionPreference = "Stop"

if (-not (Test-Path "node_modules")) {
    npm.cmd install
}

npx.cmd expo start
