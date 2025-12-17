export interface Avis {
    id?: number
    contenu: string
    dateCreation: string // Changé de Date à string car le backend envoie une chaîne
    statut: "NOUVEAU" | "LU" | "ARCHIVE"
  }
  
  export interface AvisDto {
    id?: number
    contenu: string
    dateCreation: string
    statut: string
  }
  
  export interface AvisStatistiques {
    total: number
    nouveaux: number
    lus: number
    archives: number
  }
  
  export interface AvisPage {
    content: Avis[]
    totalElements: number
    totalPages: number
    size: number
    number: number
  }
  