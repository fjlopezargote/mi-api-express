const express = require('express');
const axios = require('axios');
const https = require('https');

const app = express();
const PORT = process.env.PORT || 3000;

// Para que Express pueda leer JSON y formularios (Twilio usa x-www-form-urlencoded)
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

//
function escapeXml(str = '') {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function truncate(str = '', max = 1400) {
  return str.length > max ? str.slice(0, max - 3) + '...' : str;
}

// Ruta de prueba simple con JSON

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
app.post('/whatsapp', async (req, res) => {
  const mensaje = (req.body.Body || '').trim();
  const desde = req.body.From || '';

  console.log('Mensaje recibido desde:', desde, '=>', mensaje);

  const url = `https://apiproduce.dicapi.mil.pe/api/navenacional/listarPor?nroMatricula=${encodeURIComponent(mensaje)}`;

  const httpsAgent = new https.Agent({ rejectUnauthorized: false }); // SOLO PRUEBAS

  let respuestaTexto = '';

  try {
    const response = await axios.get(url, {
      httpsAgent,
      timeout: 8000,
      headers: { Accept: 'application/json' }
    });

    const payload = response.data;

   

if (!payload?.isSuccess) {
  respuestaTexto = `⚠️ El servicio respondió error: ${payload?.errorMessage || 'desconocido'}`;
} else if (!payload?.data || payload.data.length === 0) {
  respuestaTexto = `❌ No se encontró información para la matrícula ${mensaje}`;
} else {
  const n = payload.data[0];

  respuestaTexto = [
    `🚢 ${n.nombreNave} (${n.nroMatricula})`,
    `Estado: ${n.estadoNave}`,
    `Matrícula: ${n.fechaMatricula}`,
    `Navegación: ${n.tipoNavegacion}`,
    `Clase: ${n.claseNave?.trim()}`,
    `Subclase: ${n.subClaseNave?.trim()}`,
    `Propulsión: ${n.tipoPropulsion}`,
    `Eslora: ${n.eslora} m | Manga: ${n.manga} m | Puntal: ${n.puntal} m`,
    `Arqueo Bruto: ${n.arqueoBruto} | Neto: ${n.arqueoNeto}`,
    `Bodega: ${n.capacidadBodega} m³`
  ].filter(Boolean).join('\n');
}


    // if (!payload || (Array.isArray(payload) && payload.length === 0)) {
    //   respuestaTexto = `❌ No se encontró información para la matrícula ${mensaje}`;
    // } else {
    //   const item = Array.isArray(payload) ? payload[0] : payload;

    //   respuestaTexto = [
    //     `🚢 Matrícula: ${mensaje}`,
    //     item?.nombreNave ? `Nombre: ${item.nombreNave}` : null,
    //     item?.tipoNave ? `Tipo: ${item.tipoNave}` : null,
    //     item?.bandera ? `Bandera: ${item.bandera}` : null,
    //     item?.estado ? `Estado: ${item.estado}` : null,
    //   ].filter(Boolean).join('\n');
    // }
  } catch (error) {
    console.error('Error consultando API:', error);
    respuestaTexto = '⚠️ Error consultando el servicio de DICAPI. Intenta más tarde.';
  }

  res.set('Content-Type', 'text/xml');
  res.send(`
    <Response>
      <Message>${escapeXml(truncate(respuestaTexto))}</Message>
    </Response>
  `);
});






// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
});
