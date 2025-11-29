import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-forbidden-issue',
   templateUrl: './forbidden-issue.component.html',
  styleUrl: './forbidden-issue.component.scss'
})
export class ForbiddenIssueComponent {
  @Input() showMessage: boolean = false;
  @Input() message: string = 'You do not have permission to view this data.';
}
