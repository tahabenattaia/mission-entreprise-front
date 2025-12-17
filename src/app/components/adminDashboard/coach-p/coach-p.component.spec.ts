import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoachPComponent } from './coach-p.component';

describe('CoachPComponent', () => {
  let component: CoachPComponent;
  let fixture: ComponentFixture<CoachPComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CoachPComponent]
    });
    fixture = TestBed.createComponent(CoachPComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
