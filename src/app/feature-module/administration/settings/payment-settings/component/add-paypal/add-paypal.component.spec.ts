import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddPaypalComponent } from './add-paypal.component';

describe('AddPaypalComponent', () => {
  let component: AddPaypalComponent;
  let fixture: ComponentFixture<AddPaypalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddPaypalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AddPaypalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
