import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { SmsModalComponent } from './sms-modal/sms-modal.component';


@Component({
  selector: 'app-sms-template',
  templateUrl: './sms-template.component.html',
  styleUrl: './sms-template.component.scss'
})
export class SmsTemplateComponent implements OnInit {
  //  smsTemplateSettings: smsTemplateSetting[] = [];
  displayedColumns: string[] = ['action', 'name', 'subject'];
  smsTemplateSettings: any[] = [];
  constructor(private dialog: MatDialog, ) {
    
  }

  ngOnInit(): void {
   
    this.getsmsTemplateSettings();
  }

  getsmsTemplateSettings() {
    this.smsTemplateSettings =[{
      name: 'Anuj',
      subject: 'Lorem Ipsum',
       
    },
    {
      name: 'Anuj',
      subject: 'Lorem Ipsum',
       
    }];
    // this.sub$.sink = this.smsTemplateSettingservice.getsmsTemplateSettings().subscribe((settings: smsTemplateSetting[]) => {
    //   this.smsTemplateSettings = settings;
    // })
  }

  deletesmsTemplateSetting() {
    // const areU= this.translationService.getValue('ARE_YOU_SURE_YOU_WANT_TO_DELETE');
    // this.sub$.sink = this.commonDialogService
    //   .deleteConformationDialog(`${areU} ${setting.host}`)
    //   .subscribe((isTrue: boolean) => {
    //     if (isTrue) {
    //       this.sub$.sink = this.smsTemplateSettingservice.deletesmsTemplateSetting(setting.id).subscribe(() => {
    //         this.toastrService.success(this.translationService.getValue('sms_SMTP_SETTING_DELETED_SUCCESSFULLY'));
    //         this.getsmsTemplateSettings();
    //       });
    //     }
    //   });
  }
  manageTemplate(category: any): void {
    const dialogRef = this.dialog.open(SmsModalComponent, {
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



 