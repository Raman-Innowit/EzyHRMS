import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CandidateProfileRoutingModule } from './candidate-profile-routing.module';
import { CandidateProfileComponent } from './candidate-profile.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { CandidateDialogComponent } from './candidate-dialog/candidate-dialog.component';

@NgModule({
  declarations: [CandidateProfileComponent, CandidateDialogComponent],
  imports: [CommonModule, CandidateProfileRoutingModule, SharedModule],
})
export class CandidateProfileModule {}
