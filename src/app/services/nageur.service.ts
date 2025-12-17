import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Nageur } from '../models/news-item/nageur.models';
import { NageurDetails } from '../models/news-item/nageurDetails.model';

@Injectable({
  providedIn: 'root'
})
export class NageurService {
  private apiUrl = 'http://localhost:8081/api/nageurs';  // Adjust base URL according to your backend configuration

  constructor(private http: HttpClient) { }

  getAllNageurs(): Observable<Nageur[]> {
    return this.http.get<Nageur[]>(this.apiUrl);
  }

  // Nouvelle méthode pour récupérer le nageur avec son dossier médical
  getNageurWithMedicalRecord(id: number): Observable<NageurDetails> {
    return this.http.get<NageurDetails>(`${this.apiUrl}/${id}/with-medical-record`, {
      withCredentials: true,
    })
  }

  // Méthode pour télécharger le dossier médical
  downloadMedicalRecord(nageurId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${nageurId}/medical-record/download`, {
      responseType: "blob",
      withCredentials: true,
    })
  }

  getNageurById(id: number): Observable<Nageur> {
    return this.http.get<Nageur>(`${this.apiUrl}/${id}`);
  }

  createNageur(nageur: any): Observable<Nageur> {
    return this.http.post<Nageur>(this.apiUrl, nageur);
  }

  updateNageur(id: number, nageur: any): Observable<Nageur> {
    return this.http.put<Nageur>(`${this.apiUrl}/${id}`, nageur);
  }

  deleteNageur(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getNageursByGroupeId(groupeId: number): Observable<Nageur[]> {
    return this.http.get<Nageur[]>(`${this.apiUrl}/groupe/${groupeId}`);
  }

  getNageursByClub(club: string): Observable<Nageur[]> {
    return this.http.get<Nageur[]>(`${this.apiUrl}/club/${club}`);
  }
      // Ta méthode à ajouter ici :
  getNageurByGroup(groupId: number): Observable<Nageur[]> {
  return this.http.get<Nageur[]>(`${this.apiUrl}/groupe/${groupId}`, { withCredentials: true });
}
getNageursByNiveau(niveau: string): Observable<Nageur[]> {
  console.log("Appel API pour niveau :", niveau);
  return this.http.get<Nageur[]>(`${this.apiUrl}/niveau/${niveau}`);
}



}