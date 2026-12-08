/**
 * Servicio de IA de PymeLocal IA (función serverless de Vercel).
 *
 * La aplicación móvil no llama directamente a la API del modelo: envía aquí los
 * datos del negocio y este servicio arma el pedido y agrega la clave, que vive
 * solo en la variable de entorno ANTHROPIC_API_KEY. Así la clave nunca queda
 * dentro del APK ni en el repositorio (RNF8).
 *
 * POST /api/generar
 *   { tipo: "ideas", perfil, red, tema }            -> { ideas: [string, string, string] }
 *   { tipo: "respuesta", perfil, resena, estrellas } -> { texto: string }
 */

const MODELO = process.env.MODELO_IA || 'claude-haiku-5-5';
const LIMITE_POR_MINUTO = 12;
const visitas = new Map(); // límite básico por dirección IP

function limitado(ip) {
  const ahora = Date.now();
  const recientes = (visitas.get(ip) || []).filter((t) => ahora - t < 60000);
  recientes.push(ahora);
  visitas.set(ip, recientes);
  return recientes.length > LIMITE_POR_MINUTO;
}

const corto = (valor, max) => String(valor ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

function contexto(perfil) {
  return (
    `Negocio: ${corto(perfil.nombre, 80)}. Tipo: ${corto(perfil.tipo, 40)}. Ciudad: ${corto(perfil.ciudad, 60)}. ` +
    `Descripción: ${corto(perfil.descripcion, 220) || 'sin descripción'}. Tono de comunicación: ${corto(perfil.tono, 20).toLowerCase()}.`
  );
}

function pedidoIdeas(perfil, red, tema) {
  const sobre = corto(tema, 120);
  return (
    `Eres redactor de redes sociales para negocios locales pequeños en Colombia. ${contexto(perfil)}\n` +
    `Escribe 3 publicaciones distintas para ${red === 'Facebook' ? 'Facebook' : 'el perfil de Google Business'}` +
    (sobre ? ` sobre este tema: "${sobre}".` : '.') +
    ` Cada una en español, lista para copiar, de máximo 60 palabras, con el tono indicado y una invitación clara a ` +
    `visitar o escribir al negocio. No inventes precios, direcciones, teléfonos ni horarios. ` +
    `Escribe solo el texto de las 3 publicaciones, sin numerarlas, sin títulos y sin explicaciones, ` +
    `y sepáralas con una línea que contenga únicamente ###.`
  );
}

function pedidoRespuesta(perfil, resena, estrellas) {
  return (
    `Eres el dueño de un negocio local pequeño en Colombia y respondes una reseña de un cliente. ${contexto(perfil)}\n` +
    `Reseña (${estrellas} de 5 estrellas): "${corto(resena, 800)}"\n` +
    `Escribe una sola respuesta en español, de máximo 70 palabras, con el tono indicado. Agradece, responde a lo que ` +
    `dice el cliente y, si la reseña es negativa, ofrece disculpas y una forma de resolverlo sin discutir. ` +
    `No inventes datos. Responde solo con el texto de la respuesta, sin comillas.`
  );
}

/** Quita numeración, comillas y viñetas que el modelo pueda agregar a una idea. */
const limpiar = (t) => String(t).replace(/^[\s\d.\-*)#"'“”\[\],]+/, '').replace(/[\s"'“”\[\],]+$/, '').trim();

/**
 * Convierte la respuesta del modelo en una lista de ideas. El formato pedido es texto
 * separado por líneas "###"; si el modelo responde con un arreglo JSON o con párrafos,
 * también se acepta.
 */
function leerIdeas(texto) {
  const porSeparador = texto.split(/\n?\s*#{3,}\s*\n?/).map(limpiar).filter((t) => t.length > 20);
  if (porSeparador.length >= 2) return porSeparador.slice(0, 3);
  const inicio = texto.indexOf('[');
  const fin = texto.lastIndexOf(']');
  if (inicio >= 0 && fin > inicio) {
    try {
      const arreglo = JSON.parse(texto.slice(inicio, fin + 1));
      if (Array.isArray(arreglo)) return arreglo.map(limpiar).filter(Boolean).slice(0, 3);
    } catch (e) { /* se intenta por comillas y por párrafos */ }
    const entreComillas = [...texto.slice(inicio, fin + 1).matchAll(/"((?:[^"\\]|\\.){20,})"/g)].map((m) => limpiar(m[1].replace(/\\n/g, ' ').replace(/\\"/g, '"')));
    if (entreComillas.length >= 2) return entreComillas.slice(0, 3);
  }
  return texto.split(/\n{2,}/).map(limpiar).filter((t) => t.length > 20).slice(0, 3);
}

async function preguntarAlModelo(pedido) {
  const respuesta = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({ model: MODELO, max_tokens: 700, messages: [{ role: 'user', content: pedido }] }),
  });
  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    throw new Error(`El modelo respondió ${respuesta.status}: ${detalle.slice(0, 200)}`);
  }
  const datos = await respuesta.json();
  return (datos.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Usa el método POST.' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ error: 'Falta configurar la clave del servicio de IA.' });

  const ip = String(req.headers['x-forwarded-for'] || 'desconocida').split(',')[0].trim();
  if (limitado(ip)) return res.status(429).json({ error: 'Demasiadas solicitudes. Espera un minuto e intenta de nuevo.' });

  const cuerpo = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const perfil = cuerpo.perfil || {};
  if (!corto(perfil.nombre, 80)) return res.status(400).json({ error: 'Falta el perfil del negocio.' });

  try {
    if (cuerpo.tipo === 'ideas') {
      const pedido = pedidoIdeas(perfil, cuerpo.red, cuerpo.tema);
      let ideas = leerIdeas(await preguntarAlModelo(pedido));
      if (ideas.length < 3) ideas = leerIdeas(await preguntarAlModelo(pedido)); // un reintento si llegan incompletas
      if (ideas.length === 0) return res.status(502).json({ error: 'La IA no devolvió ideas.' });
      return res.status(200).json({ ideas });
    }
    if (cuerpo.tipo === 'respuesta') {
      if (!corto(cuerpo.resena, 800)) return res.status(400).json({ error: 'Falta el texto de la reseña.' });
      const estrellas = Math.min(5, Math.max(1, Number(cuerpo.estrellas) || 5));
      const texto = await preguntarAlModelo(pedidoRespuesta(perfil, cuerpo.resena, estrellas));
      if (!texto) return res.status(502).json({ error: 'La IA no devolvió una respuesta.' });
      return res.status(200).json({ texto: texto.replace(/^"+|"+$/g, '') });
    }
    return res.status(400).json({ error: 'El tipo debe ser "ideas" o "respuesta".' });
  } catch (error) {
    console.error(error);
    return res.status(502).json({ error: 'No se pudo generar el texto. Intenta de nuevo.' });
  }
};
