import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OutsourceClientDetailComponent } from './outsource-client-detail.component';

describe('OutsourceClientDetailComponent', () => {
  let component: OutsourceClientDetailComponent;
  let fixture: ComponentFixture<OutsourceClientDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OutsourceClientDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OutsourceClientDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
