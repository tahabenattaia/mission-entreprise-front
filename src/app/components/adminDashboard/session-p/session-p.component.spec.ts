import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SessionPComponent } from './session-p.component';

describe('SessionPComponent', () => {
  let component: SessionPComponent;
  let fixture: ComponentFixture<SessionPComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SessionPComponent]
    });
    fixture = TestBed.createComponent(SessionPComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
