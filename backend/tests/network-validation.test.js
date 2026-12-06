const { test } = require('node:test');
const assert = require('node:assert/strict');

const {
    validateEnvironment
} = require('../config/env');


// ==========================================
// CONFIGURATION FICTIVE POUR LES TESTS
// ==========================================

const originalEnv = { ...process.env };

const validEnvironment = {

    NODE_ENV: 'production',

    PORT: '3000',

    BIND_HOST: '0.0.0.0',

    TRUST_PROXY_IP: '172.30.50.2',

    HTTPS_ENABLED: 'false',

    HTTPS_PORT: '3443',

    PASSWORD_HASH:
        '$2b$12$' + 'A'.repeat(53),

    SESSION_SECRET:
        'a'.repeat(128),
        RECRUITER_ENCRYPTION_KEY:
     'b'.repeat(64),

    REDIS_URL:
        'redis://:test-password@redis:6379',

    ALLOWED_ORIGINS:
        'https://localhost:8443'

};


// ==========================================
// FONCTION DE TEST
// ==========================================

function withEnvironment(overrides, callback) {

    try {

        process.env = {

            ...originalEnv,

            ...validEnvironment,

            ...overrides

        };

        callback();

    } finally {

        process.env = { ...originalEnv };

    }

}


// ==========================================
// TEST 1 : CONFIGURATION VALIDE
// ==========================================

test('Production : configuration valide', () => {

    withEnvironment({}, () => {

        assert.doesNotThrow(
            () => validateEnvironment()
        );

    });

});


// ==========================================
// TEST 2 : PROXY NON AUTORISE
// ==========================================

test('Production : proxy incorrect refuse', () => {

    withEnvironment({

        TRUST_PROXY_IP: '172.30.50.99'

    }, () => {

        assert.throws(
            () => validateEnvironment()
        );

    });

});


// ==========================================
// TEST 3 : PROXY ABSENT
// ==========================================

test('Production : proxy absent refuse', () => {

    withEnvironment({

        TRUST_PROXY_IP: ''

    }, () => {

        assert.throws(
            () => validateEnvironment()
        );

    });

});


// ==========================================
// TEST 4 : ADRESSE IP INVALIDE
// ==========================================

test('Production : adresse proxy invalide refusee', () => {

    withEnvironment({

        TRUST_PROXY_IP: '999.999.999.999'

    }, () => {

        assert.throws(
            () => validateEnvironment()
        );

    });

});


// ==========================================
// TEST 5 : ADRESSE D'ECOUTE INCORRECTE
// ==========================================

test('Production Docker : bind local refuse', () => {

    withEnvironment({

        BIND_HOST: '127.0.0.1'

    }, () => {

        assert.throws(
            () => validateEnvironment()
        );

    });

});


// ==========================================
// TEST 6 : ECOUTE PUBLIQUE EN DEVELOPPEMENT
// ==========================================

test('Developpement : bind public refuse', () => {

    withEnvironment({

        NODE_ENV: 'development',

        BIND_HOST: '0.0.0.0',

        TRUST_PROXY_IP: ''

    }, () => {

        assert.throws(
            () => validateEnvironment()
        );

    });

});


// ==========================================
// TEST 7 : TRUST PROXY EN DEVELOPPEMENT
// ==========================================

test('Developpement : trust proxy refuse', () => {

    withEnvironment({

        NODE_ENV: 'development',

        BIND_HOST: '127.0.0.1',

        TRUST_PROXY_IP: '172.30.50.2'

    }, () => {

        assert.throws(
            () => validateEnvironment()
        );

    });

});


// ==========================================
// TEST 8 : DEVELOPPEMENT LOCAL VALIDE
// ==========================================

test('Developpement : configuration locale valide', () => {

    withEnvironment({

        NODE_ENV: 'development',

        BIND_HOST: '127.0.0.1',

        TRUST_PROXY_IP: ''

    }, () => {

        assert.doesNotThrow(
            () => validateEnvironment()
        );

    });

});
test('Chiffrement : cle absente refusee', () => {

    withEnvironment({

        RECRUITER_ENCRYPTION_KEY: ''

    }, () => {

        assert.throws(() => validateEnvironment());

    });

});

test('Chiffrement : cle invalide refusee', () => {

    withEnvironment({

        RECRUITER_ENCRYPTION_KEY: '123456'

    }, () => {

        assert.throws(() => validateEnvironment());

    });

});