import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommonManageServiceRequestComponent } from './common-manage-service-request.component';

describe('CommonManageServiceRequestComponent', () => {
  let component: CommonManageServiceRequestComponent;
  let fixture: ComponentFixture<CommonManageServiceRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonManageServiceRequestComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CommonManageServiceRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
