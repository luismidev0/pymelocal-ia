import { Injectable } from '@angular/core';
import { URL_SERVICIO_IA } from '../ia.config';
import { PerfilNegocio, Red } from './models';

const ESPERA_MS = 25000;

/**
 * RF6, RF7 y RF8: generación de ideas de publicación y de respuestas a reseñas.
 * La aplicación envía los datos del negocio al servicio de IA (carpeta `servidor-ia`),
 * que es el único que conoce la clave de la API del modelo (RNF8). Si no hay
 * dirección configurada, usa un generador de demostración sin conexión.
 */
@Injectable({ providedIn: 'root' })
export class IaService {
  readonly modo: 'ia' | 'demo' = URL_SERVICIO_IA ? 'ia' : 'demo';

  private async pedir<T>(cuerpo: object): Promise<T> {
    const control = new AbortController();
    const reloj = setTimeout(() => control.abort(), ESPERA_MS);
    try {
      const r = await fetch(URL_SERVICIO_IA, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(cuerpo),
        signal: control.signal,
      });
      const datos = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(datos?.error ?? 'El servicio de IA no respondió.');
      return datos as T;
    } finally {
      clearTimeout(reloj);
    }
  }

  /** RF6: tres ideas de publicación para la red elegida. */
  async generarIdeas(p: PerfilNegocio, red: Red, tema: string): Promise<string[]> {
    if (this.modo === 'demo') return this.demoIdeas(p, red, tema);
    const { ideas } = await this.pedir<{ ideas: string[] }>({ tipo: 'ideas', perfil: p, red, tema });
    if (!ideas?.length) throw new Error('La IA no devolvió ideas. Intenta de nuevo.');
    return ideas;
  }

  /** RF7: borrador de respuesta a una reseña. */
  async generarRespuesta(p: PerfilNegocio, resena: string, estrellas: number): Promise<string> {
    if (this.modo === 'demo') return this.demoRespuesta(p, resena, estrellas);
    const { texto } = await this.pedir<{ texto: string }>({ tipo: 'respuesta', perfil: p, resena, estrellas });
    if (!texto) throw new Error('La IA no devolvió una respuesta. Intenta de nuevo.');
    return texto;
  }

  // ---------- Generador de demostración (sin conexión) ----------

  private azar<T>(lista: T[]): T[] {
    return [...lista].sort(() => Math.random() - 0.5);
  }

  private demoIdeas(p: PerfilNegocio, red: Red, tema: string): string[] {
    const t = tema.trim();
    const sobre = t ? t.charAt(0).toLowerCase() + t.slice(1) : 'lo que nos hace diferentes';
    const cierre = red === 'Google Business'
      ? 'Búscanos en Google Maps y ven a visitarnos.'
      : 'Escríbenos por mensaje y te contamos más.';
    const saludo = { Cercano: '¡Hola, vecinos!', Formal: 'Estimados clientes:', Divertido: '¡Atención, atención!' }[p.tono];
    const remate = { Cercano: 'Los esperamos con gusto.', Formal: 'Será un gusto atenderlos.', Divertido: 'No digan que no les avisamos.' }[p.tono];
    const plantillas = [
      `${saludo} En ${p.nombre} queremos contarles sobre ${sobre}. ${p.descripcion ? p.descripcion + ' ' : ''}${cierre} ${remate}`,
      `¿Buscas ${p.tipo.toLowerCase()} en ${p.ciudad}? En ${p.nombre} tenemos novedades: ${sobre}. ${cierre}`,
      `Esta semana en ${p.nombre}: ${sobre}. Gracias a todos los clientes de ${p.ciudad} que nos acompañan cada día. ${remate}`,
      `${saludo} Detrás de ${p.nombre} hay un equipo que trabaja por atenderte mejor. Hoy te hablamos de ${sobre}. ${cierre}`,
      `Si todavía no conoces ${p.nombre}, este es un buen momento: ${sobre}. Estamos en ${p.ciudad}. ${cierre} ${remate}`,
      `Tu opinión nos ayuda a crecer. Cuéntanos qué te parece ${sobre} y déjanos tu reseña. ${p.nombre}, ${p.ciudad}. ${remate}`,
    ];
    return this.azar(plantillas).slice(0, 3);
  }

  private demoRespuesta(p: PerfilNegocio, resena: string, estrellas: number): string {
    const saludo = { Cercano: '¡Hola! ', Formal: 'Cordial saludo. ', Divertido: '¡Hola, hola! ' }[p.tono];
    const menciona = resena.trim().length > 12 ? ' Leímos con atención tu comentario.' : '';
    const opciones = estrellas >= 4
      ? [
          `${saludo}Muchas gracias por tu reseña y por elegir ${p.nombre}.${menciona} Nos alegra saber que tuviste una buena experiencia y esperamos verte pronto de nuevo.`,
          `${saludo}Gracias por tomarte el tiempo de calificarnos.${menciona} En ${p.nombre} trabajamos cada día para que vuelvas con gusto. ¡Te esperamos!`,
        ]
      : estrellas === 3
        ? [
            `${saludo}Gracias por tu opinión sobre ${p.nombre}.${menciona} Tomamos nota de lo que podemos mejorar y esperamos que en tu próxima visita la experiencia sea mejor.`,
            `${saludo}Agradecemos tu reseña.${menciona} Nos sirve para mejorar el servicio en ${p.nombre}. Si quieres contarnos más detalles, con gusto te escuchamos.`,
          ]
        : [
            `${saludo}Lamentamos que tu experiencia en ${p.nombre} no haya sido la esperada.${menciona} Te ofrecemos disculpas y queremos resolverlo: escríbenos para revisar tu caso personalmente.`,
            `${saludo}Gracias por decirnos lo que pasó.${menciona} En ${p.nombre} no queremos que ningún cliente se vaya inconforme. Te pedimos disculpas y te invitamos a contactarnos para darte una solución.`,
          ];
    return this.azar(opciones)[0];
  }
}
