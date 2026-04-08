import { Component, OnInit, NgZone } from '@angular/core';
import { BleService } from '../services/ble.service';
import { DatabaseService } from '../services/database.service'; 
import { Chart } from 'chart.js/auto';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonList, 
  IonItem, IonLabel, IonInput, IonMenu, IonMenuButton, IonButtons, 
  IonSplitPane, IonGrid, IonRow, IonCol, IonCard, IonCardContent, 
  IonCardHeader, IonCardTitle, IonMenuToggle, IonIcon, IonListHeader } from '@ionic/angular/standalone';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [IonListHeader, IonIcon, 
    CommonModule, FormsModule, IonLabel, IonItem, IonHeader, IonToolbar, 
    IonTitle, IonContent, IonButton, IonList, IonInput, IonMenu, 
    IonMenuButton, IonButtons, IonSplitPane, IonGrid, IonRow, IonCol,
    IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonMenuToggle
  ],
})
export class HomePage implements OnInit {

  isLoggedIn: boolean = false;
  isRegistering: boolean = false;
  email: string = '';
  password: string = '';
  loginError: string = '';

  currentView: number = 1;

  devices: any[] = [];
  deviceId: string = '';
  historial: any[] = [];

  chartTempRt: any;
  chartHumRt: any;
  chartStatsTemp: any;
  chartStatsHum: any;
  
  tempData: number[] = [];
  humData: number[] = [];
  labels: number[] = [];

  registeredUsers: any[] = [
    { email: 'admin@test.com', password: '123456' } 
  ];

  constructor(
    private ble: BleService, 
    private db: DatabaseService, 
    private zone: NgZone
  ) {}

  async ngOnInit() {
    await this.ble.init();
    await this.db.init(); 
  }

  toggleRegister() {
    this.isRegistering = !this.isRegistering;
    this.loginError = '';
    this.email = '';
    this.password = '';
  }

  validateEmail(email: string): boolean {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  registerUser() {
    if (!this.validateEmail(this.email)) {
      this.loginError = 'Por favor, ingresa un correo válido.';
      return;
    }
    if (this.password.length < 4) {
      this.loginError = 'La contraseña debe tener al menos 4 caracteres.';
      return;
    }
    
    const userExists = this.registeredUsers.find(u => u.email === this.email);
    if (userExists) {
      this.loginError = 'Este correo ya está registrado.';
      return;
    }

    this.registeredUsers.push({ email: this.email, password: this.password });
    this.loginError = '¡Registro exitoso! Ahora puedes iniciar sesión.';
    this.isRegistering = false;
    this.password = ''; 
  }

  authenticate() {
    if (!this.validateEmail(this.email)) {
      this.loginError = 'Por favor, ingresa un correo válido.';
      return;
    }
    
    const validUser = this.registeredUsers.find(u => u.email === this.email && u.password === this.password);
    
    if (validUser) {
      this.isLoggedIn = true;
      this.email = '';
      this.password = '';
      this.loginError = '';
      this.changeView(1); 
    } else {
      this.loginError = 'Correo o contraseña incorrectos.';
    }
  }

  logout() {
    this.isLoggedIn = false;
    this.currentView = 0;
    this.email = '';
    this.password = '';
  }

  changeView(viewIndex: number) {
    this.currentView = viewIndex;
    
    if (viewIndex === 2) {
      setTimeout(() => this.createRealtimeCharts(), 200);
    } else if (viewIndex === 3 || viewIndex === 4) {
      this.loadHistorialLists();
    } else if (viewIndex === 5) {
      this.loadStatsHum();
    } else if (viewIndex === 6) {
      this.loadStatsTemp();
    }
  }

  async scan() {
    this.devices = await this.ble.scan();
  }

  async connect(device: any) {
    this.deviceId = device.device.deviceId;
    await this.ble.connect(this.deviceId);
    alert('Conectado a ' + this.deviceId);
    
    await this.ble.startNotifications(this.deviceId, (data: any) => {
      this.zone.run(async () => {
        const temp = data.temp;
        const hum = data.hum;
        await this.db.insert(temp, hum); 
        this.updateRealtimeCharts(temp, hum);
      });
    });
  }

  createRealtimeCharts() {
    if (this.chartTempRt) this.chartTempRt.destroy();
    if (this.chartHumRt) this.chartHumRt.destroy();

    const canvasTemp: any = document.getElementById('rtTempChart');
    const canvasHum: any = document.getElementById('rtHumChart');

    if(canvasTemp) {
      this.chartTempRt = new Chart(canvasTemp, {
        type: 'line',
        data: {
          labels: this.labels,
          datasets: [{ label: 'Temperatura °C', data: this.tempData, borderColor: 'red' }]
        }
      });
    }

    if(canvasHum) {
      this.chartHumRt = new Chart(canvasHum, {
        type: 'line',
        data: {
          labels: this.labels,
          datasets: [{ label: 'Humedad %', data: this.humData, borderColor: 'blue' }]
        }
      });
    }
  }

  updateRealtimeCharts(temp: number, hum: number) {
    const time = this.labels.length;
    this.labels.push(time);
    this.tempData.push(temp);
    this.humData.push(hum);
    
    if (this.chartTempRt) this.chartTempRt.update();
    if (this.chartHumRt) this.chartHumRt.update();
  }

  async loadHistorialLists() {
    const res: any = await this.db.getHistorialCompleto();
    if (res && res.values) {
      this.historial = res.values;
    }
  }

  async loadStatsHum() {
    const res: any = await this.db.getStatsHumedad();
    setTimeout(() => {
      if (this.chartStatsHum) this.chartStatsHum.destroy();
      const canvas: any = document.getElementById('statsHumChart');
      if (res && res.values && canvas) {
        const stats = res.values[0];
        this.chartStatsHum = new Chart(canvas, {
          type: 'bar',
          data: {
            labels: ['Mínimo', 'Media', 'Máximo'],
            datasets: [{
              label: 'Estadísticas de Humedad %',
              data: [stats.min, stats.media, stats.max],
              backgroundColor: ['#05b9f5', '#626d8f', '#0202bd']
            }]
          }
        });
      }
    }, 200);
  }

  async loadStatsTemp() {
    const res: any = await this.db.getStatsTemperatura();
    setTimeout(() => {
      if (this.chartStatsTemp) this.chartStatsTemp.destroy();
      const canvas: any = document.getElementById('statsTempChart');
      if (res && res.values && canvas) {
        const stats = res.values[0];
        this.chartStatsTemp = new Chart(canvas, {
          type: 'bar',
          data: {
            labels: ['Mínimo', 'Media', 'Máximo'],
            datasets: [{
              label: 'Estadísticas de Temperatura °C',
              data: [stats.min, stats.media, stats.max],
              backgroundColor: ['#0b29d4', '#e5ff00', '#bb0f03']
            }]
          }
        });
      }
    }, 200);
  }
}