import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VenderAddComponent } from './vender-add.component';

describe('VenderAddComponent', () => {
  let component: VenderAddComponent;
  let fixture: ComponentFixture<VenderAddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VenderAddComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(VenderAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
