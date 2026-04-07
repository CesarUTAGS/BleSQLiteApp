import { Injectable } from '@angular/core';
import { BleClient } from '@capacitor-community/bluetooth-le';

@Injectable({
  providedIn: 'root',
})
export class BleService {
  SERVICE_UUID = '12345678-1234-1234-1234-1234567890ab';
  CHARACTERISTIC_UUID = 'abcd1234-5678-1234-5678-abcdef123456';

  async init() {
    await BleClient.initialize();
  }

  async scan() {
    const devices: any[] = [];
    await BleClient.requestLEScan({}, (result) => {
      if (result.localName || result.device.name) {
        devices.push(result);
        console.log(result);
      }
    });
    setTimeout(async () => {
      await BleClient.stopLEScan();
    }, 5000);
    return devices;
  }

  async connect(deviceId: string) {
    await BleClient.connect(deviceId);
  }

  async startNotifications(deviceId: string, callback: any) {
    await BleClient.startNotifications(
      deviceId,
      this.SERVICE_UUID,
      this.CHARACTERISTIC_UUID,
      (value) => {
        const text = new TextDecoder().decode(value);
        try {
          const data = JSON.parse(text);
          callback(data);
        } catch (e) {
          console.log("Error parseando", text);
        }
      }
    );
  }
}
