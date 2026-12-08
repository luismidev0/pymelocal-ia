import { Component, NgZone, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LocalNotifications } from '@capacitor/local-notifications';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline, arrowBackOutline, calendarOutline, chatboxEllipsesOutline, chevronBackOutline,
  chevronForwardOutline, copyOutline, documentTextOutline, homeOutline, refreshOutline,
  settingsOutline, shareSocialOutline, sparklesOutline, star, starOutline, trashOutline,
} from 'ionicons/icons';

@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet],
  template: `<ion-app><ion-router-outlet></ion-router-outlet></ion-app>`,
})
export class App {
  private router = inject(Router);
  private zona = inject(NgZone);

  constructor() {
    // RF17: al tocar el recordatorio, la aplicación abre el calendario con la publicación
    LocalNotifications.addListener('localNotificationActionPerformed', () => {
      this.zona.run(() => this.router.navigateByUrl('/tabs/calendario'));
    }).catch(() => { /* navegador sin notificaciones */ });

    addIcons({
      addOutline, arrowBackOutline, calendarOutline, chatboxEllipsesOutline, chevronBackOutline,
      chevronForwardOutline, copyOutline, documentTextOutline, homeOutline, refreshOutline,
      settingsOutline, shareSocialOutline, sparklesOutline, star, starOutline, trashOutline,
    });
  }
}
