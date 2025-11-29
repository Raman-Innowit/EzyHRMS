import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OutofdutyComponent } from './outofduty.component';

describe('OutofdutyComponent', () => {
  let component: OutofdutyComponent;
  let fixture: ComponentFixture<OutofdutyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OutofdutyComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OutofdutyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
