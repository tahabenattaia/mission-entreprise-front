import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoolPComponent } from './pool-p.component';

describe('PoolPComponent', () => {
  let component: PoolPComponent;
  let fixture: ComponentFixture<PoolPComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PoolPComponent]
    });
    fixture = TestBed.createComponent(PoolPComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
