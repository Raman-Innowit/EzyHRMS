import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdatePersonalLeadDetailComponent } from './update-personal-lead-detail.component';

describe('UpdatePersonalLeadDetailComponent', () => {
  let component: UpdatePersonalLeadDetailComponent;
  let fixture: ComponentFixture<UpdatePersonalLeadDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UpdatePersonalLeadDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UpdatePersonalLeadDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
