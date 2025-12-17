import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CancelledSessionsComponent } from './cancelled-sessions.component';

describe('CancelledSessionsComponent', () => {
  let component: CancelledSessionsComponent;
  let fixture: ComponentFixture<CancelledSessionsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CancelledSessionsComponent]
    });
    fixture = TestBed.createComponent(CancelledSessionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
