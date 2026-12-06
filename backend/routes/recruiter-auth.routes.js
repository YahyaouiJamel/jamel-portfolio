const express = require('express');

const {
    verifyAccess
} = require('../services/recruiter-access.service');


function createRecruiterAuthRoutes(redisClient, accessLimiter) {

    const router = express.Router();

    router.post('/login', accessLimiter, async (req, res) => {

        res.setHeader('Cache-Control', 'no-store');

        try {

            const { token } = req.body ?? {};

            const access = await verifyAccess(
                redisClient,
                token
            );

            if (!access) {

                return res.status(401).json({
                    success: false,
                    message: 'Lien invalide ou révoqué.'
                });

            }

            req.session.regenerate(error => {

                if (error) {

                    return res.status(500).json({
                        success: false,
                        message: 'Erreur de session.'
                    });

                }

                req.session.authenticated = true;

                req.session.role = 'recruiter';

                req.session.accessId = access.id;

                req.session.accessHash = access.tokenHash;

                req.session.loginAt = Date.now();

                req.session.save(error => {

                    if (error) {

                        return res.status(500).json({
                            success: false,
                            message: 'Erreur de sauvegarde.'
                        });

                    }

                    return res.status(200).json({
                        success: true,
                        authenticated: true,
                        role: 'recruiter'
                    });

                });

            });

        } catch (error) {

            console.error('[Recruiter] Erreur de connexion.');

            return res.status(503).json({
                success: false,
                message: 'Service temporairement indisponible.'
            });

        }

    });

    return router;

}


module.exports = {

    createRecruiterAuthRoutes

};