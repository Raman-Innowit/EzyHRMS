import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkUploadCompanyComponent } from './bulk-upload-company.component';

describe('BulkUploadCompanyComponent', () => {
  let component: BulkUploadCompanyComponent;
  let fixture: ComponentFixture<BulkUploadCompanyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BulkUploadCompanyComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BulkUploadCompanyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
