import { TestBed } from '@angular/core/testing';

import { ErroehandleService } from './erroehandle.service';

describe('ErroehandleService', () => {
  let service: ErroehandleService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ErroehandleService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
