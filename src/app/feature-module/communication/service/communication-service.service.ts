import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class CommunicationServiceService {

  constructor(private httpClient: HttpClient,
    ) { }

  getEmailSMTPSettings() {
    // const url = 'EmailSMTPSetting';
    // return this.httpClient.get<EmailSMTPSetting[]>(url)
    //   .pipe(catchError(this.commonHttpErrorService.handleError));
  }

  getEmailSMTPSetting(id: string)  {
    // const url = `EmailSMTPSetting/${id}`;
    // return this.httpClient.get<EmailSMTPSetting>(url)
    //   .pipe(catchError(this.commonHttpErrorService.handleError));
  }

  addEmailSMTPSetting(setting: string) {
    // const url = `EmailSMTPSetting`;
    // return this.httpClient.post<EmailSMTPSetting>(url, setting)
    //   .pipe(catchError(this.commonHttpErrorService.handleError));
  }

  updateEmailSMTPSetting(setting: string)  {
    // const url = `EmailSMTPSetting/${setting.id}`;
    // return this.httpClient.put<EmailSMTPSetting>(url, setting)
    //   .pipe(catchError(this.commonHttpErrorService.handleError));
  }

  deleteEmailSMTPSetting(id: string)  {
    // const url = `EmailSMTPSetting/${id}`;
    // return this.httpClient.delete<EmailSMTPSetting>(url)
    //   .pipe(catchError(this.commonHttpErrorService.handleError));
  }
}
