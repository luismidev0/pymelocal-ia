import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent } from '@ionic/angular/standalone';

/** Pantalla 01 · Bienvenida: punto de partida de la aplicación. */
@Component({
  selector: 'app-bienvenida',
  imports: [IonContent, IonButton, RouterLink],
  template: `
    <ion-content>
      <div class="caja">
        <div class="marca">
          <svg class="logo" viewBox="0 0 100 100" role="img" aria-label="Logo de PymeLocal IA">
            <rect width="100" height="100" rx="22" fill="#1967d2"/>
            <g transform="translate(22 23) scale(0.56)">
              <rect x="8" y="12" width="84" height="62" rx="17" fill="#fff"/>
              <polygon points="22,72 22,93 46,72" fill="#fff"/>
              <polygon points="44.0,19.5 49.0,38.0 67.5,43.0 49.0,48.0 44.0,66.5 39.0,48.0 20.5,43.0 39.0,38.0" fill="#1967d2"/>
              <polygon points="71.0,19.5 73.0,27.0 80.5,29.0 73.0,31.0 71.0,38.5 69.0,31.0 61.5,29.0 69.0,27.0" fill="#f9ab00"/>
            </g>
          </svg>
          <h1>PymeLocal IA</h1>
          <div class="franja" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
          <p class="pl-muted">Publicaciones y respuestas a reseñas para tu negocio, en segundos.</p>
        </div>
        <svg class="ilustracion" viewBox="0 0 320 170" role="img" aria-label="Una reseña de cinco estrellas y su respuesta generada">
          <rect x="8" y="10" width="206" height="78" rx="14" fill="#fff" stroke="#dadce0" stroke-width="1.5"/>
          <polygon points="34.0,33.0 36.1,37.9 41.0,40.0 36.1,42.1 34.0,47.0 31.9,42.1 27.0,40.0 31.9,37.9" fill="#f9ab00"/><polygon points="51.0,33.0 53.1,37.9 58.0,40.0 53.1,42.1 51.0,47.0 48.9,42.1 44.0,40.0 48.9,37.9" fill="#f9ab00"/><polygon points="68.0,33.0 70.1,37.9 75.0,40.0 70.1,42.1 68.0,47.0 65.9,42.1 61.0,40.0 65.9,37.9" fill="#f9ab00"/><polygon points="85.0,33.0 87.1,37.9 92.0,40.0 87.1,42.1 85.0,47.0 82.9,42.1 78.0,40.0 82.9,37.9" fill="#f9ab00"/><polygon points="102.0,33.0 104.1,37.9 109.0,40.0 104.1,42.1 102.0,47.0 99.9,42.1 95.0,40.0 99.9,37.9" fill="#f9ab00"/>
          <rect x="26" y="56" width="150" height="7" rx="3.5" fill="#dadce0"/>
          <rect x="26" y="70" width="104" height="7" rx="3.5" fill="#dadce0"/>
          <rect x="106" y="98" width="206" height="62" rx="14" fill="#1967d2"/>
          <polygon points="132.0,116.0 134.8,126.2 145.0,129.0 134.8,131.8 132.0,142.0 129.2,131.8 119.0,129.0 129.2,126.2" fill="#fff"/>
          <rect x="156" y="116" width="134" height="7" rx="3.5" fill="#fff" opacity="0.95"/>
          <rect x="156" y="130" width="112" height="7" rx="3.5" fill="#fff" opacity="0.75"/>
          <rect x="156" y="144" width="70" height="7" rx="3.5" fill="#fff" opacity="0.55"/>
        </svg>
        <ul class="puntos">
          <li><b>Ideas de publicación</b> para Google Business y Facebook.</li>
          <li><b>Respuestas a reseñas</b> con el tono de tu negocio.</li>
          <li><b>Calendario</b> con recordatorios para publicar a tiempo.</li>
        </ul>
        <div class="acciones">
          <ion-button expand="block" routerLink="/registro">Crear cuenta</ion-button>
          <ion-button expand="block" fill="outline" routerLink="/iniciar-sesion">Ya tengo cuenta</ion-button>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .caja { min-height: 100%; display: flex; flex-direction: column; gap: 22px; padding: calc(40px + var(--ion-safe-area-top, 0px)) 24px calc(32px + var(--ion-safe-area-bottom, 0px)); }
    .marca { display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; }
    .logo { width: 76px; height: 76px; }
    .ilustracion { width: 100%; max-width: 340px; align-self: center; background: var(--pl-fill); border-radius: 16px; padding: 14px; box-sizing: border-box; }
    h1 { margin: 0; font-size: 28px; font-weight: 700; }
    .franja { display: flex; gap: 6px; }
    .franja span { width: 28px; height: 5px; border-radius: 3px; background: var(--ion-color-primary); }
    .franja span:nth-child(2) { background: var(--ion-color-danger); }
    .franja span:nth-child(3) { background: var(--ion-color-warning); }
    .franja span:nth-child(4) { background: var(--ion-color-success); }
    .marca p { max-width: 280px; font-size: 15px; }
    .puntos { margin: 0; padding: 0 4px 0 22px; display: flex; flex-direction: column; gap: 10px; font-size: 14px; line-height: 1.4; }
    .acciones { margin-top: auto; display: flex; flex-direction: column; gap: 12px; }
  `],
})
export class BienvenidaPage {}
