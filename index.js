const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Para que Express pueda leer JSON y formularios (Twilio usa x-www-form-urlencoded)
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Ruta principal
app.get('/', (req, res) => {
  res.send('API funcionando correctamente 🚀');
});

// Ruta de prueba simple con JSON
app.post('/mensaje', (req, res) => {
  const { texto } = req.body;
  res.json({ recibido: texto });
});

// 🔹 Webhook de WhatsApp (Twilio Sandbox)
app.post('/whatsapp', (req, res) => {
  const mensaje = req.body.Body || '';
  const desde = req.body.From || '';

  console.log('Mensaje recibido desde:', desde, '=>', mensaje);

  // Twilio espera XML (TwiML)
  res.set('Content-Type', 'text/xml');
  res.send(`
    <Response>
      <Message>
        Hola! Soy tu bot 🤖. Me escribiste: "${mensaje}"
      </Message>
    </Response>
  `);
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
});
