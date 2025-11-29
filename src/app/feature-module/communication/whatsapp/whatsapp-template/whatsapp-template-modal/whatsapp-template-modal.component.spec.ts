import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WhatsappTemplateModalComponent } from './whatsapp-template-modal.component';

describe('WhatsappTemplateModalComponent', () => {
  let component: WhatsappTemplateModalComponent;
  let fixture: ComponentFixture<WhatsappTemplateModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WhatsappTemplateModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WhatsappTemplateModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
