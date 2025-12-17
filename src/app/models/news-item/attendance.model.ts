import { Nageur } from "./nageur.models"

// Modèle pour la gestion des présences
export interface Attendance {
  isPresent: boolean
  id?: number
  seanceId: number
  nageurId: number
  present: boolean
  retard?: boolean
  excuse?: boolean
  commentaire?: string
  heureArrivee?: string
  heureDepart?: string
  dateCreation: Date
}

export interface AttendanceWithDetails extends Attendance {
  nageur: {
    id: number
    nom: string
    prenom: string
    niveau: string
    groupe: string
  }
  seance: {
    id: number
    date: Date
    heureDebut: string
    heureFin: string
    type: string
  }
}

export type AttendanceCreateDto = Omit<Attendance, "id" | "dateCreation">

// Interface pour les statistiques de présence
export interface AttendanceStats {
  total: number
  present: number
  absent: number
  retard: number
  excuse: number
  pourcentagePresence: number
}
export interface AttendanceRecord {
  id?: number;
  nageurId: number;
  seanceId: number;
  present: boolean;
  nageur: Nageur;
}

export interface SessionStats {
  total: number;
  present: number;
  absent: number;
  percentage: number;
}