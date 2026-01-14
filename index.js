const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Para que Express pueda leer JSON
app.use(express.json());

// Ruta principal
app.get('/', (req, res) => {
  res.send('API funcionando correctamente 🚀');
});

// Ruta que servirá más adelante para WhatsApp
app.post('/mensaje', (req, res) => {
  const { texto } = req.body;
  res.json({ recibido: texto });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
});
