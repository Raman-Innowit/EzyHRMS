import { Component, inject, Input } from '@angular/core';
import { CountsDetail } from 'src/app/core/helpers/models/attendance.model';

@Component({
  selector: 'app-header-card-list',
  templateUrl: './header-card-list.component.html',
  styleUrl: './header-card-list.component.scss'
})
export class HeaderCardListComponent {
  @Input() cardDetail: CountsDetail[] = [];

  ngOnChanges() {
  }
  constructor() {
  }


}
