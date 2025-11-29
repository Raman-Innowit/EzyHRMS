import { Component, Input } from '@angular/core';
import { Activities } from 'src/app/core/helpers/models/common.model';

@Component({
  selector: 'app-activities',
  templateUrl: './activities.component.html',
  styleUrl: './activities.component.scss',
})
export class ActivitiesComponent {
  @Input() Activities: Activities[] = [];

  removeHyphen(input: string): string {
    return input.replace(/-/g, ' ');
  }
}
