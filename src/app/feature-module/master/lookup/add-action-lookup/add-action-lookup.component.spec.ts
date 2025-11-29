import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddActionLookupComponent } from './add-action-lookup.component';

describe('AddActionLookupComponent', () => {
  let component: AddActionLookupComponent;
  let fixture: ComponentFixture<AddActionLookupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddActionLookupComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AddActionLookupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
