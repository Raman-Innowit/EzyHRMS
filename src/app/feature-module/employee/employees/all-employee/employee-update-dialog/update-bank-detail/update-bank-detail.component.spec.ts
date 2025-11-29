import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateBankDetailComponent } from './update-bank-detail.component';

describe('UpdateBankDetailComponent', () => {
  let component: UpdateBankDetailComponent;
  let fixture: ComponentFixture<UpdateBankDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UpdateBankDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UpdateBankDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
