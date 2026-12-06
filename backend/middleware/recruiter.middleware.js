const {
    getActiveAccess
} = require('../services/recruiter-access.service');

const {
    isAuthenticated
} = require('./auth.middleware');


function createRecruiterGuard(redisClient) {

    return async function (req, res, next) {

        if (req.session?.role !== 'recruiter') {
            return next();
        }

        res.setHeader('Cache-Control', 'no-store');

        if (!isAuthenticated(req)) {

            return res.status(401).json({
                success: false,
                message: 'Session expirée.'
            });

        }

        try {

            const access = await getActiveAccess(
                redisClient,
                req.session.accessHash,
                req.session.accessId
            );

            if (!access) {

                return res.status(401).json({
                    success: false,
                    message: 'Accès révoqué ou expiré.'
                });

            }

            req.recruiterAccess = access;

            return next();

        } catch (error) {

            return res.status(503).json({
                success: false,
                message: 'Vérification temporairement indisponible.'
            });

        }

    };

}


module.exports = {
    createRecruiterGuard
};