import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApiCard } from './api-card';

describe('ApiCard', () => {
  let component: ApiCard;
  let fixture: ComponentFixture<ApiCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApiCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApiCard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
