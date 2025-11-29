import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TemplateModalComponent } from './template-modal/template-modal.component';

@Component({
  selector: 'app-email-template',
  templateUrl: './email-template.component.html',
  styleUrl: './email-template.component.scss'
})
export class EmailTemplateComponent implements OnInit {
  //  emailTemplateSettings: emailTemplateSetting[] = [];
  displayedColumns: string[] = ['action', 'name', 'subject'];
  emailTemplateSettings: any[] = [];
  constructor(private dialog: MatDialog, ) {
    
  }

  ngOnInit(): void {
   
    this.getEmailTemplateSettings();
  }

  getEmailTemplateSettings() {
    this.emailTemplateSettings =[{
      name: 'Anuj',
      subject: 'Lorem Ipsum',
       
    },
    {
      name: 'Anuj',
      subject: 'Lorem Ipsum',
       
    }];
    // this.sub$.sink = this.emailTemplateSettingservice.getemailTemplateSettings().subscribe((settings: emailTemplateSetting[]) => {
    //   this.emailTemplateSettings = settings;
    // })
  }

  deleteemailTemplateSetting() {
    // const areU= this.translationService.getValue('ARE_YOU_SURE_YOU_WANT_TO_DELETE');
    // this.sub$.sink = this.commonDialogService
    //   .deleteConformationDialog(`${areU} ${setting.host}`)
    //   .subscribe((isTrue: boolean) => {
    //     if (isTrue) {
    //       this.sub$.sink = this.emailTemplateSettingservice.deleteemailTemplateSetting(setting.id).subscribe(() => {
    //         this.toastrService.success(this.translationService.getValue('EMAIL_SMTP_SETTING_DELETED_SUCCESSFULLY'));
    //         this.getemailTemplateSettings();
    //       });
    //     }
    //   });
  }
  manageTemplate(category: any): void {
    const dialogRef = this.dialog.open(TemplateModalComponent, {
      width: '850px',
      height: '80vh',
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


