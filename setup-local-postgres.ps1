if (!(Test-Path .env)) {
  Copy-Item .env.postgres.example .env
  Write-Host "Created .env from .env.postgres.example" -ForegroundColor Green
  Write-Host "Edit .env and replace YOUR_POSTGRES_PASSWORD before continuing." -ForegroundColor Yellow
  exit 0
}

npm.cmd run check:env
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

npm.cmd install
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

npx.cmd prisma generate
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

npx.cmd prisma migrate dev --name init
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

npx.cmd prisma db seed
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

npm.cmd run dev
