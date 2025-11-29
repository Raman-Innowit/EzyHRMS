import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddDesinationComponent } from './add-desination.component';

describe('AddDesinationComponent', () => {
  let component: AddDesinationComponent;
  let fixture: ComponentFixture<AddDesinationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddDesinationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AddDesinationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
