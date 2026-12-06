const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const {
    generateToken,
    hashToken,
    isValidToken
} = require('../services/recruiter-token.service');

const {
    encryptToken,
    decryptToken
} = require('../services/recruiter-encryption.service');

process.env.RECRUITER_ENCRYPTION_KEY =
    crypto.randomBytes(32).toString('hex');

test('Recruteur : jeton valide', () => {
    assert.equal(isValidToken(generateToken()), true);
});

test('Recruteur : jeton invalide refuse', () => {
    assert.equal(isValidToken('123456'), false);
});

test('Recruteur : jetons uniques', () => {
    assert.notEqual(generateToken(), generateToken());
});

test('Recruteur : empreinte SHA-256', () => {
    assert.match(hashToken(generateToken()), /^[a-f0-9]{64}$/);
});

test('Chiffrement : recuperation du jeton original', () => {
    const token = generateToken();
    const encrypted = encryptToken(token);

    assert.equal(decryptToken(encrypted), token);
});

test('Chiffrement : jeton absent en clair', () => {
    const token = generateToken();
    const encrypted = encryptToken(token);

    assert.equal(
        JSON.stringify(encrypted).includes(token),
        false
    );
});

test('Chiffrement : IV unique', () => {
    const token = generateToken();

    assert.notEqual(
        encryptToken(token).iv,
        encryptToken(token).iv
    );
});

test('Chiffrement : donnees falsifiees refusees', () => {
    const encrypted = encryptToken(generateToken());

    encrypted.tag = '00'.repeat(16);

    assert.throws(() => decryptToken(encrypted));
});

test('Chiffrement : mauvaise cle refusee', () => {
    const encrypted = encryptToken(generateToken());
    const originalKey = process.env.RECRUITER_ENCRYPTION_KEY;

    try {
        process.env.RECRUITER_ENCRYPTION_KEY =
            crypto.randomBytes(32).toString('hex');

        assert.throws(() => decryptToken(encrypted));
    } finally {
        process.env.RECRUITER_ENCRYPTION_KEY = originalKey;
    }
});
const {
    createAccess,
    verifyAccess,
    recoverLink,
    revokeAccess,
    updatePermissions,
    getActiveAccess
} = require('../services/recruiter-access.service');

function createFakeRedis() {

    const storage = new Map();

    return {
        async set(key, value, options = {}) {
            if (options.NX && storage.has(key)) return null;
            if (options.XX && !storage.has(key)) return null;

            storage.set(key, value);
            return 'OK';
        },

        async get(key) {
            return storage.get(key) ?? null;
        },

        async del(key) {
            return storage.delete(key) ? 1 : 0;
        }
    };
}

test('Acces : creation et verification', async () => {
    const redis = createFakeRedis();
    const access = await createAccess(redis, 'Recruteur test');

    const verified = await verifyAccess(redis, access.token);

    assert.equal(verified.id, access.id);
    assert.equal(verified.expiresAt, null);
    assert.deepEqual(verified.allowedDocuments, []);
});

test('Acces : recuperation du lien original', async () => {
    const redis = createFakeRedis();
    const access = await createAccess(redis, 'Recruteur test');

    const link = await recoverLink(
        redis,
        hashToken(access.token)
    );

    assert.equal(link, `/access#${access.token}`);
});

test('Acces : jeton inconnu refuse', async () => {
    const redis = createFakeRedis();

    assert.equal(
        await verifyAccess(redis, generateToken()),
        null
    );
});

test('Permissions : modification autorisee', async () => {
    const redis = createFakeRedis();
    const access = await createAccess(redis, 'Recruteur test');

    const hash = hashToken(access.token);

    assert.equal(
        await updatePermissions(redis, hash, ['cv/CV.pdf']),
        true
    );

    const verified = await verifyAccess(redis, access.token);

    assert.deepEqual(
        verified.allowedDocuments,
        ['cv/CV.pdf']
    );
});

test('Permissions : chemin dangereux refuse', async () => {
    const redis = createFakeRedis();
    const access = await createAccess(redis, 'Recruteur test');

    await assert.rejects(
        updatePermissions(
            redis,
            hashToken(access.token),
            ['cv/../../.env']
        ),
        TypeError
    );
});

test('Revocation : lien et session refuses', async () => {
    const redis = createFakeRedis();
    const access = await createAccess(redis, 'Recruteur test');

    const hash = hashToken(access.token);

    assert.equal(await revokeAccess(redis, hash), true);
    assert.equal(await verifyAccess(redis, access.token), null);
    assert.equal(await recoverLink(redis, hash), null);
    assert.equal(
        await getActiveAccess(redis, hash, access.id),
        null
    );
});