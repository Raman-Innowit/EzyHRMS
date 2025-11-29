import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SprintMeetingComponent } from './sprint-meeting.component';

describe('SprintMeetingComponent', () => {
  let component: SprintMeetingComponent;
  let fixture: ComponentFixture<SprintMeetingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SprintMeetingComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SprintMeetingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
