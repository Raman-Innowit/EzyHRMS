import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImapModalComponent } from './imap-modal.component';

describe('ImapModalComponent', () => {
  let component: ImapModalComponent;
  let fixture: ComponentFixture<ImapModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImapModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ImapModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
