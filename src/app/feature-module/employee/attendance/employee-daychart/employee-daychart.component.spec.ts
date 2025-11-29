import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeDaychartComponent } from './employee-daychart.component';

describe('EmployeeDaychartComponent', () => {
  let component: EmployeeDaychartComponent;
  let fixture: ComponentFixture<EmployeeDaychartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeDaychartComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EmployeeDaychartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
