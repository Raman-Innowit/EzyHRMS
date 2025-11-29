import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ReminderModalComponent } from './reminder-modal/reminder-modal.component';

@Component({
  selector: 'app-reminder',
  templateUrl: './reminder.component.html',
  styleUrl: './reminder.component.scss'
})
export class ReminderComponent implements OnInit {
  //  ReminderTemplateSettings: ReminderTemplateSetting[] = [];
  displayedColumns: string[] = ['action', 'name', 'subject'];
  ReminderTemplateSettings: any[] = [];
  constructor(private dialog: MatDialog, ) {
    
  }

  ngOnInit(): void {
   
    this.getReminderTemplateSettings();
  }

  getReminderTemplateSettings() {
    this.ReminderTemplateSettings =[{
      name: 'Anuj',
      subject: 'Lorem Ipsum',
       
    },
    {
      name: 'Anuj',
      subject: 'Lorem Ipsum',
       
    }];
    // this.sub$.sink = this.ReminderTemplateSettingservice.getReminderTemplateSettings().subscribe((settings: ReminderTemplateSetting[]) => {
    //   this.ReminderTemplateSettings = settings;
    // })
  }

  deleteReminderTemplateSetting() {
    // const areU= this.translationService.getValue('ARE_YOU_SURE_YOU_WANT_TO_DELETE');
    // this.sub$.sink = this.commonDialogService
    //   .deleteConformationDialog(`${areU} ${setting.host}`)
    //   .subscribe((isTrue: boolean) => {
    //     if (isTrue) {
    //       this.sub$.sink = this.ReminderTemplateSettingservice.deleteReminderTemplateSetting(setting.id).subscribe(() => {
    //         this.toastrService.success(this.translationService.getValue('Reminder_SMTP_SETTING_DELETED_SUCCESSFULLY'));
    //         this.getReminderTemplateSettings();
    //       });
    //     }
    //   });
  }
  manageTemplate(category: any): void {
    const dialogRef = this.dialog.open(ReminderModalComponent, {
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



