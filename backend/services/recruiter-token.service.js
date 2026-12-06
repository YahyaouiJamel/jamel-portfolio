const crypto = require('node:crypto');


// Génération d'un token sécurisé de 256 bits

function generateToken() {

    return crypto.randomBytes(32).toString('base64url');

}


// Vérification du format

function isValidToken(token) {

    return (
        typeof token === 'string' &&
        /^[A-Za-z0-9_-]{43}$/.test(token)
    );

}


// Empreinte SHA-256 du token

function hashToken(token) {

    if (!isValidToken(token)) {

        throw new Error('Token invalide.');

    }

    return crypto
        .createHash('sha256')
        .update(token, 'utf8')
        .digest('hex');

}


module.exports = {

    generateToken,

    isValidToken,

    hashToken

};