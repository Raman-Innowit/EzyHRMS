import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { WhatsappSettingModalComponent } from './whatsapp-setting-modal/whatsapp-setting-modal.component';
 
@Component({
  selector: 'app-whatsapp-setting',
  templateUrl: './whatsapp-setting.component.html',
  styleUrl: './whatsapp-setting.component.scss'
})
export class WhatsappSettingComponent   implements OnInit {
  //  WhatsAppSMTPSettings: WhatsAppSMTPSetting[] = [];
  displayedColumns: string[] = ['action', 'userName', 'host', 'port', 'isDefault'];
  WhatsAppSMTPSettings: any[] = [];
  constructor(private dialog: MatDialog, ) {
    
  }

  ngOnInit(): void {
   
    this.getWhatsAppSMTPSettings();
  }

  getWhatsAppSMTPSettings() {
    this.WhatsAppSMTPSettings =[{
      userName: 'Anuj',
      host: 'Lorem Ipsum',
      port: 'Lorem Ipsum',
      isDefault: 'Lorem Ipsum',
    },
    {
      userName: 'Anuj',
      host: 'Lorem Ipsum',
      port: 'Lorem Ipsum',
      isDefault: 'Lorem Ipsum',
    }];
    // this.sub$.sink = this.WhatsAppSmtpSettingService.getWhatsAppSMTPSettings().subscribe((settings: WhatsAppSMTPSetting[]) => {
    //   this.WhatsAppSMTPSettings = settings;
    // })
  }

  deleteWhatsAppSMTPSetting() {
    // const areU= this.translationService.getValue('ARE_YOU_SURE_YOU_WANT_TO_DELETE');
    // this.sub$.sink = this.commonDialogService
    //   .deleteConformationDialog(`${areU} ${setting.host}`)
    //   .subscribe((isTrue: boolean) => {
    //     if (isTrue) {
    //       this.sub$.sink = this.WhatsAppSmtpSettingService.deleteWhatsAppSMTPSetting(setting.id).subscribe(() => {
    //         this.toastrService.success(this.translationService.getValue('WhatsApp_SMTP_SETTING_DELETED_SUCCESSFULLY'));
    //         this.getWhatsAppSMTPSettings();
    //       });
    //     }
    //   });
  }
  manageCountry(category: any): void {
    const dialogRef = this.dialog.open(WhatsappSettingModalComponent, {
      width: '350px',
      disableClose: true,
      data: Object.assign({}, category)
    });
  dialogRef.afterClosed()
      .subscribe((result: any) => {
        if (result) {
 
        }
      });
  }

}




