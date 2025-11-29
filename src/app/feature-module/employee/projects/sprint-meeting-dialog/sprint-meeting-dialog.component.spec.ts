import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SprintMeetingDialogComponent } from './sprint-meeting-dialog.component';

describe('SprintMeetingDialogComponent', () => {
  let component: SprintMeetingDialogComponent;
  let fixture: ComponentFixture<SprintMeetingDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SprintMeetingDialogComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SprintMeetingDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
