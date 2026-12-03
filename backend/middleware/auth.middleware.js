const SESSION_DURATION = 2 * 60 * 60 * 1000;


// Vérification de la validité de la session

function isAuthenticated(req) {

    return (
        req.session?.authenticated === true &&
        Number.isFinite(req.session.loginAt) &&
        Date.now() - req.session.loginAt < SESSION_DURATION
    );

}


// Protection des routes privées

function requireAuth(req, res, next) {

    res.setHeader('Cache-Control', 'no-store');

    if (!isAuthenticated(req)) {

        return res.status(401).json({

            success: false,

            message: 'Accès non autorisé.'

        });

    }

    next();

}


module.exports = {

    isAuthenticated,

    requireAuth

};