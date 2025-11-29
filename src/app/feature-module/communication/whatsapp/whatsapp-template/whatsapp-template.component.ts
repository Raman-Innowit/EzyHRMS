import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { WhatsappTemplateModalComponent } from './whatsapp-template-modal/whatsapp-template-modal.component';
 

@Component({
  selector: 'app-whatsapp-template',
  templateUrl: './whatsapp-template.component.html',
  styleUrl: './whatsapp-template.component.scss'
})
export class WhatsappTemplateComponent implements OnInit {
  //  WhatsAppTemplateSettings: WhatsAppTemplateSetting[] = [];
  displayedColumns: string[] = ['action', 'name', 'subject'];
  WhatsAppTemplateSettings: any[] = [];
  constructor(private dialog: MatDialog, ) {
    
  }

  ngOnInit(): void {
   
    this.getWhatsAppTemplateSettings();
  }

  getWhatsAppTemplateSettings() {
    this.WhatsAppTemplateSettings =[{
      name: 'Anuj',
      subject: 'Lorem Ipsum',
       
    },
    {
      name: 'Anuj',
      subject: 'Lorem Ipsum',
       
    }];
    // this.sub$.sink = this.WhatsAppTemplateSettingservice.getWhatsAppTemplateSettings().subscribe((settings: WhatsAppTemplateSetting[]) => {
    //   this.WhatsAppTemplateSettings = settings;
    // })
  }

  deleteWhatsAppTemplateSetting() {
    // const areU= this.translationService.getValue('ARE_YOU_SURE_YOU_WANT_TO_DELETE');
    // this.sub$.sink = this.commonDialogService
    //   .deleteConformationDialog(`${areU} ${setting.host}`)
    //   .subscribe((isTrue: boolean) => {
    //     if (isTrue) {
    //       this.sub$.sink = this.WhatsAppTemplateSettingservice.deleteWhatsAppTemplateSetting(setting.id).subscribe(() => {
    //         this.toastrService.success(this.translationService.getValue('WhatsApp_SMTP_SETTING_DELETED_SUCCESSFULLY'));
    //         this.getWhatsAppTemplateSettings();
    //       });
    //     }
    //   });
  }
  manageTemplate(category: any): void {
    const dialogRef = this.dialog.open(WhatsappTemplateModalComponent, {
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



 
 