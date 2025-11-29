import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SmtpEmailComponent } from './smtp-email.component';

describe('SmtpEmailComponent', () => {
  let component: SmtpEmailComponent;
  let fixture: ComponentFixture<SmtpEmailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SmtpEmailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SmtpEmailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
