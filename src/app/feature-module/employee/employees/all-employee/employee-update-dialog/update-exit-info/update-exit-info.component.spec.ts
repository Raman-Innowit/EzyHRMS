import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateExitInfoComponent } from './update-exit-info.component';

describe('UpdateExitInfoComponent', () => {
  let component: UpdateExitInfoComponent;
  let fixture: ComponentFixture<UpdateExitInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UpdateExitInfoComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UpdateExitInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
