import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NageurDashboardComponent } from './nageur-dashboard.component';

describe('NageurDashboardComponent', () => {
  let component: NageurDashboardComponent;
  let fixture: ComponentFixture<NageurDashboardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [NageurDashboardComponent]
    });
    fixture = TestBed.createComponent(NageurDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
