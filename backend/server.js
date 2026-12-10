const {
    createAssistantRoutes
} = require('./routes/assistant.routes');

const {
    createAssistantLimiters
} = require('./config/rate-limit');
require('dotenv').config();
const {
    createRecruiterAdminRoutes
} = require('./routes/recruiter-admin.routes');

const {
    createRecruiterAuthRoutes
} = require('./routes/recruiter-auth.routes');

const {
    createRecruiterGuard
} = require('./middleware/recruiter.middleware');

const {
    createRecruiterLimiter
} = require('./config/rate-limit');
const {
    validateEnvironment
} = require('./config/env');

const {
    createHttpsServer
} = require('./config/https');
const express = require('express');
const helmet = require('helmet');
const session = require('express-session');
const path = require('node:path');
const fs = require('node:fs');

const {
    connectRedis,
    disconnectRedis
} = require('./config/redis');

const {
    csrfProtection
} = require('./middleware/csrf.middleware');

const {
    isAuthenticated
} = require('./middleware/auth.middleware');

const {
    createAuthRoutes
} = require('./routes/auth.routes');
const privateRoutes = require('./routes/private.routes');
const documentsRoutes = require('./routes/documents.routes');
const { createContactRoutes } = require('./routes/contact.routes');

const app = express();

const PORT = process.env.PORT || 3000;

const isProduction = process.env.NODE_ENV === 'production';
const httpsEnabled = process.env.HTTPS_ENABLED === 'true';

const HTTPS_PORT = Number(process.env.HTTPS_PORT || 3443);
// Configuration reseau

const BIND_HOST =
    process.env.BIND_HOST || '127.0.0.1';

const TRUST_PROXY_IP =
    process.env.TRUST_PROXY_IP || '';

const reverseProxyEnabled =
    isProduction && !httpsEnabled;

const secureCookies = isProduction || httpsEnabled;

const SESSION_DURATION = 2 * 60 * 60 * 1000;
const {
    createLoginLimiter
} = require('./config/rate-limit');

let server;
let shuttingDown = false;


// ==========================================
// INITIALISATION DU SERVEUR
// ==========================================

async function startServer() {

    // ==========================================
    // 1. CONFIGURATION DE SÉCURITÉ
    // ==========================================

validateEnvironment();


    // ==========================================
    // 2. CHEMINS DES FICHIERS
    // ==========================================

    const LOGIN_DIR = path.join(
        __dirname,
        'public-login'
    );

    const ANGULAR_DIR = path.resolve(
        __dirname,
        '../dist/jamel-portfolio/browser'
    );

    const ANGULAR_INDEX = path.join(
        ANGULAR_DIR,
        'index.csr.html'
    );

    if (!fs.existsSync(ANGULAR_INDEX)) {

        throw new Error(
            'Compilation Angular introuvable. Exécutez ng build --configuration production.'
        );

    }


    // ==========================================
    // 3. CONNEXION REDIS
    // ==========================================

    const redisClient = await connectRedis();
    const loginLimiter = await createLoginLimiter(redisClient);
const recruiterLimiter =
    await createRecruiterLimiter(redisClient);

const recruiterAdminRoutes =
    createRecruiterAdminRoutes(redisClient);

const recruiterAuthRoutes =
    createRecruiterAuthRoutes(redisClient, recruiterLimiter);

const recruiterGuard =
    createRecruiterGuard(redisClient);
const authRoutes = createAuthRoutes(loginLimiter);
const contactRoutes = await createContactRoutes(redisClient);
const assistantLimiters =
    await createAssistantLimiters(redisClient);

const assistantRoutes =
    createAssistantRoutes(assistantLimiters, redisClient);

    let sessionStore;

    if (redisClient) {

        // Importation dynamique compatible ESM

        const { RedisStore } = await import('connect-redis');

        sessionStore = new RedisStore({

            client: redisClient,

            prefix: 'portfolio:session:',

            ttl: SESSION_DURATION / 1000,

            disableTouch: true

        });

        console.log(
            '[Session] Stockage Redis activé.'
        );

    } else {

        console.warn(
            '[Session] MemoryStore utilisé en développement.'
        );

    }


    // ==========================================
    // 4. MIDDLEWARES
    // ==========================================

    app.disable('x-powered-by');
    // ==========================================
// CONFIGURATION TRUST PROXY
// ==========================================

if (reverseProxyEnabled) {

    app.set('trust proxy', TRUST_PROXY_IP);

    console.log(
        '[Securite] Trust Proxy limite a Caddy.'
    );

} else {

    app.set('trust proxy', false);

    console.log(
        '[Securite] Trust Proxy desactive.'
    );

}

       app.use(helmet({

        contentSecurityPolicy: {

            directives: {

                upgradeInsecureRequests:
                    isProduction ? [] : null

            }

        }

    }));

// ==========================================
// PROTECTION PERMISSIONS POLICY
// ==========================================

app.use((req, res, next) => {

    res.setHeader(

        'Permissions-Policy',

        [
            'camera=()',
            'microphone=()',
            'geolocation=()',
            'payment=()',
            'usb=()',
            'accelerometer=()',
            'gyroscope=()',
            'magnetometer=()'

        ].join(', ')

    );

    next();

});

    // ==========================================
    // PROTECTION HTTPS EN PRODUCTION
    // ==========================================

    app.use((req, res, next) => {

        if (!isProduction) {

            return next();

        }

        if (req.secure) {

            return next();

        }

        // Exception reservee au Healthcheck interne

        const remoteAddress = req.socket.remoteAddress;

        const isLoopback =
            remoteAddress === '127.0.0.1' ||
            remoteAddress === '::1' ||
            remoteAddress === '::ffff:127.0.0.1';

        const isInternalHealthcheck =
            reverseProxyEnabled &&
            isLoopback &&
            req.method === 'GET' &&
            req.originalUrl === '/api/health';

        if (isInternalHealthcheck) {

            return next();

        }

        res.setHeader('Cache-Control', 'no-store');

        return res.status(403).json({

            success: false,

            message: 'Connexion HTTPS obligatoire.'

        });

    });


    // ==========================================
    // ANALYSE DU CORPS DES REQUETES
    // ==========================================

    app.use(express.json({

        limit: '10kb'

    }));

    app.use(express.urlencoded({

        extended: false,

        limit: '10kb'

    }));


    // ==========================================

    // ==========================================
    // 5. PROTECTION DU CACHE
    // ==========================================

    app.use((req, res, next) => {

        res.setHeader(
            'Cache-Control',
            'no-store'
        );

        next();

    });
    // ==========================================
    // HEALTHCHECK DU SERVEUR
    // ==========================================

    app.get('/api/health', (req, res) => {

        const redisReady =
            redisClient ? redisClient.isReady : false;

        const healthy = isProduction
            ? redisReady
            : (!redisClient || redisReady);

        return res.status(healthy ? 200 : 503).json({

            status: healthy ? 'OK' : 'UNAVAILABLE',

            service: 'Portfolio API'

        });

    });

    // ==========================================
    // 6. GESTION DES SESSIONS
    // ==========================================

    app.use(session({

        ...(sessionStore ? { store: sessionStore } : {}),

        name: 'portfolio.sid',

        secret: process.env.SESSION_SECRET,

        resave: false,

        saveUninitialized: false,

        rolling: false,

cookie: {
    httpOnly: true,
    secure: secureCookies,
    sameSite: 'strict',
    maxAge: SESSION_DURATION,
    path: '/'
}

    }));


    // ==========================================
    // 7. ROUTES API
    // ==========================================

    app.use('/api', csrfProtection);
app.use('/api/recruiter/auth', recruiterAuthRoutes);
// Page publique d'invitation recruteur

app.get(['/access', '/r'], (req, res) => {

    res.setHeader('Cache-Control', 'no-store');

    res.setHeader('Referrer-Policy', 'no-referrer');

    return res.sendFile(
        path.join(LOGIN_DIR, 'access.html')
    );

});


app.get('/login-assets/access.css', (req, res) => {

    res.setHeader('Cache-Control', 'no-store');

    return res.sendFile(
        path.join(LOGIN_DIR, 'access.css')
    );

});


app.get('/login-assets/access.js', (req, res) => {

    res.setHeader('Cache-Control', 'no-store');

    return res.sendFile(
        path.join(LOGIN_DIR, 'access.js')
    );

});

app.get('/api/auth/status', recruiterGuard);

app.use('/api/auth', authRoutes);

app.use('/api/admin/recruiters', recruiterAdminRoutes);

app.use('/api/private', recruiterGuard);
app.use('/api/documents', recruiterGuard);
app.use('/api/contact', recruiterGuard);

    app.use('/api/private', privateRoutes);

    app.use('/api/documents', documentsRoutes);
    app.use('/api/contact', contactRoutes);
app.use(
    '/api/assistant',
    recruiterGuard,
    assistantRoutes
);


    // Bloquer les routes API inexistantes

    app.use('/api', (req, res) => {

        return res.status(404).json({

            success: false,

            message: 'Route API introuvable.'

        });

    });


    // ==========================================
    // 8. PAGE LOGIN PUBLIQUE
    // ==========================================

    app.get('/login', (req, res) => {

       if (isAuthenticated(req) && req.session.role === 'admin') {

            return res.redirect('/');

        }

        return res.sendFile(
            path.join(LOGIN_DIR, 'index.html')
        );

    });


    // CSS public de la page Login

    app.get('/login-assets/login.css', (req, res) => {

        return res.sendFile(
            path.join(LOGIN_DIR, 'login.css')
        );

    });


    // JavaScript public de la page Login

    app.get('/login-assets/login.js', (req, res) => {

        return res.sendFile(
            path.join(LOGIN_DIR, 'login.js')
        );

    });

app.get('/admin', (req, res) => {

    res.setHeader('Cache-Control', 'no-store');

    if (!isAuthenticated(req)) {
        return res.redirect('/login');
    }

    if (req.session.role !== 'admin') {
        return res.sendStatus(403);
    }

    return res.sendFile(ANGULAR_INDEX, {
        cacheControl: false,
        lastModified: false
    });

});

app.use(recruiterGuard);
    // ==========================================
    // 9. PROTECTION DU PORTFOLIO ANGULAR
    // ==========================================

    app.use((req, res, next) => {

        if (isAuthenticated(req)) {

            return next();

        }

        if (req.path === '/') {

            return res.redirect('/login');

        }

        return res.status(401).json({

            success: false,

            message: 'Accès non autorisé.'

        });

    });


    // ==========================================
    // 10. FICHIERS ANGULAR PRIVÉS
    // ==========================================

    // Interdire les fichiers source maps

    app.use((req, res, next) => {

        if (req.path.toLowerCase().endsWith('.map')) {

            return res.sendStatus(404);

        }

        next();

    });


    // Servir Angular uniquement après authentification

    app.use(express.static(ANGULAR_DIR, {

        index: false,

        dotfiles: 'deny',

        cacheControl: false,

        etag: false,

        lastModified: false

    }));


    // Page principale Angular

    app.get('/', (req, res) => {

        return res.sendFile(ANGULAR_INDEX, {

            cacheControl: false,

            lastModified: false

        });

    });


    // ==========================================
    // 11. ROUTES INEXISTANTES
    // ==========================================

    app.use((req, res) => {

        return res.status(404).json({

            success: false,

            message: 'Route introuvable.'

        });

    });


    // ==========================================
    // 12. GESTION DES ERREURS
    // ==========================================

    app.use((error, req, res, next) => {

        console.error(
            '[Serveur] Erreur interne.'
        );

        if (res.headersSent) {

            return next(error);

        }

        return res.status(500).json({

            success: false,

            message: 'Erreur interne du serveur.'

        });

    });


    // ==========================================
    // 13. DÉMARRAGE DU SERVEUR
    // ==========================================

const activePort = httpsEnabled ? HTTPS_PORT : PORT;

const protocol = httpsEnabled ? 'https' : 'http';

function onServerStarted() {

    console.log('===================================');
    console.log(' Portfolio - Serveur démarré');
    console.log(` Port : ${activePort}`);
    console.log(` Mode : ${process.env.NODE_ENV}`);
    console.log(` Bind Host : ${BIND_HOST}`);

console.log(
    ` Trust Proxy : ${reverseProxyEnabled ? TRUST_PROXY_IP : 'Desactive'}`
);

console.log(
    ` Reverse Proxy : ${reverseProxyEnabled ? 'Active' : 'Desactive'}`
);
    console.log(` Protocole : ${protocol.toUpperCase()}`);
    console.log(` URL : ${protocol}://localhost:${activePort}`);
    console.log(` HTTPS : ${httpsEnabled ? 'Activé' : 'Désactivé'}`);
    console.log(` Cookies Secure : ${secureCookies ? 'Activés' : 'Désactivés'}`);
    console.log(' Protection Angular : activée');
    console.log(` Sessions : ${redisClient ? 'Redis' : 'MemoryStore'}`);
    console.log(' Durée de session : 2 heures');
    console.log('===================================');

}

if (httpsEnabled) {

    server = createHttpsServer(app);

    server.listen(
        HTTPS_PORT,
        BIND_HOST,
        onServerStarted
    );

} else {

    server = app.listen(
        PORT,
        BIND_HOST,
        onServerStarted
    );

}
    server.on('error', () => {

        console.error(
            '[Serveur] Démarrage impossible.'
        );

        shutdown(1);

    });

}


// ==========================================
// 14. ARRÊT PROPRE DU SERVEUR
// ==========================================

async function shutdown(exitCode = 0) {

    if (shuttingDown) {

        return;

    }

    shuttingDown = true;

    console.log('[Serveur] Arrêt en cours...');

    const forceExit = setTimeout(() => {

        process.exit(1);

    }, 10000);

    forceExit.unref();

    try {

        if (server && server.listening) {

            await new Promise((resolve, reject) => {

                server.close(error => {

                    if (error) {

                        return reject(error);

                    }

                    resolve();

                });

            });

        }

        await disconnectRedis();

        clearTimeout(forceExit);

        process.exit(exitCode);

    } catch {

        console.error(
            '[Serveur] Erreur pendant l’arrêt.'
        );

        process.exit(1);

    }

}


// ==========================================
// 15. SIGNAUX D'ARRÊT
// ==========================================

process.on('SIGINT', () => shutdown());

process.on('SIGTERM', () => shutdown());


// ==========================================
// 16. INITIALISATION
// ==========================================

startServer().catch(async () => {

    console.error(
        '[Serveur] Initialisation impossible.'
    );

    await shutdown(1);

});