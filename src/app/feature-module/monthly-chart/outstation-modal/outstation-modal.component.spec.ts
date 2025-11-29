import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OutstationModalComponent } from './outstation-modal.component';

describe('OutstationModalComponent', () => {
  let component: OutstationModalComponent;
  let fixture: ComponentFixture<OutstationModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OutstationModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OutstationModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
