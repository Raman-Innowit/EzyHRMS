import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ForbiddenIssueComponent } from './forbidden-issue.component';

describe('ForbiddenIssueComponent', () => {
  let component: ForbiddenIssueComponent;
  let fixture: ComponentFixture<ForbiddenIssueComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForbiddenIssueComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ForbiddenIssueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
