import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditOutofdutyComponent } from './add-edit-outofduty.component';

describe('AddEditOutofdutyComponent', () => {
  let component: AddEditOutofdutyComponent;
  let fixture: ComponentFixture<AddEditOutofdutyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddEditOutofdutyComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AddEditOutofdutyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
