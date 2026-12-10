const express = require('express');
const { once } = require('node:events');

const {
  getQuickAnswer
} = require('../services/quick-answer.service');

const {
  requireAuth,
  isAuthenticated
} = require('../middleware/auth.middleware');

const {
  searchKnowledge
} = require('../services/knowledge.service');

const {
  generateResponse,
  streamResponse
} = require('../services/ollama.service');

const {
  getActiveAccess
} = require('../services/recruiter-access.service');

const REDIS_TIMEOUT = 5000;
const REQUEST_TIMEOUT = 95000;

function boundedOperation(operation, signal) {
  const combined = AbortSignal.any([
    signal,
    AbortSignal.timeout(REDIS_TIMEOUT)
  ]);

  return new Promise((resolve, reject) => {
    if (combined.aborted) {
      return reject(combined.reason);
    }

    const onAbort = () => reject(combined.reason);

    combined.addEventListener('abort', onAbort, {
      once: true
    });

    Promise.resolve()
      .then(() => {
        combined.throwIfAborted();
        return operation();
      })
      .then(resolve, reject)
      .finally(() => {
        combined.removeEventListener('abort', onAbort);
      });
  });
}

function createAssistantRoutes(assistantLimiter, redisClient) {
  const router = express.Router();

  let generationActive = false;

  router.use(requireAuth);

  async function handleRequest(req, res, streaming) {
    res.setHeader('Cache-Control', 'no-store');

    const { question } = req.body || {};

    if (
      typeof question !== 'string' ||
      question.trim().length < 3 ||
      question.length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: 'Question invalide.'
      });
    }

    if (generationActive) {
      return res.status(429).json({
        success: false,
        message: 'Assistant occupé.'
      });
    }

    generationActive = true;

    const controller = new AbortController();
    const initialSession = { ...req.session };

    const onClose = () => controller.abort();

    res.once('close', onClose);

    const timeout = setTimeout(() => {
      controller.abort();
      res.destroy();
    }, REQUEST_TIMEOUT);

    async function checkAccess() {
      const session = await boundedOperation(
        () => new Promise((resolve, reject) => {
          req.sessionStore.get(
            req.sessionID,
            (error, value) => {
              if (error) return reject(error);
              resolve(value);
            }
          );
        }),
        controller.signal
      );

      if (
        !isAuthenticated({ session }) ||
        session.role !== initialSession.role ||
        session.loginAt !== initialSession.loginAt ||
        session.accessId !== initialSession.accessId ||
        session.accessHash !== initialSession.accessHash
      ) {
        return false;
      }

      if (session.role === 'recruiter') {
        const access = await boundedOperation(
          () => getActiveAccess(
            redisClient,
            session.accessHash,
            session.accessId
          ),
          controller.signal
        );

        if (!access) return false;
      }

      return (
        !controller.signal.aborted &&
        !res.destroyed &&
        isAuthenticated({ session })
      );
    }

    async function verifyAccess() {
      if (!(await checkAccess())) {
        const error = new Error('Accès révoqué.');
        error.code = 'ACCESS_REVOKED';
        throw error;
      }

      controller.signal.throwIfAborted();
    }

    async function sendEvent(event) {
      await verifyAccess();

      if (res.destroyed) {
        throw new Error('Connexion interrompue.');
      }

      if (!res.write(`data: ${JSON.stringify(event)}\n\n`)) {
        await once(res, 'drain', {
          signal: controller.signal
        });
      }
    }

    try {
      const cleanQuestion = question.trim();

      if (!streaming) {
        let answer = getQuickAnswer(cleanQuestion);

        if (answer === null) {
          answer = await generateResponse(
            cleanQuestion,
            searchKnowledge(cleanQuestion),
            controller.signal
          );
        }

        await verifyAccess();

        return res.json({
          success: true,
          answer
        });
      }

      await verifyAccess();

      res.setHeader(
        'Content-Type',
        'text/event-stream; charset=utf-8'
      );

      const quickAnswer = getQuickAnswer(cleanQuestion);

      if (quickAnswer !== null) {
        await sendEvent({
          type: 'chunk',
          content: quickAnswer
        });
      } else {
        const context = searchKnowledge(cleanQuestion);

        for await (const chunk of streamResponse(
          cleanQuestion,
          context,
          controller.signal
        )) {
try {
  await sendEvent({
    type: 'chunk',
    content: chunk
  });
} catch (error) {
  controller.abort();
  throw error;
}
        }
      }

      await sendEvent({ type: 'done' });

      res.end();

    } catch (error) {
      controller.abort();

      if (res.destroyed) return;

      if (!res.headersSent) {
        res.removeHeader('Content-Type');

        return res.status(
          error.code === 'ACCESS_REVOKED' ? 401 : 503
        ).json({
          success: false,
          message: 'Assistant indisponible ou accès expiré.'
        });
      }

      res.end();

    } finally {
      clearTimeout(timeout);
      controller.abort();
      res.off('close', onClose);
      generationActive = false;
    }
  }

  router.post('/chat', assistantLimiter, (req, res) =>
    handleRequest(req, res, false)
  );

  router.post('/chat/stream', assistantLimiter, (req, res) =>
    handleRequest(req, res, true)
  );

  return router;
}

module.exports = {
  createAssistantRoutes
};