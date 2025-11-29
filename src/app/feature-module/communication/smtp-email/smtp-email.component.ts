import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { SmptModalEmailComponent } from './smpt-modal-email/smpt-modal-email.component';

@Component({
  selector: 'app-smtp-email',
  templateUrl: './smtp-email.component.html',
  styleUrl: './smtp-email.component.scss'
})
export class SmtpEmailComponent  implements OnInit {
  //  emailSMTPSettings: EmailSMTPSetting[] = [];
  displayedColumns: string[] = ['action', 'userName', 'host', 'port', 'isDefault','isEnable'];
  emailSMTPSettings: any[] = [];
  constructor(private dialog: MatDialog, ) {
    
  }

  ngOnInit(): void {
   
    this.getEmailSMTPSettings();
  }

  getEmailSMTPSettings() {
    this.emailSMTPSettings =[{
      userName: 'Anuj',
      host: 'Lorem Ipsum',
      port: 'Lorem Ipsum',
      isDefault: 'Lorem Ipsum',
      isEnable: 'true',
    },
    {
      userName: 'Anuj',
      host: 'Lorem Ipsum',
      port: 'Lorem Ipsum',
      isDefault: 'Lorem Ipsum',
      isEnable: 'true',
    }];
    // this.sub$.sink = this.emailSmtpSettingService.getEmailSMTPSettings().subscribe((settings: EmailSMTPSetting[]) => {
    //   this.emailSMTPSettings = settings;
    // })
  }

  deleteEmailSMTPSetting() {
    // const areU= this.translationService.getValue('ARE_YOU_SURE_YOU_WANT_TO_DELETE');
    // this.sub$.sink = this.commonDialogService
    //   .deleteConformationDialog(`${areU} ${setting.host}`)
    //   .subscribe((isTrue: boolean) => {
    //     if (isTrue) {
    //       this.sub$.sink = this.emailSmtpSettingService.deleteEmailSMTPSetting(setting.id).subscribe(() => {
    //         this.toastrService.success(this.translationService.getValue('EMAIL_SMTP_SETTING_DELETED_SUCCESSFULLY'));
    //         this.getEmailSMTPSettings();
    //       });
    //     }
    //   });
  }
  manageCountry(data: any): void {
    const dialogRef = this.dialog.open(SmptModalEmailComponent, {
      width: '450px',
      disableClose: true,
      // data: Object.assign({}, Sms)
      data: data,
    });
  dialogRef.afterClosed()
      .subscribe((result: any) => {
        if (result) {
 
        }
      });
  }

}

