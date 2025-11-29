import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommonContactDetailModalComponent } from './common-contact-detail-modal.component';

describe('CommonContactDetailModalComponent', () => {
  let component: CommonContactDetailModalComponent;
  let fixture: ComponentFixture<CommonContactDetailModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonContactDetailModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CommonContactDetailModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
