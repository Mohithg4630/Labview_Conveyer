import { inject, Injectable } from '@angular/core';
import { AlertController, ActionSheetController } from '@ionic/angular/standalone';

@Injectable({
  providedIn: 'root'
})
export class AlertService {
  private alertCtrl = inject(AlertController);
  private actionSheetCtrl = inject(ActionSheetController);

  async showConfirm(message: string, header: string = 'Confirm', okText: string = 'Yes', cancelText: string = 'No'): Promise<boolean> {
    return new Promise(async (resolve) => {
      const alert = await this.alertCtrl.create({
        header,
        message,
        mode: 'ios',
        cssClass: 'PremiumConfirm',
        buttons: [
          {
            text: cancelText,
            role: 'cancel',
            cssClass: 'alert-button-role-cancel',
            handler: () => resolve(false)
          },
          {
            text: okText,
            handler: () => resolve(true)
          }
        ]
      });
      await alert.present();
    });
  }

  async alert(message: string, header: string = 'Alert', buttonText: string = 'OK'): Promise<void> {
    return this.showAlert(message, header, buttonText);
  }

  async confirm(message: string, header: string = 'Confirm', okText: string = 'Yes', cancelText: string = 'No'): Promise<boolean> {
    return this.showConfirm(message, header, okText, cancelText);
  }

  async showAlert(message: string, header: string = 'Alert', buttonText: string = 'OK'): Promise<void> {
    const alert = await this.alertCtrl.create({
      header,
      message,
      mode: 'ios',
      cssClass: 'PremiumAlert',
      buttons: [buttonText]
    });
    await alert.present();
    return alert.onDidDismiss().then(() => {});
  }

  async showError(message: string, header: string = 'Error'): Promise<void> {
    return this.showAlert(message, header);
  }

  async showSuccess(message: string, header: string = 'Success'): Promise<void> {
    return this.showAlert(message, header);
  }

  async showInfo(message: string, header: string = 'Information'): Promise<void> {
    return this.showAlert(message, header);
  }

  async showThumbsUp(message: string, handler: any, img: string = 'assets/imgs/ThumbsUp1.png'): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Success', // Placeholder
      message: 'Job Completed', // Placeholder
      mode: 'ios',
      cssClass: 'PremiumAlert ThumbsUpAlert',
      buttons: [{
        text: 'EXCELLENT',
        handler: handler
      }]
    });
    await alert.present();

    // Use a small timeout to ensure DOM is ready and bypass Ionic's string sanitization
    setTimeout(() => {
      const alertElements = document.querySelectorAll('ion-alert.ThumbsUpAlert');
      const activeAlert = alertElements[alertElements.length - 1] as any; // Target the latest one
      
      if (activeAlert) {
        // Handle both Shadow DOM and standard DOM
        const root = activeAlert.shadowRoot || activeAlert;
        
        const headerEl = root.querySelector('.alert-title');
        if (headerEl) {
          headerEl.innerHTML = `<div style="text-align: center; padding-top: 10px;"><img src="${img}" style="width: 80px; height: 80px; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.1));"></div>`;
        }
        
        const messageEl = root.querySelector('.alert-message');
        if (messageEl) {
          messageEl.innerHTML = `<div style="text-align: center; font-weight: 600; font-size: 1.1em; color: #333;">${message}</div>`;
        }
      }
    }, 50);
  }

  async actionSheet(header: string, buttons: any[]): Promise<void> {
    const actionSheet = await this.actionSheetCtrl.create({
      header,
      buttons,
      mode: 'ios',
      cssClass: 'PremiumActionSheet'
    });
    await actionSheet.present();
    return actionSheet.onDidDismiss().then(() => {});
  }

  async showSecurityAlert(message: string, header: string = 'Security Alert', buttonText: string = 'Exit App'): Promise<void> {
    const alert = await this.alertCtrl.create({
      header,
      message,
      mode: 'ios', // Enforces the clean, centered iOS alert style on both platforms
      backdropDismiss: false, // Prevents closing by tapping outside
      cssClass: 'PremiumAlert SecurityAlertPopup', // Keep your framework naming convention
      buttons: [
        {
          text: buttonText,
          role: 'cancel' // Single centered action button behavior
        }
      ]
    });
    await alert.present();
    return alert.onDidDismiss().then(() => {});
  }
}
