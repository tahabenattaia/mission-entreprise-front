import { SafeUrl } from "@angular/platform-browser";

// Bassin utilisé dans l'application (lecture, mise à jour)
export interface Bassin {
  id: number;
  nom: string;
  adresse: string;
  nombreCouloirs: number;
  profondeur: number;
  longueur: number;
}

// Bassin utilisé uniquement pour la création (POST)
export type BassinCreateDto = Omit<Bassin, 'id'>;
