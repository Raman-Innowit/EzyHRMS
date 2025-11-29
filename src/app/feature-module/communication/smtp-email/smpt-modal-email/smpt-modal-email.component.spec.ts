import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SmptModalEmailComponent } from './smpt-modal-email.component';

describe('SmptModalEmailComponent', () => {
  let component: SmptModalEmailComponent;
  let fixture: ComponentFixture<SmptModalEmailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SmptModalEmailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SmptModalEmailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
