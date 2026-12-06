const { isIP } = require('node:net');
function validateEnvironment() {

    const errors = [];

    const env = process.env;

    const isProduction = env.NODE_ENV === 'production';

    const httpsEnabled = env.HTTPS_ENABLED === 'true';


    // ==========================================
    // 1. NODE_ENV
    // ==========================================

    if (!['development', 'production', 'test'].includes(env.NODE_ENV)) {

        errors.push(
            'NODE_ENV doit etre development, production ou test.'
        );

    }


    // ==========================================
    // 2. PORTS
    // ==========================================

    function isValidPort(value) {

        return /^\d+$/.test(value || '') &&
            Number.isInteger(Number(value)) &&
            Number(value) >= 1 &&
            Number(value) <= 65535;

    }

    if (!isValidPort(env.PORT)) {

        errors.push('PORT invalide.');

    }

    if (!isValidPort(env.HTTPS_PORT)) {

        errors.push('HTTPS_PORT invalide.');

    }


    // ==========================================
    // 3. PASSWORD HASH
    // ==========================================

    const bcryptPattern =
        /^\$2[ab]\$(0[4-9]|[12][0-9]|3[01])\$[./A-Za-z0-9]{53}$/;

    if (!bcryptPattern.test(env.PASSWORD_HASH || '')) {

        errors.push('PASSWORD_HASH : format bcrypt invalide.');

    }


    // ==========================================
    // 4. SESSION SECRET
    // ==========================================

    if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 64) {

        errors.push(
            'SESSION_SECRET doit contenir au moins 64 caracteres.'
        );

    }


    // ==========================================
    // 5. REDIS
    // ==========================================

    if (isProduction && !env.REDIS_URL) {

        errors.push(
            'REDIS_URL obligatoire en production.'
        );

    }

    if (env.REDIS_URL) {

        try {

            const redisUrl = new URL(env.REDIS_URL);

            if (
                !['redis:', 'rediss:'].includes(redisUrl.protocol) ||
                !redisUrl.hostname
            ) {

                errors.push('REDIS_URL invalide.');

            }

        } catch {

            errors.push('REDIS_URL invalide.');

        }

    }


    // ==========================================
    // 6. ALLOWED ORIGINS
    // ==========================================

    const origins = (env.ALLOWED_ORIGINS || '')
        .split(',')
        .map(origin => origin.trim())
        .filter(Boolean);

    if (origins.length === 0) {

        errors.push(
            'ALLOWED_ORIGINS doit contenir au moins une origine.'
        );

    }

    for (const origin of origins) {

        try {

            const url = new URL(origin);

            if (
                !['http:', 'https:'].includes(url.protocol) ||
                url.origin !== origin
            ) {

                errors.push(
                    'ALLOWED_ORIGINS contient une origine invalide.'
                );

                continue;

            }

            if (isProduction && url.protocol !== 'https:') {

                errors.push(
                    'HTTPS obligatoire pour les origines de production.'
                );

            }

        } catch {

            errors.push(
                'ALLOWED_ORIGINS contient une origine invalide.'
            );

        }

    }


    // ==========================================
    // 7. HTTPS
    // ==========================================

    if (!['true', 'false'].includes(env.HTTPS_ENABLED)) {

        errors.push(
            'HTTPS_ENABLED doit etre true ou false.'
        );

    }

    if (httpsEnabled) {

        if (!env.TLS_CERT_PATH) {

            errors.push(
                'TLS_CERT_PATH obligatoire lorsque HTTPS est active.'
            );

        }

        if (!env.TLS_KEY_PATH) {

            errors.push(
                'TLS_KEY_PATH obligatoire lorsque HTTPS est active.'
            );

        }

    }


// ==========================================
// 8. CONFIGURATION RESEAU ET TRUST PROXY
// ==========================================

const bindHost = env.BIND_HOST || '127.0.0.1';

const trustProxyIP = env.TRUST_PROXY_IP || '';

if (!['127.0.0.1', '0.0.0.0'].includes(bindHost)) {

    errors.push(
        'BIND_HOST doit etre 127.0.0.1 ou 0.0.0.0.'
    );

}

if (trustProxyIP && isIP(trustProxyIP) !== 4) {

    errors.push(
        'TRUST_PROXY_IP doit etre une adresse IPv4 valide.'
    );

}

if (isProduction && !httpsEnabled) {

    if (bindHost !== '0.0.0.0') {

        errors.push(
            'BIND_HOST doit etre 0.0.0.0 en production Docker.'
        );

    }

    if (trustProxyIP !== '172.30.50.2') {

        errors.push(
            'TRUST_PROXY_IP doit correspondre a Caddy.'
        );

    }

} else {

    if (bindHost !== '127.0.0.1') {

        errors.push(
            'BIND_HOST doit rester local hors mode reverse proxy.'
        );

    }

    if (trustProxyIP) {

        errors.push(
            'TRUST_PROXY_IP doit etre vide hors mode reverse proxy.'
        );

    }

}
// ==========================================
// VALIDATION DE LA CLE RECRUTEUR
// ==========================================

if (!/^[a-fA-F0-9]{64}$/.test(
    env.RECRUITER_ENCRYPTION_KEY || ''
)) {
    errors.push(
        'RECRUITER_ENCRYPTION_KEY invalide ou absente.'
    );
}

// ==========================================
// 9. VALIDATION FINALE
// ==========================================

    if (errors.length > 0) {

        console.error(
            '[Configuration] Variables environnement invalides :'
        );

        for (const error of errors) {

            console.error(` - ${error}`);

        }

        throw new Error(
            'Configuration environnement invalide.'
        );

    }

    console.log(
        '[Configuration] Variables environnement validees.'
    );

}


module.exports = {

    validateEnvironment

};