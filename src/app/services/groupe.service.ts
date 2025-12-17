import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/enviroments/environment';
import { groupe, groupeCreateDto } from '../models/news-item/groupe.models';

@Injectable({
  providedIn: 'root'
})
export class GroupeService {
  private baseUrl = `${environment.apiUrl}/groupes`;

  constructor(private http: HttpClient) { }

    // Récupérer tous les groupes
    getgroupes(): Observable<groupe[]> {
      return this.http.get<groupe[]>(this.baseUrl, { withCredentials: true });
    }

    // Récupérer un groupe par son id
    getgroupeById(id: number): Observable<groupe> {
      return this.http.get<groupe>(`${this.baseUrl}/${id}`, { withCredentials: true });
    }

    // Ajouter un nouveau groupe
    //addgroupe(groupe: groupeCreateDto): Observable<groupe> {
    //return this.http.post<groupe>(this.baseUrl, groupe, { withCredentials: true });
  //}

    // Mettre à jour un groupe existant
    updategroupe(id: number, groupe: groupe): Observable<groupe> {
      return this.http.put<groupe>(`${this.baseUrl}/${id}`, groupe, { withCredentials: true });
    }

    // Supprimer un groupe
    deletegroupe(id: number): Observable<void> {
      return this.http.delete<void>(`${this.baseUrl}/${id}`, { withCredentials: true });
    }
  }
