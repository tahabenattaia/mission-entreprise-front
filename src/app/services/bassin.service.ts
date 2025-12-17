import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Bassin, BassinCreateDto } from 'src/app/models/news-item/Bassin.models';
import { environment } from 'src/enviroments/environment';

@Injectable({
  providedIn: 'root'
})
export class BassinService {
  private baseUrl = `${environment.apiUrl}/bassins`;

  constructor(private http: HttpClient) { }

  // Récupérer tous les bassins
  getBassins(): Observable<Bassin[]> {
    return this.http.get<Bassin[]>(this.baseUrl, { withCredentials: true });
  }

  // Récupérer un bassin par son id
  getBassinById(id: number): Observable<Bassin> {
    return this.http.get<Bassin>(`${this.baseUrl}/${id}`, { withCredentials: true });
  }

  // Ajouter un nouveau bassin
  addBassin(bassin: BassinCreateDto): Observable<Bassin> {
  return this.http.post<Bassin>(this.baseUrl, bassin, { withCredentials: true });
}

  // Mettre à jour un bassin existant
  updateBassin(id: number, bassin: Bassin): Observable<Bassin> {
    return this.http.put<Bassin>(`${this.baseUrl}/${id}`, bassin, { withCredentials: true });
  }

  // Supprimer un bassin
  deleteBassin(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { withCredentials: true });
  }
}
