import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LoaderService {
  public _loading = new BehaviorSubject<boolean>(false);
  public readonly loading$ = this._loading.asObservable();
  constructor() { }
  showLoader() {
    this._loading.next(true);
  }
  hideLoader() {
    setTimeout(() => {
      this._loading.next(false);
    }, 1200);
  }
}
