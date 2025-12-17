import { Injectable } from "@angular/core"
import  { HttpClient } from "@angular/common/http"
import {  Observable, of } from "rxjs"
import { catchError, map } from "rxjs/operators"

export interface StatisticsData {
  attendanceByMonth: { month: string; attendance: number }[]
  sessionsByLevel: { level: string; count: number }[]
  swimmersGrowth: { month: string; swimmers: number }[]
  poolUsage: { pool: string; usage: number }[]
  trainerPerformance: { trainer: string; sessions: number; rating: number }[]
  ageDistribution: { ageGroup: string; count: number }[]
  sessionCancellations: { month: string; cancelled: number; total: number }[]
}

@Injectable({
  providedIn: "root",
})
export class StatistiquesService {
  private apiUrl = "http://localhost:8081/api/statistiques" // Corrigé l'URL

  constructor(private http: HttpClient) {}

  getAllStatistics(): Observable<StatisticsData> {
    return this.http.get<any>(`${this.apiUrl}/all`).pipe(
      map((response) => {
        // Transformer la réponse pour s'assurer qu'elle a la bonne structure
        return {
          attendanceByMonth: response.attendanceByMonth || this.getDefaultAttendanceData(),
          sessionsByLevel: response.sessionsByLevel || this.getDefaultSessionsData(),
          swimmersGrowth: response.swimmersGrowth || this.getDefaultSwimmersData(),
          poolUsage: response.poolUsage || this.getDefaultPoolData(),
          trainerPerformance: response.trainerPerformance || this.getDefaultTrainerData(),
          ageDistribution: response.ageDistribution || this.getDefaultAgeData(),
          sessionCancellations: response.sessionCancellations || this.getDefaultCancellationData(),
        }
      }),
      catchError((error) => {
        console.error("Erreur lors du chargement des statistiques:", error)
        // Retourner des données par défaut en cas d'erreur
        return of(this.getDefaultStatistics())
      }),
    )
  }

  private getDefaultStatistics(): StatisticsData {
    return {
      attendanceByMonth: this.getDefaultAttendanceData(),
      sessionsByLevel: this.getDefaultSessionsData(),
      swimmersGrowth: this.getDefaultSwimmersData(),
      poolUsage: this.getDefaultPoolData(),
      trainerPerformance: this.getDefaultTrainerData(),
      ageDistribution: this.getDefaultAgeData(),
      sessionCancellations: this.getDefaultCancellationData(),
    }
  }

  private getDefaultAttendanceData() {
    return [
      { month: "Jan", attendance: 120 },
      { month: "Fév", attendance: 135 },
      { month: "Mar", attendance: 150 },
      { month: "Avr", attendance: 140 },
      { month: "Mai", attendance: 160 },
      { month: "Jun", attendance: 175 },
    ]
  }

  private getDefaultSessionsData() {
    return [
      { level: "ECOLE", count: 15 },
      { level: "MINIME", count: 12 },
      { level: "CADET", count: 8 },
      { level: "JUNIOR", count: 6 },
      { level: "SENIOR", count: 4 },
    ]
  }

  private getDefaultSwimmersData() {
    return [
      { month: "Jan", swimmers: 50 },
      { month: "Fév", swimmers: 55 },
      { month: "Mar", swimmers: 62 },
      { month: "Avr", swimmers: 68 },
      { month: "Mai", swimmers: 75 },
      { month: "Jun", swimmers: 82 },
    ]
  }

  private getDefaultPoolData() {
    return [
      { pool: "Bassin Principal", usage: 75.5 },
      { pool: "Bassin Enfants", usage: 45.2 },
      { pool: "Bassin Compétition", usage: 60.8 },
    ]
  }

  private getDefaultTrainerData() {
    return [
      { trainer: "Jean Dupont", sessions: 25, rating: 85.5 },
      { trainer: "Marie Martin", sessions: 30, rating: 92.3 },
      { trainer: "Pierre Durand", sessions: 20, rating: 78.9 },
    ]
  }

  private getDefaultAgeData() {
    return [
      { ageGroup: "Enfants (< 12 ans)", count: 25 },
      { ageGroup: "Adolescents (12-17 ans)", count: 18 },
      { ageGroup: "Jeunes adultes (18-29 ans)", count: 15 },
      { ageGroup: "Adultes (30-49 ans)", count: 12 },
      { ageGroup: "Seniors (50+ ans)", count: 8 },
    ]
  }

  private getDefaultCancellationData() {
    return [
      { month: "Jan", cancelled: 5, total: 45 },
      { month: "Fév", cancelled: 3, total: 48 },
      { month: "Mar", cancelled: 8, total: 52 },
      { month: "Avr", cancelled: 2, total: 50 },
      { month: "Mai", cancelled: 6, total: 55 },
      { month: "Jun", cancelled: 4, total: 58 },
    ]
  }
}
