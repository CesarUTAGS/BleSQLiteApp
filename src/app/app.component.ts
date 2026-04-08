import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { 
  IonApp, IonRouterOutlet, IonItem, IonHeader, 
  IonToolbar, IonTitle, IonContent, IonList, 
  IonLabel, IonMenu 
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  standalone: true,
  imports: [
    IonLabel, IonList, IonContent, IonTitle, 
    IonToolbar, IonHeader, IonItem, IonApp, 
    IonRouterOutlet, IonMenu
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA] 
})
export class AppComponent {
  constructor() {}
}