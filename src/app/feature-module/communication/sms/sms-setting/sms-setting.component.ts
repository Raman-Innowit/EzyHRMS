import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { SmsSettingModalComponent } from './sms-setting-modal/sms-setting-modal.component';
 
@Component({
  selector: 'app-sms-setting',
  templateUrl: './sms-setting.component.html',
  styleUrl: './sms-setting.component.scss'
})
export class SmsSettingComponent   implements OnInit {
  //  smsSMTPSettings: smsSMTPSetting[] = [];
  displayedColumns: string[] = ['action', 'userName', 'host', 'port', 'isDefault'];
  smsSMTPSettings: any[] = [];
  constructor(private dialog: MatDialog, ) {
    
  }

  ngOnInit(): void {
   
    this.getsmsSMTPSettings();
  }

  getsmsSMTPSettings() {
    this.smsSMTPSettings =[{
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
    // this.sub$.sink = this.smsSmtpSettingService.getsmsSMTPSettings().subscribe((settings: smsSMTPSetting[]) => {
    //   this.smsSMTPSettings = settings;
    // })
  }

  deletesmsSMTPSetting() {
    // const areU= this.translationService.getValue('ARE_YOU_SURE_YOU_WANT_TO_DELETE');
    // this.sub$.sink = this.commonDialogService
    //   .deleteConformationDialog(`${areU} ${setting.host}`)
    //   .subscribe((isTrue: boolean) => {
    //     if (isTrue) {
    //       this.sub$.sink = this.smsSmtpSettingService.deletesmsSMTPSetting(setting.id).subscribe(() => {
    //         this.toastrService.success(this.translationService.getValue('sms_SMTP_SETTING_DELETED_SUCCESSFULLY'));
    //         this.getsmsSMTPSettings();
    //       });
    //     }
    //   });
  }
  manageCountry(category: any): void {
    const dialogRef = this.dialog.open(SmsSettingModalComponent, {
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



