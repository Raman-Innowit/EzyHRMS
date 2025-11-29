import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BreakListComponent } from './break-list.component';

describe('BreakListComponent', () => {
  let component: BreakListComponent;
  let fixture: ComponentFixture<BreakListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BreakListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BreakListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
