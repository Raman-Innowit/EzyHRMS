import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditTimesheetModalComponent } from './add-edit-timesheet-modal.component';

describe('AddEditTimesheetModalComponent', () => {
  let component: AddEditTimesheetModalComponent;
  let fixture: ComponentFixture<AddEditTimesheetModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddEditTimesheetModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AddEditTimesheetModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
