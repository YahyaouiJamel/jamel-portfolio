const https = require('node:https');
const fs = require('node:fs');
const path = require('node:path');

function createHttpsServer(app) {

    const certPath = process.env.TLS_CERT_PATH;
    const keyPath = process.env.TLS_KEY_PATH;

    if (!certPath || !keyPath) {
        throw new Error(
            'Configuration des certificats TLS manquante.'
        );
    }

    const certFile = path.resolve(__dirname, '..', certPath);
    const keyFile = path.resolve(__dirname, '..', keyPath);

    if (!fs.existsSync(certFile) || !fs.existsSync(keyFile)) {
        throw new Error(
            'Certificat ou clé privée TLS introuvable.'
        );
    }

    const options = {
        cert: fs.readFileSync(certFile),
        key: fs.readFileSync(keyFile),
        minVersion: 'TLSv1.2'
    };

    return https.createServer(options, app);
}

module.exports = {
    createHttpsServer
};