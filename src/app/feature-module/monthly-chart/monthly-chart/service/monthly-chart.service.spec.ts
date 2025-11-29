import { TestBed } from '@angular/core/testing';

import { MonthlyChartService } from './monthly-chart.service';

describe('MonthlyChartService', () => {
  let service: MonthlyChartService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MonthlyChartService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
