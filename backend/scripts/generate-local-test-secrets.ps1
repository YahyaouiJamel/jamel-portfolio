# ==========================================
# GENERATION DES SECRETS DE TEST LOCAL
# ==========================================

$ErrorActionPreference = "Stop"

$backendDir = Split-Path -Parent $PSScriptRoot

$backendEnv = Join-Path $backendDir ".env.local-test"

$redisEnv = Join-Path $backendDir ".env.redis.local-test"

# ==========================================
# PROTECTION CONTRE L'ECRASEMENT
# ==========================================

if ((Test-Path $backendEnv) -or (Test-Path $redisEnv)) {

    throw "Les fichiers de secrets existent deja."

}

# ==========================================
# SAISIE SECURISEE DU MOT DE PASSE
# ==========================================

$password = Read-Host "Mot de passe du portfolio de test" -AsSecureString

$confirmation = Read-Host "Confirmer le mot de passe" -AsSecureString

$ptr1 = [IntPtr]::Zero
$ptr2 = [IntPtr]::Zero

$oldEncoding = $OutputEncoding

try {

    $ptr1 = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)

    $ptr2 = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($confirmation)

    $plainPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr1)

    $plainConfirmation = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr2)

    if ($plainPassword -cne $plainConfirmation) {

        throw "Les mots de passe ne correspondent pas."

    }

    if ($plainPassword.Length -lt 16) {

        throw "Le mot de passe doit contenir au moins 16 caracteres."

    }

    if ([Text.Encoding]::UTF8.GetByteCount($plainPassword) -gt 72) {

        throw "Le mot de passe ne doit pas depasser 72 octets."

    }

    # ==========================================
    # GENERATION BCRYPT ET CRYPTO
    # ==========================================

    $nodeCode = @'
const bcrypt = require('bcrypt');
const crypto = require('node:crypto');
const fs = require('node:fs');

const password = JSON.parse(fs.readFileSync(0, 'utf8'));

const secrets = {
    passwordHash: bcrypt.hashSync(password, 12),
    sessionSecret: crypto.randomBytes(64).toString('hex'),
    redisPassword: crypto.randomBytes(32).toString('hex')
};

process.stdout.write(JSON.stringify(secrets));
'@

    Push-Location $backendDir

    try {

        $OutputEncoding = New-Object System.Text.UTF8Encoding($false)

        $result = ConvertTo-Json -InputObject $plainPassword -Compress |
            node -e $nodeCode

        if ($LASTEXITCODE -ne 0) {

            throw "Echec de la generation des secrets."

        }

        $secrets = $result | ConvertFrom-Json

    } finally {

        Pop-Location

    }

    # ==========================================
    # CONFIGURATION BACKEND
    # ==========================================

    $backendContent = @"
NODE_ENV=production
PORT=3000
BIND_HOST=0.0.0.0
PASSWORD_HASH=$($secrets.passwordHash)
SESSION_SECRET=$($secrets.sessionSecret)
TRUST_PROXY_IP=172.30.50.2
DOMAIN=localhost
ACME_EMAIL=
ALLOWED_ORIGINS=https://localhost:8443
REDIS_URL=redis://:$($secrets.redisPassword)@redis:6379
HTTPS_ENABLED=false
HTTPS_PORT=3443
TLS_CERT_PATH=
TLS_KEY_PATH=
"@

    # ==========================================
    # CONFIGURATION REDIS
    # ==========================================

    $redisContent = @"
REDIS_PASSWORD=$($secrets.redisPassword)
"@

    $utf8 = New-Object System.Text.UTF8Encoding($false)

    [IO.File]::WriteAllText(
        $backendEnv,
        $backendContent + "`n",
        $utf8
    )

    [IO.File]::WriteAllText(
        $redisEnv,
        $redisContent + "`n",
        $utf8
    )

    Write-Host "[OK] Secrets backend generes." -ForegroundColor Green

    Write-Host "[OK] Secrets Redis generes." -ForegroundColor Green

    Write-Host "[OK] Aucun secret affiche." -ForegroundColor Green

} finally {

    $OutputEncoding = $oldEncoding

    if ($ptr1 -ne [IntPtr]::Zero) {

        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr1)

    }

    if ($ptr2 -ne [IntPtr]::Zero) {

        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr2)

    }

    Remove-Variable plainPassword, plainConfirmation, secrets, result, backendContent, redisContent -ErrorAction SilentlyContinue

}