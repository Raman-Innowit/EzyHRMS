import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditDayChartComponent } from './edit-day-chart.component';

describe('EditDayChartComponent', () => {
  let component: EditDayChartComponent;
  let fixture: ComponentFixture<EditDayChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EditDayChartComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EditDayChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
