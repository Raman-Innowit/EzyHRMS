import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditOdTimesheetComponent } from './add-edit-od-timesheet.component';

describe('AddEditOdTimesheetComponent', () => {
  let component: AddEditOdTimesheetComponent;
  let fixture: ComponentFixture<AddEditOdTimesheetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddEditOdTimesheetComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AddEditOdTimesheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
