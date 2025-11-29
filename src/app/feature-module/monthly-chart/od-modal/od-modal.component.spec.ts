import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OdModalComponent } from './od-modal.component';

describe('OdModalComponent', () => {
  let component: OdModalComponent;
  let fixture: ComponentFixture<OdModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OdModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OdModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
