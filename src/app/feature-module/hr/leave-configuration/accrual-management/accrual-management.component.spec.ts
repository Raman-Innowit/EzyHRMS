import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccrualManagementComponent } from './accrual-management.component';

describe('AccrualManagementComponent', () => {
  let component: AccrualManagementComponent;
  let fixture: ComponentFixture<AccrualManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccrualManagementComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AccrualManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
