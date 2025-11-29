import { TestBed } from '@angular/core/testing';
import { CandidateAppInfoService } from './candidate-app-info.service';

describe('CandidateAppInfoService', () => {
  let service: CandidateAppInfoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CandidateAppInfoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
