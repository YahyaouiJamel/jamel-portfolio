const { rateLimit } = require('express-rate-limit');


// ==========================================
// CONFIGURATION DU RATE LIMITER
// ==========================================

async function createLoginLimiter(redisClient) {

    const isProduction =
        process.env.NODE_ENV === 'production';

    let store;


    // ==========================================
    // STOCKAGE REDIS
    // ==========================================

    if (redisClient) {

        const { RedisStore } =
            await import('rate-limit-redis');

        store = new RedisStore({

            sendCommand: (...args) =>
                redisClient.sendCommand(args),

            prefix: 'portfolio:ratelimit:login:'

        });

        console.log(
            '[Rate Limit] Stockage Redis activé.'
        );

    } else {

        if (isProduction) {

            throw new Error(
                'Redis obligatoire pour le Rate Limiter en production.'
            );

        }

        console.warn(
            '[Rate Limit] Stockage mémoire utilisé.'
        );

    }


    // ==========================================
    // PROTECTION BRUTE FORCE
    // ==========================================

    return rateLimit({

        ...(store ? { store } : {}),

        windowMs: 15 * 60 * 1000,

        limit: 5,

        standardHeaders: 'draft-8',

        legacyHeaders: false,

        skipSuccessfulRequests: true,

        passOnStoreError: false,

        message: {

            success: false,

            message:
                'Trop de tentatives. Réessayez dans 15 minutes.'

        }

    });

}

async function createRecruiterLimiter(redisClient) {

    if (!redisClient) {
        throw new Error('Redis obligatoire pour les accès recruteurs.');
    }

    const { RedisStore } = await import('rate-limit-redis');

    return rateLimit({

        store: new RedisStore({

            sendCommand: (...args) =>
                redisClient.sendCommand(args),

            prefix: 'portfolio:ratelimit:recruiter:'

        }),

        windowMs: 15 * 60 * 1000,

        limit: 10,

        standardHeaders: 'draft-8',

        legacyHeaders: false,

        skipSuccessfulRequests: true,

        passOnStoreError: false,

        message: {
            success: false,
            message: 'Trop de tentatives. Réessayez dans 15 minutes.'
        }

    });

}
module.exports = {

    createLoginLimiter,

    createRecruiterLimiter

};