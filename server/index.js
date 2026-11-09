const express = require('express');
const cors = require('cors');
require('dotenv').config();

// On importe nos routes
const livraisonsRoutes = require('./routes/livraisons');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Route de test
app.get('/api/health', (req, res) => {
    res.json({ status: "OK", message: "Le serveur LivrExpress est en ligne !" });
});

// ON BRANCHE LES ROUTES ICI
app.use('/api/livraisons', livraisonsRoutes);

app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
});