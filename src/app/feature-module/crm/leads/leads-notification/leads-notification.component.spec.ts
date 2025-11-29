import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeadsNotificationComponent } from './leads-notification.component';

describe('LeadsNotificationComponent', () => {
  let component: LeadsNotificationComponent;
  let fixture: ComponentFixture<LeadsNotificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LeadsNotificationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LeadsNotificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
