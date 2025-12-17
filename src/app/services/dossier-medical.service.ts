import { Injectable } from "@angular/core"
import {  HttpClient, HttpHeaders } from "@angular/common/http"
import {  Observable, throwError } from "rxjs"
import { catchError, map } from "rxjs/operators"
import  { DossierMedical, DossierMedicalDto } from "../models/news-item/dossier-medical.model"

@Injectable({
  providedIn: "root",
})
export class DossierMedicalService {
  private apiUrl = "http://localhost:8081/api/dossiers-medicaux"

  private httpOptions = {
    headers: new HttpHeaders({
      "Content-Type": "application/json",
    }),
  }

  constructor(private http: HttpClient) {}

  // Récupérer le dossier médical d'un nageur
  getDossierMedicalByNageurId(nageurId: number): Observable<DossierMedical | null> {
    return this.http.get<DossierMedicalDto>(`${this.apiUrl}/nageur/${nageurId}`, this.httpOptions).pipe(
      map((dto) => this.convertDtoToModel(dto)),
      catchError((error) => {
        if (error.status === 404) {
          return [null] // Pas de dossier médical trouvé
        }
        return throwError(() => error)
      }),
    )
  }

  // Créer un nouveau dossier médical
  createDossierMedical(dossierMedical: DossierMedical): Observable<DossierMedical> {
    const dto = this.convertModelToDto(dossierMedical)
    return this.http.post<DossierMedicalDto>(this.apiUrl, dto, this.httpOptions).pipe(
      map((dto) => this.convertDtoToModel(dto)),
      catchError(this.handleError),
    )
  }

  // Mettre à jour un dossier médical existant
  updateDossierMedical(id: number, dossierMedical: DossierMedical): Observable<DossierMedical> {
    const dto = this.convertModelToDto(dossierMedical)
    return this.http.put<DossierMedicalDto>(`${this.apiUrl}/${id}`, dto, this.httpOptions).pipe(
      map((dto) => this.convertDtoToModel(dto)),
      catchError(this.handleError),
    )
  }

  // Supprimer un dossier médical
  deleteDossierMedical(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, this.httpOptions).pipe(catchError(this.handleError))
  }

  // Vérifier si le certificat médical est valide
  isCertificatValide(dossierMedical: DossierMedical): boolean {
    if (!dossierMedical.validiteCertificat) {
      return false
    }
    const dateValidite = new Date(dossierMedical.validiteCertificat)
    const dateActuelle = new Date()
    return dateValidite > dateActuelle
  }

  // Calculer les jours restants avant expiration du certificat
  getJoursRestantsValidite(dossierMedical: DossierMedical): number {
    if (!dossierMedical.validiteCertificat) {
      return 0
    }
    const dateValidite = new Date(dossierMedical.validiteCertificat)
    const dateActuelle = new Date()
    const diffTime = dateValidite.getTime() - dateActuelle.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return Math.max(0, diffDays)
  }

  // Calculer l'IMC (Indice de Masse Corporelle)
  calculateIMC(poids: number, taille: number): number {
    if (!poids || !taille || taille <= 0) {
      return 0
    }
    // Convertir la taille en mètres si elle est en cm
    const tailleEnMetres = taille > 3 ? taille / 100 : taille
    return Math.round((poids / (tailleEnMetres * tailleEnMetres)) * 100) / 100
  }

  // Interpréter l'IMC
  getIMCInterpretation(imc: number): { category: string; color: string } {
    if (imc < 18.5) {
      return { category: "Insuffisance pondérale", color: "text-info" }
    } else if (imc < 25) {
      return { category: "Poids normal", color: "text-success" }
    } else if (imc < 30) {
      return { category: "Surpoids", color: "text-warning" }
    } else {
      return { category: "Obésité", color: "text-danger" }
    }
  }

  private convertDtoToModel(dto: DossierMedicalDto): DossierMedical {
    return {
      id: dto.id,
      antecedents: dto.antecedents || "",
      groupeSanguin: dto.groupeSanguin || "",
      allergies: dto.allergies || "",
      medicaments: dto.medicaments || "",
      dateDernierCertificat: dto.dateDernierCertificat || "",
      validiteCertificat: dto.validiteCertificat || "",
      inaptitudes: dto.inaptitudes || "",
      contactUrgence: dto.contactUrgence || "",
      poids: dto.poids,
      taille: dto.taille,
      nageurId: dto.nageurId,
    }
  }

  private convertModelToDto(model: DossierMedical): DossierMedicalDto {
    return {
      id: model.id,
      antecedents: model.antecedents,
      groupeSanguin: model.groupeSanguin,
      allergies: model.allergies,
      medicaments: model.medicaments,
      dateDernierCertificat: model.dateDernierCertificat,
      validiteCertificat: model.validiteCertificat,
      inaptitudes: model.inaptitudes,
      contactUrgence: model.contactUrgence,
      poids: model.poids,
      taille: model.taille,
      nageurId: model.nageurId,
    }
  }

  private handleError(error: any): Observable<never> {
    console.error("Erreur dans DossierMedicalService:", error)
    return throwError(() => new Error("Une erreur est survenue lors de l'opération sur le dossier médical."))
  }
}
