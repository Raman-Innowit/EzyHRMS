import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsultancyAgencyListComponent } from './consultancy-agency-list.component';

describe('ConsultancyAgencyListComponent', () => {
  let component: ConsultancyAgencyListComponent;
  let fixture: ComponentFixture<ConsultancyAgencyListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConsultancyAgencyListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ConsultancyAgencyListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
