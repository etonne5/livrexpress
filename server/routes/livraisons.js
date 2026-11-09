const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

// Attention à la casse : PrismaBetterSqlite3 (et non SQLite3)
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');

// On importe notre service Twilio
const { envoyerMessageLivraison } = require('../services/twilioService');

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Créer une livraison
router.post('/', async (req, res) => {
    try {
        const { clientNom, clientTel, adresse } = req.body;

        // 1. On enregistre dans la base de données
        const nouvelleLivraison = await prisma.livraison.create({
            data: { clientNom, clientTel, adresse }
        });

        // 2. On envoie le message WhatsApp en arrière-plan (sans bloquer la réponse)
        envoyerMessageLivraison(clientTel, clientNom);

        // 3. On renvoie la réponse au frontend
        res.status(201).json(nouvelleLivraison);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Erreur lors de la création" });
    }
});

// Récupérer toutes les livraisons
router.get('/', async (req, res) => {
    try {
        const livraisons = await prisma.livraison.findMany();
        res.json(livraisons);
    } catch (error) {
        res.status(500).json({ error: "Erreur lors de la récupération" });
    }
});


// Route pour mettre à jour le statut d'une livraison
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { statut } = req.body;

        const livraisonMiseAJour = await prisma.livraison.update({
            where: { id: parseInt(id) },
            data: { statut }
        });

        res.json(livraisonMiseAJour);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Erreur lors de la mise à jour" });
    }
});


// LIGNE CRUCIALE : On exporte le routeur
module.exports = router; 