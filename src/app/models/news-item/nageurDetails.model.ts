export interface NageurDetails {
    id: number
    nom: string
    prenom: string
    email: string
    telephone: string
    dateNaissance: Date
    niveau: string
    licence: string
    club: string
    dossierMedical: {
      id: number
      antecedents: string
      groupeSanguin: string
      allergies: string
      medicaments: string
      dateDernierCertificat: Date
      validiteCertificat: Date
      inaptitudes: string
      contactUrgence: string
      poids: number
      taille: number
    }
  }
  