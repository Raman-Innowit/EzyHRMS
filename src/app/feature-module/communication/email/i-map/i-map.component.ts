import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ImapModalComponent } from './imap-modal/imap-modal.component';

@Component({
  selector: 'app-i-map',
  templateUrl: './i-map.component.html',
  styleUrl: './i-map.component.scss'
})
export class IMapComponent   implements OnInit {
  //  emailPopSettings: EmailPopSetting[] = [];
  displayedColumns: string[] = ['action', 'userName', 'host', 'port', 'isDefault','isEnable'];
  emailPopSettings: any[] = [];
  constructor(private dialog: MatDialog, ) {
    
  }

  ngOnInit(): void {
   
    this.getEmailPopSettings();
  }

  getEmailPopSettings() {
    this.emailPopSettings =[{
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
    // this.sub$.sink = this.emailPopSettingService.getEmailPopSettings().subscribe((settings: EmailPopSetting[]) => {
    //   this.emailPopSettings = settings;
    // })
  }

  deleteEmailPopSetting() {
    // const areU= this.translationService.getValue('ARE_YOU_SURE_YOU_WANT_TO_DELETE');
    // this.sub$.sink = this.commonDialogService
    //   .deleteConformationDialog(`${areU} ${setting.host}`)
    //   .subscribe((isTrue: boolean) => {
    //     if (isTrue) {
    //       this.sub$.sink = this.emailPopSettingService.deleteEmailPopSetting(setting.id).subscribe(() => {
    //         this.toastrService.success(this.translationService.getValue('EMAIL_Pop_SETTING_DELETED_SUCCESSFULLY'));
    //         this.getEmailPopSettings();
    //       });
    //     }
    //   });
  }
  manageCountry(data: any): void {
    const dialogRef = this.dialog.open(ImapModalComponent, {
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


