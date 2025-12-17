export interface Nageur {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  niveau: string;
  dateNaissance: Date;
  club?: string;
  sexe?: string;
  licence?: string;
  groupeId?: number;
  groupeNom?: string;
}