import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommonContactListComponent } from './common-contact-list.component';

describe('CommonContactListComponent', () => {
  let component: CommonContactListComponent;
  let fixture: ComponentFixture<CommonContactListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonContactListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CommonContactListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
