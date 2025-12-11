// index.js
const express = require('express');
const app = express();

// Port sur lequel le serveur écoutera
const PORT = 3000;

// Middleware pour parser le JSON (optionnel mais très utilisé)
app.use(express.json());

// Route GET simple
app.get('/', (req, res) => {
  res.send('Hello depuis Express !');
});

// Exemple de route avec paramètre
app.get('/users/:id', (req, res) => {
  const userId = req.params.id;
  res.json({ message: `User ID: ${userId}` });
});

// Lancement du serveur
app.listen(PORT, () => {
  console.log(`Serveur lancé sur http://localhost:${PORT}`);
});
