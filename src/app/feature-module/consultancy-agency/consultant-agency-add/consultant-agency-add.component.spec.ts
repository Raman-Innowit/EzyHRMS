import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsultantAgencyAddComponent } from './consultant-agency-add.component';

describe('ConsultantAgencyAddComponent', () => {
  let component: ConsultantAgencyAddComponent;
  let fixture: ComponentFixture<ConsultantAgencyAddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsultantAgencyAddComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ConsultantAgencyAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
