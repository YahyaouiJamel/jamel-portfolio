const express = require('express');

const {
    requireAdmin
} = require('../middleware/auth.middleware');

const {
    createAccess,
    revokeAccess,
    listAccesses,
    updatePermissions,
recoverLink
} = require('../services/recruiter-access.service');


function createRecruiterAdminRoutes(redisClient) {

    const router = express.Router();

    router.use(requireAdmin);


    // Création d'un lien recruteur

    router.post('/links', async (req, res) => {

        const { label } = req.body ?? {};

        if (
            typeof label !== 'string' ||
            label.trim().length < 2 ||
            label.trim().length > 150
        ) {

            return res.status(400).json({
                success: false,
                message: 'Nom du recruteur invalide.'
            });

        }

        try {

            const access = await createAccess(
                redisClient,
                label
            );

            return res.status(201).json({

                success: true,

                id: access.id,

                label: access.label,

                createdAt: access.createdAt,

                expiresAt: null,

                link: `/access#${access.token}`

            });

        } catch (error) {

            console.error('[Recruiter] Erreur de création.');

            return res.status(500).json({

                success: false,

                message: 'Impossible de créer le lien.'

            });

        }

    });
router.delete('/links/:accessHash', async (req, res) => {

    try {

        const revoked = await revokeAccess(
            redisClient,
            req.params.accessHash
        );

        if (!revoked) {

            return res.status(404).json({
                success: false,
                message: 'Lien introuvable.'
            });

        }

        return res.json({
            success: true,
            message: 'Lien révoqué définitivement.'
        });

    } catch (error) {

        return res.status(503).json({
            success: false,
            message: 'Impossible de révoquer le lien.'
        });

    }

});router.get('/links', async (req, res) => {

    try {

        const accesses = await listAccesses(redisClient);

        return res.json({
            success: true,
            accesses
        });

    } catch (error) {

        return res.status(503).json({
            success: false,
            message: 'Impossible de récupérer les liens.'
        });

    }

});
router.put('/links/:accessHash/permissions', async (req, res) => {

    try {

        const updated = await updatePermissions(
            redisClient,
            req.params.accessHash,
            req.body?.allowedDocuments
        );

        if (!updated) {

            return res.status(404).json({
                success: false,
                message: 'Lien introuvable.'
            });

        }

        return res.json({
            success: true,
            message: 'Autorisations mises à jour.'
        });

    } catch (error) {

        if (error instanceof TypeError) {

            return res.status(400).json({
                success: false,
                message: 'Permissions invalides.'
            });

        }

        return res.status(503).json({
            success: false,
            message: 'Modification impossible.'
        });

    }

});
router.get('/links/:accessHash/copy', async (req, res) => {

    res.setHeader('Cache-Control', 'no-store');

    try {

        const link = await recoverLink(
            redisClient,
            req.params.accessHash
        );

        if (!link) {

            return res.status(404).json({
                success: false,
                message: 'Lien introuvable ou non récupérable.'
            });

        }

        return res.json({
            success: true,
            link
        });

    } catch {

        return res.status(503).json({
            success: false,
            message: 'Impossible de récupérer le lien.'
        });

    }

});
    return router;

}


module.exports = {

    createRecruiterAdminRoutes

};