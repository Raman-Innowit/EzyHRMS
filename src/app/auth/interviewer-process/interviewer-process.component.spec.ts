import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewerProcessComponent } from './interviewer-process.component';

describe('InterviewerProcessComponent', () => {
  let component: InterviewerProcessComponent;
  let fixture: ComponentFixture<InterviewerProcessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InterviewerProcessComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(InterviewerProcessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
