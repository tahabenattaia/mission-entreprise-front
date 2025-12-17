import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SwimmersPComponent } from './swimmers-p.component';

describe('SwimmersPComponent', () => {
  let component: SwimmersPComponent;
  let fixture: ComponentFixture<SwimmersPComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SwimmersPComponent]
    });
    fixture = TestBed.createComponent(SwimmersPComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
