$ErrorActionPreference = "Stop"

$backendDir = Split-Path -Parent $PSScriptRoot
$envPath = Join-Path $backendDir ".env.local-test"

if (-not (Test-Path $envPath)) {
    throw "Fichier .env.local-test introuvable."
}

$securePassword = Read-Host "Nouveau mot de passe (6 caracteres minimum)" -AsSecureString
$secureConfirm = Read-Host "Confirmer le mot de passe" -AsSecureString

$bstr1 = [IntPtr]::Zero
$bstr2 = [IntPtr]::Zero

try {
    $bstr1 = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
    $bstr2 = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureConfirm)

    $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr1)
    $confirm = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr2)

    if ($password -cne $confirm) {
        throw "Les mots de passe ne correspondent pas."
    }

if ($password.Length -lt 6) {
    throw "Le mot de passe doit contenir au moins 6 caracteres."
}

    if ([Text.Encoding]::UTF8.GetByteCount($password) -gt 72) {
        throw "Le mot de passe depasse la limite bcrypt de 72 octets."
    }

    $content = [IO.File]::ReadAllText($envPath)

    $pattern = '(?m)^PASSWORD_HASH=[^\r\n]*'

    if ([regex]::Matches($content, $pattern).Count -ne 1) {
        throw "PASSWORD_HASH absent ou duplique."
    }

    Push-Location $backendDir

    try {
        $nodeScript = @'
const fs = require('node:fs');
const bcrypt = require('bcrypt');

try {
    const password = JSON.parse(fs.readFileSync(0, 'utf8'));
    const hash = bcrypt.hashSync(password, 12);

    if (!bcrypt.compareSync(password, hash)) {
        process.exit(1);
    }

    process.stdout.write(hash);
} catch {
    process.exit(1);
}
'@

        $previousEncoding = $OutputEncoding

        try {
            $OutputEncoding = New-Object System.Text.UTF8Encoding($false)
            $jsonPassword = ConvertTo-Json -InputObject $password -Compress
            $hash = $jsonPassword | node -e $nodeScript

            if ($LASTEXITCODE -ne 0) {
                throw "Echec de la generation bcrypt."
            }
        }
        finally {
            $OutputEncoding = $previousEncoding
        }
    }
    finally {
        Pop-Location
    }

    if ($hash -cnotmatch '^\$2[ab]\$12\$[./A-Za-z0-9]{53}$') {
        throw "Hash bcrypt invalide."
    }

    $newContent = [regex]::Replace(
        $content,
        $pattern,
        [System.Text.RegularExpressions.MatchEvaluator]{
            param($match)
            return "PASSWORD_HASH=$hash"
        }
    )

    [IO.File]::WriteAllText(
        $envPath,
        $newContent,
        (New-Object System.Text.UTF8Encoding($false))
    )

    Write-Host "[OK] Nouveau mot de passe configure." -ForegroundColor Green
    Write-Host "[OK] Hash bcrypt valide - cout 12." -ForegroundColor Green
    Write-Host "[OK] Autres parametres conserves." -ForegroundColor Green
    Write-Host "[INFO] Reconfiguration Docker necessaire." -ForegroundColor Cyan
}
finally {
    if ($bstr1 -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr1)
    }

    if ($bstr2 -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr2)
    }

    Remove-Variable password, confirm, jsonPassword, hash, content, newContent, securePassword, secureConfirm -ErrorAction SilentlyContinue
}