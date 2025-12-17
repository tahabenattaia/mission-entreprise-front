import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AttendanceStateService {
  private selectedSessionId = new BehaviorSubject<string | null>(null);
  selectedSessionId$ = this.selectedSessionId.asObservable();

  setSelectedSessionId(id: string) {
    this.selectedSessionId.next(id);
  }

  getSelectedSessionId(): string | null {
    return this.selectedSessionId.value;
  }
}
