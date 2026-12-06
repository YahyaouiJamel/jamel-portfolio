const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { requireAuth } = require('../middleware/auth.middleware');

async function createContactRoutes(redisClient) {

    const router = express.Router();

    let store;

    if (redisClient) {

        const { RedisStore } = await import('rate-limit-redis');

        store = new RedisStore({
            sendCommand: (...args) =>
                redisClient.sendCommand(args),

            prefix: 'portfolio:ratelimit:contact:'
        });

    } else if (process.env.NODE_ENV === 'production') {

        throw new Error('Redis obligatoire en production.');

    }

    const contactLimiter = rateLimit({

        ...(store ? { store } : {}),

        windowMs: 60 * 60 * 1000,

        limit: 3,

        standardHeaders: 'draft-8',

        legacyHeaders: false,

        passOnStoreError: false,

        message: {
            success: false,
            message: 'Limite atteinte. Réessayez dans une heure.'
        }

    });

    router.post('/', requireAuth, contactLimiter, async (req, res) => {

        const { nom, email, sujet, message } = req.body || {};

        // Validation des données

        if (
            typeof nom !== 'string' ||
            typeof email !== 'string' ||
            typeof sujet !== 'string' ||
            typeof message !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Données invalides.'
            });
        }

        const cleanNom = nom.trim();
        const cleanEmail = email.trim();
        const cleanSujet = sujet.trim();
        const cleanMessage = message.trim();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            cleanNom.length < 2 ||
            cleanNom.length > 100 ||
            cleanEmail.length > 254 ||
            !emailRegex.test(cleanEmail) ||
            cleanSujet.length < 2 ||
            cleanSujet.length > 150 ||
            /[\r\n]/.test(cleanSujet) ||
            /[\r\n]/.test(cleanNom) ||
            cleanMessage.length < 10 ||
            cleanMessage.length > 3000
        ) {
            return res.status(400).json({
                success: false,
                message: 'Veuillez vérifier les champs du formulaire.'
            });
        }

        // Configuration Brevo

        const apiKey = process.env.BREVO_API_KEY;
        const senderEmail = process.env.BREVO_SENDER_EMAIL;
        const receiverEmail = process.env.CONTACT_RECEIVER_EMAIL;

        if (!apiKey || !senderEmail || !receiverEmail) {

            return res.status(503).json({
                success: false,
                message: 'Service de messagerie indisponible.'
            });

        }

        try {

const brevoUrl = process.env.NODE_ENV === 'production'
    ? 'http://brevo-egress:8080/v3/smtp/email'
    : 'https://api.brevo.com/v3/smtp/email';

const response = await fetch(
    brevoUrl,
                {
                    method: 'POST', redirect: 'error',

                    headers: {
                        'api-key': apiKey,
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },

                    signal: AbortSignal.timeout(10000),

                    body: JSON.stringify({

                        sender: {
                            name: process.env.BREVO_SENDER_NAME
                                || 'Portfolio Professionnel',
                            email: senderEmail
                        },

                        to: [
                            { email: receiverEmail }
                        ],

                        replyTo: {
                            email: cleanEmail,
                            name: cleanNom
                        },

                        subject: `[Portfolio] ${cleanSujet}`,

                        textContent:
                            `Nom : ${cleanNom}\n` +
                            `Email : ${cleanEmail}\n\n` +
                            `Message :\n${cleanMessage}`

                    })
                }
            );

            if (!response.ok) {

                console.error(
                    '[Contact] Erreur Brevo :',
                    response.status
                );

                return res.status(502).json({
                    success: false,
                    message: "Impossible d'envoyer le message."
                });

            }

            return res.status(200).json({
                success: true,
                message: 'Votre message a été envoyé avec succès.'
            });

        } catch {

            console.error('[Contact] Service Brevo inaccessible.');

            return res.status(503).json({
                success: false,
                message: 'Service temporairement indisponible.'
            });

        }

    });

    return router;

}

module.exports = { createContactRoutes };