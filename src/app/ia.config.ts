/**
 * Dirección del servicio de IA (carpeta `servidor-ia`, desplegada en Vercel).
 *
 * La aplicación nunca guarda la clave de la API del modelo: solo conoce esta
 * dirección. Si se deja vacía, la aplicación usa el generador de demostración
 * sin conexión.
 */
export const URL_SERVICIO_IA = 'https://servidor-ia-two.vercel.app/api/generar';
