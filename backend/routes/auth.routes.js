const express = require('express');
const bcrypt = require('bcrypt');

const {
    isAuthenticated
} = require('../middleware/auth.middleware');


// ==========================================
// INITIALISATION DES ROUTES
// ==========================================

function createAuthRoutes(loginLimiter) {

    const router = express.Router();


    // ==========================================
    // 1. CONNEXION
    // ==========================================

    router.post('/login', loginLimiter, async (req, res) => {

        try {

            const { password } = req.body ?? {};

            if (
                typeof password !== 'string' ||
                password.length === 0 ||
                Buffer.byteLength(password, 'utf8') > 72
            ) {

                return res.status(400).json({

                    success: false,

                    message: 'Mot de passe invalide.'

                });

            }

            const isValid = await bcrypt.compare(

                password,

                process.env.PASSWORD_HASH

            );

            if (!isValid) {

                return res.status(401).json({

                    success: false,

                    message: 'Mot de passe incorrect.'

                });

            }


            // Régénération de la session

            req.session.regenerate(error => {

                if (error) {

                    return res.status(500).json({

                        success: false,

                        message: 'Erreur de création de session.'

                    });

                }

req.session.authenticated = true;

req.session.role = 'admin';

req.session.loginAt = Date.now();


                // Sauvegarde de la session dans Redis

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

                        message: 'Connexion réussie.'

                    });

                });

            });

        } catch (error) {

            console.error('[Auth] Erreur de connexion.');

            return res.status(500).json({

                success: false,

                message: 'Erreur interne du serveur.'

            });

        }

    });


    // ==========================================
    // 2. STATUT DE LA SESSION
    // ==========================================

router.get('/status', (req, res) => {

    const authenticated = isAuthenticated(req);

    return res.json({

        authenticated,

        role: authenticated
            ? req.session.role
            : null

    });

});


    // ==========================================
    // 3. DÉCONNEXION
    // ==========================================

    router.post('/logout', (req, res) => {

        req.session.destroy(error => {

            if (error) {

                return res.status(500).json({

                    success: false,

                    message: 'Erreur de déconnexion.'

                });

            }

            res.clearCookie('portfolio.sid', {

                httpOnly: true,

               secure:
    process.env.NODE_ENV === 'production' ||
    process.env.HTTPS_ENABLED === 'true',

                sameSite: 'strict',

                path: '/'

            });

            return res.status(200).json({

                success: true,

                message: 'Déconnexion réussie.'

            });

        });

    });


    return router;

}


module.exports = {

    createAuthRoutes

};