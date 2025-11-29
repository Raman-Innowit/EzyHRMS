import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskWorkingHoursComponent } from './task-working-hours.component';

describe('TaskWorkingHoursComponent', () => {
  let component: TaskWorkingHoursComponent;
  let fixture: ComponentFixture<TaskWorkingHoursComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskWorkingHoursComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TaskWorkingHoursComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
