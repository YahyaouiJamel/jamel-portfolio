const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');

process.env.NODE_ENV = 'test';
process.env.AI_MOCK = 'true';

const {
  createAssistantRoutes
} = require('../routes/assistant.routes');

async function request(question, options = {}) {
  const app = express();

  app.use(express.json({ limit: '10kb' }));

app.use((req, res, next) => {
  if (options.authenticated !== false) {
    req.session = {
      authenticated: true,
      role: 'admin',
      loginAt: options.expired
        ? Date.now() - 3 * 60 * 60 * 1000
        : Date.now()
    };
  }

  req.sessionID = 'test-session';

  req.sessionStore = {
    get(id, callback) {
      if (options.redisUnavailable) {
        return callback(new Error('Redis unavailable'));
      }

      if (options.revoked || options.loggedOut) {
        return callback(null, null);
      }

      callback(null, req.session);
    }
  };

  next();
});

  const limiter = (req, res, next) => {
    if (options.rateLimited) {
      return res.sendStatus(429);
    }

    next();
  };

  app.use(
    '/api/assistant',
   createAssistantRoutes(limiter, null)
  );

  const server = await new Promise(resolve => {
    const instance = app.listen(0, '127.0.0.1', () => {
      resolve(instance);
    });
  });

  try {
    const response = await fetch(
      `http://127.0.0.1:${server.address().port}/api/assistant/chat`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ question })
      }
    );

    return {
      status: response.status,
      cache: response.headers.get('cache-control'),
      body: await response.text()
    };

  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

test('API IA : accès anonyme refusé', async () => {
  const result = await request('WordPress', {
    authenticated: false
  });

  assert.equal(result.status, 401);
});

test('API IA : session expirée refusée', async () => {
  const result = await request('WordPress', {
    expired: true
  });

  assert.equal(result.status, 401);
});

test('API IA : question vide refusée', async () => {
  const result = await request('');

  assert.equal(result.status, 400);
});

test('API IA : question trop longue refusée', async () => {
  const result = await request('a'.repeat(501));

  assert.equal(result.status, 400);
});

test('API IA : type invalide refusé', async () => {
  const result = await request({ invalid: true });

  assert.equal(result.status, 400);
});

test('API IA : limitation des requêtes', async () => {
  const result = await request('WordPress', {
    rateLimited: true
  });

  assert.equal(result.status, 429);
});

test('API IA : révocation avant réponse', async () => {
  const result = await request('WordPress', {
    revoked: true
  });

  assert.equal(result.status, 401);
});

test('API IA : Redis indisponible', async () => {
  const result = await request('WordPress', {
    redisUnavailable: true
  });

  assert.equal(result.status, 503);
});

test('API IA : réponse autorisée sans cache', async () => {
  const result = await request('WordPress');

  assert.equal(result.status, 200);
  assert.equal(result.cache, 'no-store');
  assert.equal(JSON.parse(result.body).success, true);
});
test('API IA : déconnexion pendant la génération', async () => {
  const result = await request('WordPress', {
    loggedOut: true
  });

  assert.equal(result.status, 401);
});
async function securityScenario(options = {}) {
  const app = express();

  const accessHash = 'a'.repeat(64);
  const accessId = 'test-recruiter';

  let notifyVerification;
  let releaseVerification;

  const verificationStarted = new Promise(resolve => {
    notifyVerification = resolve;
  });

  const verificationGate = new Promise(resolve => {
    releaseVerification = resolve;
  });

  const redisClient = {
    async get() {
      if (options.redisError) {
        throw new Error('Redis unavailable');
      }

      if (options.revoked) {
        return null;
      }

      return JSON.stringify({
        id: accessId,
        tokenHash: accessHash,
        active: true,
        expiresAt: null,
        allowedDocuments: []
      });
    }
  };

  app.use(express.json());

  app.use((req, res, next) => {
    req.sessionID = 'security-test';

    req.session = {
      authenticated: true,
      role: 'recruiter',
      loginAt: Date.now(),
      accessHash,
      accessId
    };

    req.sessionStore = {
      get(id, callback) {
        notifyVerification();

        verificationGate.then(() => {
          const session = { ...req.session };

          if (options.expired) {
            session.loginAt =
              Date.now() - 3 * 60 * 60 * 1000;
          }

          if (options.changedIdentity) {
            session.accessId = 'different-recruiter';
          }

          callback(null, session);
        });
      }
    };

    next();
  });

  app.use(
    '/api/assistant',
    createAssistantRoutes(
      (req, res, next) => next(),
      redisClient
    )
  );

  const server = await new Promise(resolve => {
    const instance = app.listen(0, '127.0.0.1', () => {
      resolve(instance);
    });
  });

  const send = async () => {
    const response = await fetch(
      `http://127.0.0.1:${server.address().port}/api/assistant/chat`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          question: 'Quelles sont ses compétences ?'
        }),
        signal: AbortSignal.timeout(5000)
      }
    );

    await response.text();

    return response.status;
  };

  try {
    const first = send();

    let secondStatus;

    if (options.concurrent) {
      await Promise.race([
        verificationStarted,
        first.then(() => {
          throw new Error('Vérification non atteinte');
        })
      ]);

      secondStatus = await send();
    }

    releaseVerification();

    return {
      first: await first,
      second: secondStatus
    };

  } finally {
    releaseVerification();

    await new Promise(resolve => server.close(resolve));
  }
}

test('Sécurité IA : recruteur autorisé', async () => {
  const result = await securityScenario();

  assert.equal(result.first, 200);
});

test('Sécurité IA : recruteur révoqué', async () => {
  const result = await securityScenario({
    revoked: true
  });

  assert.equal(result.first, 401);
});

test('Sécurité IA : expiration avant réponse', async () => {
  const result = await securityScenario({
    expired: true
  });

  assert.equal(result.first, 401);
});

test('Sécurité IA : changement identité refusé', async () => {
  const result = await securityScenario({
    changedIdentity: true
  });

  assert.equal(result.first, 401);
});

test('Sécurité IA : Redis indisponible', async () => {
  const result = await securityScenario({
    redisError: true
  });

  assert.equal(result.first, 503);
});

test('Sécurité IA : requêtes simultanées', async () => {
  const result = await securityScenario({
    concurrent: true
  });

  assert.equal(result.first, 200);
  assert.equal(result.second, 429);
});