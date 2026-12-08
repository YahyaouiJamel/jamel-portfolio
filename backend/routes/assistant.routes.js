const express = require('express');

const {
  requireAuth,
  isAuthenticated
} = require('../middleware/auth.middleware');

const {
  searchKnowledge
} = require('../services/knowledge.service');

const {
  generateResponse
} = require('../services/ollama.service');

function createAssistantRoutes(assistantLimiter, redisClient) {
  const router = express.Router();

  let generationActive = false;

  router.use(requireAuth);

  router.post('/chat', assistantLimiter, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');

    const { question } = req.body || {};

    if (
      typeof question !== 'string' ||
      question.trim().length < 3 ||
      question.length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: 'Question invalide (3 à 500 caractères).'
      });
    }

    if (generationActive) {
      return res.status(429).json({
        success: false,
        message: 'Assistant occupé. Réessayez plus tard.'
      });
    }

    const initialSession = {
      role: req.session.role,
      loginAt: req.session.loginAt,
      accessId: req.session.accessId,
      accessHash: req.session.accessHash
    };

    generationActive = true;

    const controller = new AbortController();

    const disconnected = () =>
      controller.signal.aborted || res.destroyed;

    const onClose = () => {
      if (!res.writableEnded) {
        controller.abort();
      }
    };

    res.once('close', onClose);

    const unauthorized = () => res.status(401).json({
      success: false,
      message: 'Session expirée ou accès révoqué.'
    });

    try {
      const context = searchKnowledge(question.trim());

      const answer = await generateResponse(
        question.trim(),
        context,
        controller.signal
      );

      if (disconnected()) {
        return;
      }

      // Vérification de la session dans son stockage réel

      const currentSession = await new Promise((resolve, reject) => {
        req.sessionStore.get(req.sessionID, (error, session) => {
          if (error) {
            return reject(error);
          }

          resolve(session);
        });
      });

      if (disconnected()) {
        return;
      }

      if (
        !isAuthenticated({ session: currentSession }) ||
        currentSession.role !== initialSession.role ||
        currentSession.loginAt !== initialSession.loginAt ||
        currentSession.accessId !== initialSession.accessId ||
        currentSession.accessHash !== initialSession.accessHash
      ) {
        return unauthorized();
      }

      // Vérification de la révocation du recruteur

      if (currentSession.role === 'recruiter') {
        const {
          getActiveAccess
        } = require('../services/recruiter-access.service');

        const access = await getActiveAccess(
          redisClient,
          currentSession.accessHash,
          currentSession.accessId
        );

        if (disconnected()) {
          return;
        }

        if (!access) {
          return unauthorized();
        }
      }

      if (disconnected()) {
        return;
      }

      if (!isAuthenticated({ session: currentSession })) {
        return unauthorized();
      }

      return res.json({
        success: true,
        answer
      });

    } catch {
      if (disconnected()) {
        return;
      }

      return res.status(503).json({
        success: false,
        message: 'Assistant IA temporairement indisponible.'
      });

    } finally {
      res.off('close', onClose);
      generationActive = false;
    }
  });

  return router;
}

module.exports = {
  createAssistantRoutes
};