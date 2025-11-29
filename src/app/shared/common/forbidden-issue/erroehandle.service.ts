import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class ErroehandleService {

  constructor(private router: Router) {}

  handleError(error: HttpErrorResponse): void {
    if (error.status === 403) {
      this.router.navigate(['/forbidden']); // Redirect to ForbiddenComponent
    } else {
      console.error('API Error:', error.message);
    }
  }
}
