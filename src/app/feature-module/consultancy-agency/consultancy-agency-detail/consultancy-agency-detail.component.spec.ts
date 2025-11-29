import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsultancyAgencyDetailComponent } from './consultancy-agency-detail.component';

describe('ConsultancyAgencyDetailComponent', () => {
  let component: ConsultancyAgencyDetailComponent;
  let fixture: ComponentFixture<ConsultancyAgencyDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConsultancyAgencyDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ConsultancyAgencyDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
