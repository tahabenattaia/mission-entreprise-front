export interface DossierMedical {
  id?: number
  antecedents?: string
  groupeSanguin?: string
  allergies?: string
  medicaments?: string
  dateDernierCertificat?: string
  validiteCertificat?: string
  inaptitudes?: string
  contactUrgence?: string
  poids?: number
  taille?: number
  nageurId?: number
}

export interface DossierMedicalDto {
  id?: number
  antecedents?: string
  groupeSanguin?: string
  allergies?: string
  medicaments?: string
  dateDernierCertificat?: string
  validiteCertificat?: string
  inaptitudes?: string
  contactUrgence?: string
  poids?: number
  taille?: number
  nageurId?: number
}
