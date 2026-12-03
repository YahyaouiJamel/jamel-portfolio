$ErrorActionPreference = "Stop"

$backendDir = Split-Path -Parent $PSScriptRoot

$envFile = Join-Path $backendDir ".env.production"
$redisFile = Join-Path $backendDir ".env.redis.production"

$envExample = Join-Path $backendDir ".env.production.example"
$redisExample = Join-Path $backendDir ".env.redis.production.example"

$utf8 = New-Object System.Text.UTF8Encoding($false)

# Protection des secrets existants

if ((Test-Path $envFile) -or (Test-Path $redisFile)) {
    throw "Fichiers de production existants. Generation annulee."
}

if (-not (Test-Path $envExample)) {
    throw "Modele backend introuvable."
}

if (-not (Test-Path $redisExample)) {
    throw "Modele Redis introuvable."
}

function Convert-SecureStringToPlain($value) {
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($value)

    try {
        return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    }
    finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
    }
}

try {
    $password = Read-Host "Mot de passe de production" -AsSecureString
    $confirmation = Read-Host "Confirmer le mot de passe" -AsSecureString

    $plain = Convert-SecureStringToPlain $password
    $confirm = Convert-SecureStringToPlain $confirmation

    if ($plain -cne $confirm) {
        throw "Les mots de passe ne correspondent pas."
    }

    if ($plain.Length -lt 16) {
        throw "Minimum 16 caracteres."
    }

    if ([Text.Encoding]::UTF8.GetByteCount($plain) -gt 72) {
        throw "Maximum 72 octets UTF-8."
    }

    Push-Location $backendDir

    try {
        $nodeScript = @'
const bcrypt = require('bcrypt');
const crypto = require('node:crypto');
const fs = require('node:fs');

const password = JSON.parse(fs.readFileSync(0, 'utf8'));

const redisPassword = crypto.randomBytes(32).toString('hex');

const secrets = {
    PASSWORD_HASH: bcrypt.hashSync(password, 12),
    SESSION_SECRET: crypto.randomBytes(64).toString('hex'),
    REDIS_PASSWORD: redisPassword,
    REDIS_URL: `redis://:${redisPassword}@redis:6379`
};

if (!bcrypt.compareSync(password, secrets.PASSWORD_HASH)) {
    process.exit(1);
}

process.stdout.write(JSON.stringify(secrets));
'@

        $previousEncoding = $OutputEncoding

        try {
            $OutputEncoding = $utf8

            $result = (ConvertTo-Json -InputObject $plain -Compress) |
                node -e $nodeScript

            if ($LASTEXITCODE -ne 0) {
                throw "Generation impossible."
            }
        }
        finally {
            $OutputEncoding = $previousEncoding
        }

        $secrets = $result | ConvertFrom-Json
    }
    finally {
        Pop-Location
    }

    $lines = Get-Content $envExample

    foreach ($key in @("PASSWORD_HASH", "SESSION_SECRET", "REDIS_URL")) {
        if (@($lines | Where-Object { $_ -eq "$key=" }).Count -ne 1) {
            throw "Modele invalide : $key"
        }
    }

    $updatedLines = foreach ($line in $lines) {
        if ($line -match '^(PASSWORD_HASH|SESSION_SECRET|REDIS_URL)=$') {
            $key = $Matches[1]
            "$key=$($secrets.$key)"
        }
        else {
            $line
        }
    }

    [IO.File]::WriteAllLines(
        $envFile,
        [string[]]$updatedLines,
        $utf8
    )

    [IO.File]::WriteAllText(
        $redisFile,
        "REDIS_PASSWORD=$($secrets.REDIS_PASSWORD)`n",
        $utf8
    )

    Write-Host "[OK] Secrets backend generes." -ForegroundColor Green
    Write-Host "[OK] Secret Redis separe." -ForegroundColor Green
    Write-Host "[OK] Hash bcrypt verifie." -ForegroundColor Green
}
finally {
    Remove-Variable plain, confirm, password, confirmation, result, secrets, updatedLines -ErrorAction SilentlyContinue
}