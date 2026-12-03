const { createClient } = require('redis');

let redisClient = null;

async function connectRedis() {

    const redisUrl = process.env.REDIS_URL;
    const isProduction = process.env.NODE_ENV === 'production';

    if (!redisUrl) {

        if (isProduction) {
            throw new Error('REDIS_URL obligatoire en production.');
        }

        console.warn('[Redis] Non configure en developpement.');

        return null;
    }

    redisClient = createClient({
        url: redisUrl,

        disableOfflineQueue: true,

        socket: {
            connectTimeout: 5000,

            reconnectStrategy: (retries) => {
                return Math.min(500 * (retries + 1), 5000);
            }
        }
    });

    redisClient.on('error', () => {
        console.error('[Redis] Erreur de connexion.');
    });

    redisClient.on('ready', () => {
        console.log('[Redis] Connexion etablie.');
    });

    redisClient.on('reconnecting', () => {
        console.warn('[Redis] Reconnexion en cours...');
    });

    await redisClient.connect();

    await redisClient.ping();

    return redisClient;
}

function getRedisClient() {
    return redisClient;
}

async function disconnectRedis() {

    if (redisClient && redisClient.isOpen) {
        await redisClient.close();
        redisClient = null;

        console.log('[Redis] Connexion fermee.');
    }
}

module.exports = {
    connectRedis,
    getRedisClient,
    disconnectRedis
};