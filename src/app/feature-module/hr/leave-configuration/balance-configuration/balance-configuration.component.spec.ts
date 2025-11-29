import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BalanceConfigurationComponent } from './balance-configuration.component';

describe('BalanceConfigurationComponent', () => {
  let component: BalanceConfigurationComponent;
  let fixture: ComponentFixture<BalanceConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BalanceConfigurationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BalanceConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
