import { Bassin } from "./Bassin.models";
import { Entraineur } from "./entraineur.models";
import { groupe } from "./groupe.models";
import { Nageur } from "./nageur.models";

export interface Seance {
  id: number;
  titre: string;
  dateDebut: Date;
  dateFin: Date;
  description: string;
  capaciteMax: number;
  estAnnulee: boolean;
  club: string;
  niveau: string;

 entraineur ?: Entraineur;

  bassin?: Bassin;
  groupe?: groupe;
  couloirsReserves: number[];
}

  export interface SeanceCreateDto {
  titre: string;
  dateDebut: Date;
  dateFin: Date;
  description: string;
  capaciteMax: number;
  estAnnulee: boolean;
  club: string;
  niveau: string;
  entraineurId?: number;
  bassinId?: number;
  groupeId?: number;
  couloirsReserves: number[];
}
