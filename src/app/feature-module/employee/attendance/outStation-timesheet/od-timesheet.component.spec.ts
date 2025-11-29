import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OdTimesheetComponent } from './od-timesheet.component';

describe('OdTimesheetComponent', () => {
  let component: OdTimesheetComponent;
  let fixture: ComponentFixture<OdTimesheetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OdTimesheetComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OdTimesheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
