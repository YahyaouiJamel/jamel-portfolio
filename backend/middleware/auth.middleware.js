const SESSION_DURATION = 2 * 60 * 60 * 1000;

const VALID_ROLES = ['admin', 'recruiter'];


// Vérification de la session

function isAuthenticated(req) {

    const session = req.session;

    if (!session) {
        return false;
    }

    const age = Date.now() - session.loginAt;

    return (
        session.authenticated === true &&
        VALID_ROLES.includes(session.role) &&
        Number.isFinite(session.loginAt) &&
        age >= 0 &&
        age < SESSION_DURATION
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


// Protection des routes administrateur

function requireAdmin(req, res, next) {

    res.setHeader('Cache-Control', 'no-store');

    if (!isAuthenticated(req)) {

        return res.status(401).json({
            success: false,
            message: 'Accès non autorisé.'
        });

    }

    if (req.session.role !== 'admin') {

        return res.status(403).json({
            success: false,
            message: 'Accès réservé à l’administrateur.'
        });

    }

    next();

}


module.exports = {

    isAuthenticated,

    requireAuth,

    requireAdmin

};