import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WhatsappSettingModalComponent } from './whatsapp-setting-modal.component';

describe('WhatsappSettingModalComponent', () => {
  let component: WhatsappSettingModalComponent;
  let fixture: ComponentFixture<WhatsappSettingModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WhatsappSettingModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WhatsappSettingModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
