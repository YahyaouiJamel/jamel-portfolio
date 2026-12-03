// ==========================================
// CONFIGURATION DES ORIGINES AUTORISEES
// ==========================================

const allowedOrigins = new Set(
    (process.env.ALLOWED_ORIGINS || '')
        .split(',')
        .map(origin => origin.trim())
        .filter(Boolean)
);


// ==========================================
// METHODES HTTP SURES
// ==========================================

const safeMethods = new Set([
    'GET',
    'HEAD',
    'OPTIONS'
]);


// ==========================================
// PROTECTION CSRF
// ==========================================

function csrfProtection(req, res, next) {

    // Autoriser les methodes de consultation

    if (safeMethods.has(req.method)) {

        return next();

    }

    // Recuperer l'origine de la requete

    const origin = req.get('Origin');

    // Refuser les origines non autorisees

    if (!origin || !allowedOrigins.has(origin)) {

        res.setHeader('Cache-Control', 'no-store');

        return res.status(403).json({

            success: false,

            message: 'Origine de la requete non autorisee.'

        });

    }

    next();

}


// ==========================================
// EXPORTATION DU MIDDLEWARE
// ==========================================

module.exports = {

    csrfProtection

};