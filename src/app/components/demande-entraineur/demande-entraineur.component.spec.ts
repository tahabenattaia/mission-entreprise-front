import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DemandeEntraineurComponent } from './demande-entraineur.component';

describe('DemandeEntraineurComponent', () => {
  let component: DemandeEntraineurComponent;
  let fixture: ComponentFixture<DemandeEntraineurComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DemandeEntraineurComponent]
    });
    fixture = TestBed.createComponent(DemandeEntraineurComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
