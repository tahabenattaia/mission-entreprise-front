import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, map } from 'rxjs';
import { environment } from 'src/enviroments/environment';
import { Seance, SeanceCreateDto } from '../models/news-item/Seance.models';
import { Attendance, AttendanceWithDetails } from '../models/news-item/attendance.model';
import { Nageur } from '../models/news-item/nageur.models';

@Injectable({
  providedIn: 'root'
})
export class SeanceService {
  private baseUrl = `${environment.apiUrl}/seances`;

  // BehaviorSubjects pour la gestion d'état
  private selectedSessionSubject = new BehaviorSubject<string>('');
  private attendanceDataSubject = new BehaviorSubject<Attendance[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);

  // Observables publics
  selectedSession$ = this.selectedSessionSubject.asObservable();
  attendanceData$ = this.attendanceDataSubject.asObservable();
  loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) { }

  // Méthodes CRUD classiques
  getSeances(): Observable<Seance[]> {
    return this.http.get<Seance[]>(this.baseUrl, { withCredentials: true });
  }

  getSeanceById(id: number): Observable<Seance> {
    return this.http.get<Seance>(`${this.baseUrl}/${id}`, { withCredentials: true });
  }

  addSeance(seance: SeanceCreateDto): Observable<Seance> {
    return this.http.post<Seance>(this.baseUrl, seance, { withCredentials: true });
  }

  updateSeance(id: number, seance: Seance): Observable<Seance> {
    return this.http.put<Seance>(`${this.baseUrl}/${id}`, seance, { withCredentials: true });
  }

  deleteSeance(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { withCredentials: true });
  }

  getCancelledSeances(): Observable<Seance[]> {

    return this.http.get<Seance[]>(`${this.baseUrl}/cancelled`, { withCredentials: true });

  }

  // === Implémentation manquante ===
  /**
   * Définit la session sélectionnée pour la gestion des présences
   */
  selectSessionForAttendance(sessionId: string): void {
    this.setSelectedSession(sessionId);
  }

  /**
   * Setter pour session sélectionnée + chargement des présences
   */
  setSelectedSession(sessionId: string): void {
    this.selectedSessionSubject.next(sessionId);
    if (sessionId) {
      this.loadAttendanceData(sessionId);
    } else {
      this.attendanceDataSubject.next([]);
    }
  }

  /**
   * Chargement des données de présence pour la session sélectionnée
   */
  private loadAttendanceData(sessionId: string): void {
    this.loadingSubject.next(true);
    this.getAttendanceBySession(sessionId).subscribe({
      next: (data: Attendance[]) => {
        this.attendanceDataSubject.next(data);
        this.loadingSubject.next(false);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des présences:', error);
        this.attendanceDataSubject.next([]);
        this.loadingSubject.next(false);
      }
    });
  }

  /**
   * Récupérer les présences pour une session donnée
   */
getAttendanceBySession(sessionId: string): Observable<AttendanceWithDetails[]> {
  return this.http.get<AttendanceWithDetails[]>(`${this.baseUrl}/${sessionId}/attendances`, {
    withCredentials: true
  });
}


  /**
   * Basculer la présence d'un nageur (toggle)
   */
  toggleAttendance(nageurId: number): void {
    const currentData = this.attendanceDataSubject.value;
    const updatedData = currentData.map(attendance => {
      if (attendance.nageurId === nageurId) {
        return { ...attendance, isPresent: !attendance.isPresent };
      }
      return attendance;
    });
    this.attendanceDataSubject.next(updatedData);
  }

  /**
   * Sauvegarder les présences de la session sélectionnée
   */
saveAttendance(sessionId: number, attendanceList: any[]): Observable<boolean> {
  return this.http.post(`${this.baseUrl}/${sessionId}/attendances`, attendanceList, {
    withCredentials: true
  }).pipe(map(() => true));
}


  /**
   * Obtenir les statistiques de présence de la session
   */
  getSessionStats() {
    const attendanceData = this.attendanceDataSubject.value;
    const total = attendanceData.length;
    const present = attendanceData.filter(a => a.present || a.isPresent).length;
    const absent = total - present;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

    return {
      total,
      present,
      absent,
      percentage
    };
  }

  /**
   * Récupérer la session sélectionnée en valeur courante
   */
  getCurrentSelectedSession(): string {
    return this.selectedSessionSubject.value;
  }

  /**
   * Récupérer les données de présence en valeur courante
   */
  getCurrentAttendanceData(): Attendance[] {
    return this.attendanceDataSubject.value;
  }

  /**
   * Réinitialiser la session sélectionnée et les données de présence
   */
  resetAttendanceData(): void {
    this.selectedSessionSubject.next('');
    this.attendanceDataSubject.next([]);
  }

}
