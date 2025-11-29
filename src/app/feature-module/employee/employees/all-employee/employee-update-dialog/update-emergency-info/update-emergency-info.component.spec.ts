import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateEmergencyInfoComponent } from './update-emergency-info.component';

describe('UpdateEmergencyInfoComponent', () => {
  let component: UpdateEmergencyInfoComponent;
  let fixture: ComponentFixture<UpdateEmergencyInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UpdateEmergencyInfoComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UpdateEmergencyInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
