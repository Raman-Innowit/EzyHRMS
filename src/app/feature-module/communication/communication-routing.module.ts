import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommunicationComponent } from './communication.component';
import { EmailTemplateComponent } from './email-template/email-template.component';
import { SendEmailComponent } from './send-email/send-email.component';
import { SmtpEmailComponent } from './smtp-email/smtp-email.component';
import { SmsSendComponent } from './sms/sms-send/sms-send.component';
import { SmsSettingComponent } from './sms/sms-setting/sms-setting.component';
import { SmsTemplateComponent } from './sms/sms-template/sms-template.component';
import { WhatsappSendComponent } from './whatsapp/whatsapp-send/whatsapp-send.component';
import { WhatsappSettingComponent } from './whatsapp/whatsapp-setting/whatsapp-setting.component';
import { WhatsappTemplateComponent } from './whatsapp/whatsapp-template/whatsapp-template.component';
import { ReminderComponent } from './reminder/reminder.component';
import { IMapComponent } from './email/i-map/i-map.component';
 
const routes: Routes = [
  { 
    path: '', 
    component: CommunicationComponent,
    children: [
      { path: "smtp-email", component: SmtpEmailComponent },
      { path: "email-template", component: EmailTemplateComponent },
      { path: "send-mail", component: SendEmailComponent },

      { path: "SMS-template", component: SmsTemplateComponent },
      { path: "SMS-setting", component: SmsSettingComponent },
      { path: "SMS-send", component: SmsSendComponent },

      { path: "whatsapp-setting", component: WhatsappSettingComponent },
      { path: "whatsapp-template", component: WhatsappTemplateComponent },
      { path: "whatsapp-send", component: WhatsappSendComponent },
      { path: "reminder-list", component: ReminderComponent },
      { path: "IMapPop-email", component: IMapComponent },
     
      
    ] }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CommunicationRoutingModule { }
