import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WhatsappSettingComponent } from './whatsapp-setting.component';

describe('WhatsappSettingComponent', () => {
  let component: WhatsappSettingComponent;
  let fixture: ComponentFixture<WhatsappSettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WhatsappSettingComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WhatsappSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
