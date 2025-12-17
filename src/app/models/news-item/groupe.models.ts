import { SafeUrl } from "@angular/platform-browser";
import { Niveau } from './niveau.enum';
import { Nageur } from "./nageur.models";

export interface groupe {
  id: number;
  nom: string;
  club: string;
  niveau: Niveau;
  capaciteMax: number;
  nageurs?: Nageur[];
}

export type groupeCreateDto = Omit<groupe, 'id'>;
