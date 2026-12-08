# Servicio de IA de PymeLocal IA

Función serverless que recibe los datos del negocio desde la aplicación, arma el pedido
y llama a la API del modelo de lenguaje. La clave de la API vive solo aquí, como variable
de entorno, y nunca dentro de la aplicación.

## Despliegue en Vercel

```bash
cd servidor-ia
vercel --prod                                  # crea el proyecto y lo despliega
vercel env add ANTHROPIC_API_KEY production    # pega la clave cuando la pida
vercel --prod                                  # vuelve a desplegar con la clave
```

La URL del servicio queda como `https://<proyecto>.vercel.app/api/generar`. Esa URL se
escribe en `src/app/ia.config.ts` de la aplicación.

## Prueba

```bash
curl -X POST https://<proyecto>.vercel.app/api/generar \
  -H 'content-type: application/json' \
  -d '{"tipo":"ideas","red":"Facebook","tema":"promoción de fin de semana","perfil":{"nombre":"Panadería La Esquina","tipo":"Panadería","ciudad":"Medellín","descripcion":"Pan artesanal","tono":"Cercano"}}'
```

## Protecciones

- El servicio solo acepta los dos pedidos de la aplicación (ideas y respuesta a reseña);
  no reenvía pedidos libres al modelo.
- Recorta la longitud de cada campo y limita las respuestas a 700 tokens.
- Aplica un límite básico de 12 solicitudes por minuto por dirección IP.
