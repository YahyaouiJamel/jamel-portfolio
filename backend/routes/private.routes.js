const express = require('express');

const {
    requireAuth
} = require('../middleware/auth.middleware');


const router = express.Router();


// Protection de toutes les routes de ce fichier

router.use(requireAuth);


// Route privée de test

router.get('/test', (req, res) => {

    return res.json({

        success: true,

        message: 'Accès privé autorisé.'

    });

});


module.exports = router;