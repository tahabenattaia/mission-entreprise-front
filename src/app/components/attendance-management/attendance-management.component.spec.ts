import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttendanceTabComponent } from './attendance-management.component';

describe('AttendanceManagementComponent', () => {
  let component: AttendanceTabComponent;
  let fixture: ComponentFixture<AttendanceTabComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AttendanceTabComponent]
    });
    fixture = TestBed.createComponent(AttendanceTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
