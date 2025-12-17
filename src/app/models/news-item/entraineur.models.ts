export interface Entraineur {
  id?:number;
  nom: string;
  prenom: string;
  email: string;
  motDePasse: string;
  telephone: string;
  //dateInscription: Date;
  dateNaissance:Date;
  //image?: string;
  specialite: string;
  certification: string;
  club: string;

}
export interface EntraineurCreateDto {
  nom: string;
  prenom: string;
  email: string;
  motDePasse: string;
  specialite: string;
  certification: string;
  club: string;
  dateNaissance: string;
  telephone: string;
}
