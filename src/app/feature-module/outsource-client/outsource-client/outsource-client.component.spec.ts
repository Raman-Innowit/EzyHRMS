import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OutsourceClientComponent } from './outsource-client.component';

describe('OutsourceClientComponent', () => {
  let component: OutsourceClientComponent;
  let fixture: ComponentFixture<OutsourceClientComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OutsourceClientComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OutsourceClientComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
