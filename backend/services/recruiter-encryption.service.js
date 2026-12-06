const crypto = require('node:crypto');

const ALGORITHM = 'aes-256-gcm';


function getKey() {

    const key = process.env.RECRUITER_ENCRYPTION_KEY;

    if (!key || !/^[a-fA-F0-9]{64}$/.test(key)) {

        throw new Error(
            'Clé de chiffrement recruteur invalide.'
        );

    }

    return Buffer.from(key, 'hex');

}


function encryptToken(token) {

    const iv = crypto.randomBytes(12);

    const cipher = crypto.createCipheriv(
        ALGORITHM,
        getKey(),
        iv
    );

    const encrypted = Buffer.concat([

        cipher.update(token, 'utf8'),

        cipher.final()

    ]);

    return {

        version: 1,

        iv: iv.toString('hex'),

        tag: cipher.getAuthTag().toString('hex'),

        data: encrypted.toString('hex')

    };

}


function decryptToken(payload) {

    if (!payload || payload.version !== 1) {

        throw new Error('Format de chiffrement invalide.');

    }

    const decipher = crypto.createDecipheriv(

        ALGORITHM,

        getKey(),

        Buffer.from(payload.iv, 'hex'),

        { authTagLength: 16 }

    );

    decipher.setAuthTag(
        Buffer.from(payload.tag, 'hex')
    );

    return Buffer.concat([

        decipher.update(
            Buffer.from(payload.data, 'hex')
        ),

        decipher.final()

    ]).toString('utf8');

}


module.exports = {

    encryptToken,

    decryptToken

};