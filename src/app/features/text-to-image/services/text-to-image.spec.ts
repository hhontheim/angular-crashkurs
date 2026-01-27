import { TestBed } from '@angular/core/testing';

import { TextToImage } from './text-to-image';

describe('TextToImage', () => {
  let service: TextToImage;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TextToImage);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
