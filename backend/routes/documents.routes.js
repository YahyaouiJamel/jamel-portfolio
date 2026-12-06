const express = require('express');
const path = require('node:path');
const fs = require('node:fs/promises');

const {
    requireAuth
} = require('../middleware/auth.middleware');

const router = express.Router();

const PRIVATE_DIR = path.resolve(__dirname, '../private');

const categories = [
    'cv',
    'diplomes',
    'certifications',
    'formations',
    'stages',
    'experiences'
];

// Protection de toutes les routes

router.use(requireAuth);

function canAccessDocument(req, category, filename) {

    if (req.session.role === 'admin') {
        return true;
    }

    if (req.session.role !== 'recruiter') {
        return false;
    }

    const permissions = req.recruiterAccess?.allowedDocuments;

    return (
        Array.isArray(permissions) &&
        permissions.includes(`${category}/${filename}`)
    );

}
// Vérification du nom du fichier

function isValidFilename(filename) {

    return (
        typeof filename === 'string' &&
        /^[a-zA-Z0-9_-]+\.pdf$/i.test(filename)
    );

}


// Liste des documents par catégorie

router.get('/:category', async (req, res) => {

    const { category } = req.params;

    if (!categories.includes(category)) {

        return res.status(404).json({
            success: false,
            message: 'Catégorie introuvable.'
        });

    }

    try {

        const directory = path.join(
            PRIVATE_DIR,
            category
        );

        const files = await fs.readdir(directory, {
            withFileTypes: true
        });

        const documents = files
.filter(file =>
    file.isFile() &&
    isValidFilename(file.name) &&
    canAccessDocument(req, category, file.name)
)
            .map(file => ({

                name: file.name,

                category,

                viewUrl:
                    `/api/documents/${category}/${file.name}`,

                downloadUrl:
                    `/api/documents/${category}/${file.name}?download=true`

            }));

        return res.json({
            success: true,
            documents
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: 'Impossible de récupérer les documents.'
        });

    }

});


// Consultation et téléchargement

router.get('/:category/:filename', async (req, res) => {

    const { category, filename } = req.params;

    if (
        !categories.includes(category) ||
        !isValidFilename(filename)
    ) {

        return res.status(404).json({
            success: false,
            message: 'Document introuvable.'
        });

    }
if (!canAccessDocument(req, category, filename)) {

    return res.status(403).json({

        success: false,

        message: 'Accès à ce document interdit.'

    });

}
    try {

        const filePath = path.join(
            PRIVATE_DIR,
            category,
            filename
        );

        const stats = await fs.lstat(filePath);

        if (!stats.isFile() || stats.isSymbolicLink()) {

            return res.status(404).json({
                success: false,
                message: 'Document introuvable.'
            });

        }

        const realRoot = await fs.realpath(PRIVATE_DIR);

        const realFile = await fs.realpath(filePath);

        const relative = path.relative(realRoot, realFile);

        if (
            relative === '..' ||
            relative.startsWith('..' + path.sep) ||
            path.isAbsolute(relative)
        ) {

            return res.status(403).json({
                success: false,
                message: 'Accès interdit.'
            });

        }

        res.setHeader('Cache-Control', 'no-store');

        res.setHeader(
            'X-Content-Type-Options',
            'nosniff'
        );

        res.type('application/pdf');

        if (req.query.download === 'true') {

            return res.download(realFile, filename);

        }

        res.setHeader(
            'Content-Disposition',
            `inline; filename="${filename}"`
        );

        return res.sendFile(realFile);

    } catch (error) {

        return res.status(404).json({
            success: false,
            message: 'Document introuvable.'
        });

    }

});

module.exports = router;