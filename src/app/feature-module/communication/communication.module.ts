import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CommunicationRoutingModule } from './communication-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { SharedModule } from 'src/app/shared/shared.module';
import { CommunicationComponent } from './communication.component';
import { EmailTemplateComponent } from './email-template/email-template.component';
import { SendEmailComponent } from './send-email/send-email.component';
import { SmtpEmailComponent } from './smtp-email/smtp-email.component';
import { SmptModalEmailComponent } from './smtp-email/smpt-modal-email/smpt-modal-email.component';
import { TemplateModalComponent } from './email-template/template-modal/template-modal.component';
import { SmsTemplateComponent } from './sms/sms-template/sms-template.component';
import { WhatsappTemplateComponent } from './whatsapp/whatsapp-template/whatsapp-template.component';
import { WhatsappSettingComponent } from './whatsapp/whatsapp-setting/whatsapp-setting.component';
import { SmsSendComponent } from './sms/sms-send/sms-send.component';
import { SmsSettingComponent } from './sms/sms-setting/sms-setting.component';
import { WhatsappSendComponent } from './whatsapp/whatsapp-send/whatsapp-send.component';
import { SmsModalComponent } from './sms/sms-template/sms-modal/sms-modal.component';
import { SmsSettingModalComponent } from './sms/sms-setting/sms-setting-modal/sms-setting-modal.component';
import { WhatsappSettingModalComponent } from './whatsapp/whatsapp-setting/whatsapp-setting-modal/whatsapp-setting-modal.component';
import { WhatsappTemplateModalComponent } from './whatsapp/whatsapp-template/whatsapp-template-modal/whatsapp-template-modal.component';
import { ReminderComponent } from './reminder/reminder.component';
import { ReminderModalComponent } from './reminder/reminder-modal/reminder-modal.component';
import { MatTableModule } from '@angular/material/table';
import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import { IMapComponent } from './email/i-map/i-map.component';
import { ImapModalComponent } from './email/i-map/imap-modal/imap-modal.component';
@NgModule({
  declarations: [CommunicationComponent,
    SmtpEmailComponent,
    EmailTemplateComponent,
    SendEmailComponent,
    SmptModalEmailComponent,
    TemplateModalComponent,
    SmsSendComponent,
    SmsSettingComponent,
    SmsTemplateComponent,
    WhatsappTemplateComponent,
    WhatsappSettingComponent,
    WhatsappSendComponent,
    SmsModalComponent,
    SmsSettingModalComponent,
    WhatsappSettingModalComponent,
    WhatsappTemplateModalComponent,
    ReminderComponent,
    ReminderModalComponent,
    IMapComponent,
    ImapModalComponent
    
    
  ],
  imports: [
    CommonModule,
    CommunicationRoutingModule,
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    MatTableModule,
    MatSlideToggleModule,

 
    
  ]
})
export class CommunicationModule { }
