import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PolicyEnforcementComponent } from './policy-enforcement.component';

describe('PolicyEnforcementComponent', () => {
  let component: PolicyEnforcementComponent;
  let fixture: ComponentFixture<PolicyEnforcementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PolicyEnforcementComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PolicyEnforcementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
