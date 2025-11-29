import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HeaderCardListComponent } from './header-card-list.component';

describe('HeaderCardListComponent', () => {
  let component: HeaderCardListComponent;
  let fixture: ComponentFixture<HeaderCardListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HeaderCardListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HeaderCardListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
