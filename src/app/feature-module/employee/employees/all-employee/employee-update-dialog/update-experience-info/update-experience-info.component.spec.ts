import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateExperienceInfoComponent } from './update-experience-info.component';

describe('UpdateExperienceInfoComponent', () => {
  let component: UpdateExperienceInfoComponent;
  let fixture: ComponentFixture<UpdateExperienceInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UpdateExperienceInfoComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UpdateExperienceInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
