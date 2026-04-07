import { Component, OnInit, NgZone } from '@angular/core';
import { BleService } from '../services/ble.service';
import { DatabaseService } from '../services/database.service'; 
import { Chart } from 'chart.js/auto';
import { CommonModule } from '@angular/common';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonList, IonItem, IonLabel } from '@ionic/angular/standalone';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [IonLabel, CommonModule, IonItem, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonList],
})
export class HomePage implements OnInit {
  devices: any[] = [];
  chart: any;
  tempData: number[] = [];
  humData: number[] = [];
  labels: number[] = [];
  deviceId: string = '';

  constructor(
    private ble: BleService, 
    private db: DatabaseService, 
    private zone: NgZone
  ) {}

  async ngOnInit() {
    await this.ble.init();
    await this.db.init(); 
    this.createChart();
  }

  async scan() {
    this.devices = await this.ble.scan();
  }

  async connect(device: any) {
    this.deviceId = device.device.deviceId;
    await this.ble.connect(this.deviceId);
    await this.ble.startNotifications(this.deviceId, (data: any) => {
      this.zone.run(async () => {
        const temp = data.temp;
        const hum = data.hum;
        console.log(temp, hum);
        
        await this.db.insert(temp, hum); 
        this.updateChart(temp, hum);
      });
    });
  }

  async loadTempReport() {
    const res: any = await this.db.getTemperaturas();
    this.labels = [];
    this.tempData = [];
    if (res && res.values) {
      res.values.forEach((row: any, index: number) => {
        this.labels.push(index);
        this.tempData.push(row.temperatura);
      });
      this.chart.data.labels = this.labels;
      this.chart.data.datasets[0].data = this.tempData;
      this.chart.update();
    }
  }

  async loadHumReport() {
    const res: any = await this.db.getHumedades();
    this.labels = [];
    this.humData = [];
    if (res && res.values) {
      res.values.forEach((row: any, index: number) => {
        this.labels.push(index);
        this.humData.push(row.humedad);
      });
      this.chart.data.labels = this.labels;
      this.chart.data.datasets[1].data = this.humData;
      this.chart.update();
    }
  }

  createChart() {
    const canvas: any = document.getElementById('myChart');
    this.chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: this.labels,
        datasets: [
          {
            label: 'Temperatura',
            data: this.tempData
          },
          {
            label: 'Humedad',
            data: this.humData
          }
        ]
      }
    });
  }

  updateChart(temp: number, hum: number) {
    const time = this.labels.length;
    this.labels.push(time);
    this.tempData.push(temp);
    this.humData.push(hum);
    if (this.chart) {
      this.chart.update();
    }
  }
}