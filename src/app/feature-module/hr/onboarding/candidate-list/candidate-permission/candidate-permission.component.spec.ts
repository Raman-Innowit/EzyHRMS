import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CandidatePermissionComponent } from './candidate-permission.component';

describe('CandidatePermissionComponent', () => {
  let component: CandidatePermissionComponent;
  let fixture: ComponentFixture<CandidatePermissionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CandidatePermissionComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CandidatePermissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
