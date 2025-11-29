import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ColumnsAddEditComponent } from './columns-add-edit.component';

describe('ColumnsAddEditComponent', () => {
  let component: ColumnsAddEditComponent;
  let fixture: ComponentFixture<ColumnsAddEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ColumnsAddEditComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ColumnsAddEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
