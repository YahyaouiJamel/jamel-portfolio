const crypto = require('node:crypto');

const {
    generateToken,
    hashToken,
    isValidToken
} = require('./recruiter-token.service');
const {
    encryptToken,
    decryptToken
} = require('./recruiter-encryption.service');
const PREFIX = 'portfolio:recruiter:access:';


// Création d'un accès permanent

async function createAccess(redisClient, label) {

    if (
        typeof label !== 'string' ||
        label.trim().length < 2 ||
        label.trim().length > 150
    ) {
        throw new Error('Nom du recruteur invalide.');
    }

    const token = generateToken();

    const tokenHash = hashToken(token);

    const access = {

        id: crypto.randomUUID(),

        label: label.trim(),

tokenHash,

encryptedToken: encryptToken(token),

active: true,

        createdAt: new Date().toISOString(),

        expiresAt: null,

        allowedDocuments: []

    };

    const result = await redisClient.set(
        PREFIX + tokenHash,
        JSON.stringify(access),
        { NX: true }
    );

    if (result !== 'OK') {
        throw new Error('Impossible de créer cet accès.');
    }

    return {
        id: access.id,
        label: access.label,
        token,
        createdAt: access.createdAt
    };

}


// Vérification d'un accès

async function verifyAccess(redisClient, token) {

    if (!isValidToken(token)) {
        return null;
    }

    const tokenHash = hashToken(token);

    const data = await redisClient.get(
        PREFIX + tokenHash
    );

    if (!data) {
        return null;
    }

    const access = JSON.parse(data);

    if (access.active !== true) {
        return null;
    }

    if (access.expiresAt !== null) {

        const expiration = Date.parse(access.expiresAt);

        if (
            !Number.isFinite(expiration) ||
            expiration <= Date.now()
        ) {
            return null;
        }

    }

    return access;

}

async function getActiveAccess(redisClient, accessHash, accessId) {

    if (
        typeof accessHash !== 'string' ||
        !/^[a-f0-9]{64}$/.test(accessHash) ||
        typeof accessId !== 'string'
    ) {
        return null;
    }

    const data = await redisClient.get(
        PREFIX + accessHash
    );

    if (!data) {
        return null;
    }

    const access = JSON.parse(data);

    if (
        access.active !== true ||
        access.id !== accessId ||
        access.tokenHash !== accessHash ||
        !Array.isArray(access.allowedDocuments)
    ) {
        return null;
    }

    if (access.expiresAt !== null) {

        const expiration = Date.parse(access.expiresAt);

        if (
            !Number.isFinite(expiration) ||
            expiration <= Date.now()
        ) {
            return null;
        }

    }

    return access;

}async function revokeAccess(redisClient, accessHash) {

    if (
        typeof accessHash !== 'string' ||
        !/^[a-f0-9]{64}$/.test(accessHash)
    ) {
        return false;
    }

    const deleted = await redisClient.del(
        PREFIX + accessHash
    );

    return deleted === 1;

}
async function listAccesses(redisClient) {

    const accesses = [];

    for await (const keys of redisClient.scanIterator({

        MATCH: PREFIX + '*',

        COUNT: 100

    })) {

        for (const key of keys) {

            const data = await redisClient.get(key);

            if (!data) {
                continue;
            }

            const access = JSON.parse(data);

            accesses.push({

                id: access.id,

                label: access.label,

                accessHash: access.tokenHash,

                active: access.active,

                createdAt: access.createdAt,

                expiresAt: access.expiresAt,

                allowedDocuments: access.allowedDocuments

            });

        }

    }

    return Array.from(
        new Map(accesses.map(access => [
            access.id, access
        ])).values()
    ).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
    );

}
async function updatePermissions(
    redisClient,
    accessHash,
    allowedDocuments
) {

    if (
        typeof accessHash !== 'string' ||
        !/^[a-f0-9]{64}$/.test(accessHash) ||
        !Array.isArray(allowedDocuments) ||
        allowedDocuments.length > 200
    ) {
        throw new TypeError('Permissions invalides.');
    }

    const pattern =
        /^(cv|diplomes|certifications|formations|stages|experiences)\/[a-zA-Z0-9_-]+\.pdf$/i;

    if (!allowedDocuments.every(document =>
        typeof document === 'string' &&
        pattern.test(document)
    )) {
        throw new TypeError('Document invalide.');
    }

    const key = PREFIX + accessHash;

    const data = await redisClient.get(key);

    if (!data) {
        return false;
    }

    const access = JSON.parse(data);

    if (access.active !== true) {
        return false;
    }

    access.allowedDocuments = [...new Set(allowedDocuments)];

    const result = await redisClient.set(
        key,
        JSON.stringify(access),
        { XX: true }
    );

    return result === 'OK';

}
async function recoverLink(redisClient, accessHash) {

    if (
        typeof accessHash !== 'string' ||
        !/^[a-f0-9]{64}$/.test(accessHash)
    ) {
        return null;
    }

    const data = await redisClient.get(
        PREFIX + accessHash
    );

    if (!data) {
        return null;
    }

    const access = JSON.parse(data);

    if (
        access.active !== true ||
        access.tokenHash !== accessHash ||
        !access.encryptedToken
    ) {
        return null;
    }

    if (access.expiresAt !== null) {

        const expiration = Date.parse(access.expiresAt);

        if (
            !Number.isFinite(expiration) ||
            expiration <= Date.now()
        ) {
            return null;
        }

    }

    const token = decryptToken(access.encryptedToken);

    if (
        !isValidToken(token) ||
        hashToken(token) !== accessHash
    ) {
        throw new Error('Intégrité du jeton invalide.');
    }

    return `/access#${token}`;

}
module.exports = {

    createAccess,

    verifyAccess,

    getActiveAccess,

    revokeAccess,

    listAccesses,

    updatePermissions,

    recoverLink

};