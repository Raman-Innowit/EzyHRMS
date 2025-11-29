import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalendarMasterComponent } from './calendar-master.component';

describe('CalendarMasterComponent', () => {
  let component: CalendarMasterComponent;
  let fixture: ComponentFixture<CalendarMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CalendarMasterComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CalendarMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
