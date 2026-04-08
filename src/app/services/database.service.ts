import { Injectable } from '@angular/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { IonMenu, IonMenuButton, IonButtons, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonButton } from '@ionic/angular/standalone';

@Injectable({
  providedIn: 'root',
})
export class DatabaseService {
  sqlite: SQLiteConnection;
  db!: SQLiteDBConnection;
  IsInizialized = false;

  constructor() {
    this.sqlite = new SQLiteConnection(CapacitorSQLite);
  }

  async init() {
    if (this.IsInizialized) return;
    
    this.db = await this.sqlite.createConnection('bleDB', false, 'no-encryption', 1, false);
    await this.db.open();
    await this.db.execute(`CREATE TABLE IF NOT EXISTS mediciones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      temperatura REAL,
      humedad REAL,
      fecha TEXT
    );`);
    this.IsInizialized = true;
  }

  async insert(tem: number, hum: number) {
    if (!this.IsInizialized) {
      await this.init();
    }
   
    const fecha = new Date().toLocaleString('es-MX'); 
    
    await this.db.run(
      `INSERT INTO mediciones (temperatura, humedad, fecha) VALUES (?, ?, ?)`, 
      [tem, hum, fecha]
    );
  }

  async getTemperaturas() {
    return await this.db.query(`SELECT fecha, temperatura FROM mediciones ORDER BY id ASC`);
  }

  async getHumedades() {
    return await this.db.query(`SELECT fecha, humedad FROM mediciones ORDER BY id ASC`);
  }

  async getHistorialCompleto() {
    return await this.db.query(`SELECT * FROM mediciones ORDER BY id DESC`);
  }

  async getStatsTemperatura() {
    return await this.db.query(`SELECT MIN(temperatura) as min, MAX(temperatura) as max, AVG(temperatura) as media FROM mediciones`);
  }

  async getStatsHumedad() {
    return await this.db.query(`SELECT MIN(humedad) as min, MAX(humedad) as max, AVG(humedad) as media FROM mediciones`);
  }
}
