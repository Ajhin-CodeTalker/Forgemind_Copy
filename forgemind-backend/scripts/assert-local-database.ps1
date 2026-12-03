# Legacy verification scripts use psql with this exact local target.
Push-Location (Join-Path $PSScriptRoot '..')
try {
  & node -e "const {assertLocalDatabase}=require('./scripts/local-database-guard.cjs');assertLocalDatabase();if(process.env.DB_NAME!=='forgemind_dev'||Number(process.env.DB_PORT||5432)!==5432)throw Error('Legacy psql target differs from guarded configuration');"
  if ($LASTEXITCODE -ne 0) { throw 'Local development database guard failed. No verification commands were run.' }
} finally { Pop-Location }
