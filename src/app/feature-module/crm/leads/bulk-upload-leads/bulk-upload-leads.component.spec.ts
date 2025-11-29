import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkUploadLeadsComponent } from './bulk-upload-leads.component';

describe('BulkUploadLeadsComponent', () => {
  let component: BulkUploadLeadsComponent;
  let fixture: ComponentFixture<BulkUploadLeadsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BulkUploadLeadsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BulkUploadLeadsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
