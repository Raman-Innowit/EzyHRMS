import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommonServiceRequestDetailComponent } from './common-service-request-detail.component';

describe('CommonServiceRequestDetailComponent', () => {
  let component: CommonServiceRequestDetailComponent;
  let fixture: ComponentFixture<CommonServiceRequestDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonServiceRequestDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CommonServiceRequestDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
