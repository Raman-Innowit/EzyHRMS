import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OutsourceClientAddComponent } from './outsource-client-add.component';

describe('OutsourceClientAddComponent', () => {
  let component: OutsourceClientAddComponent;
  let fixture: ComponentFixture<OutsourceClientAddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OutsourceClientAddComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OutsourceClientAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
