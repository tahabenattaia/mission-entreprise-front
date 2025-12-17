import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { groupe, groupeCreateDto } from "src/app/models/news-item/groupe.models";
import { Nageur } from "src/app/models/news-item/nageur.models";
import { Niveau } from "src/app/models/news-item/niveau.enum";
import { GroupeService } from "src/app/services/groupe.service";
import { NageurService } from "src/app/services/nageur.service";


@Component({
  selector: 'app-groups',
  templateUrl: './groups.component.html',
  styleUrls: ['./groups.component.css']
})
export class GroupsComponent implements OnInit {
  groupes: groupe[] = [];
  nageurs: Nageur[] = [];
  nageursNonAffectes: Nageur[] = [];
  
  niveaux: string[] = Object.values(Niveau);
  
  groupesFiltres: groupe[] = [];
  searchTerm: string = '';
  showFormModal: boolean = false;
  showDeleteModal: boolean = false;
  showNageurModal: boolean = false;
  isEditing: boolean = false;
  currentGroupe: groupe = this.createEmptyGroupe();
  groupeToDelete: number | null = null;
  selectedNageur: Nageur | null = null;
  groupeForNageur: groupe | null = null;
  allNageurs: Nageur[] = [];
  loading: boolean = false;
  error: string = '';
groupe: any;

  constructor(
    private router: Router,
    private groupeService: GroupeService,
    private nageurService: NageurService
  ) { }

  ngOnInit(): void {
    this.loadData();
    // Ensure no modals are showing initially
    this.showFormModal = false;
    this.showDeleteModal = false;
    this.showNageurModal = false;
  }

  loadData(): void {
    this.loading = true;
    this.error = '';

    // Load groupes and nageurs
    Promise.all([
      this.groupeService.getgroupes().toPromise(),
      this.nageurService.getAllNageurs().toPromise()
    ]).then(([groupes, nageurs]) => {
      this.groupes = groupes || [];
      this.nageurs = nageurs || [];
      
      this.groupesFiltres = [...this.groupes];
      this.updateNageursNonAffectes();
      this.updateAllNageursList();
      this.loading = false;
    }).catch(error => {
      console.error('Erreur lors du chargement des données:', error);
      this.error = 'Erreur lors du chargement des données';
      this.loading = false;
    });
  }

  updateNageursNonAffectes(): void {
    // Nageurs qui n'ont pas de groupeId ou dont le groupeId n'existe pas
    this.nageursNonAffectes = this.nageurs.filter(nageur => 
      !nageur.groupeId || !this.groupes.some(groupe => groupe.id === nageur.groupeId)
    );
  }

  updateAllNageursList(): void {
    this.allNageurs = [...this.nageurs];
  }

  getNageursForGroupe(groupeId: number): Nageur[] {
    return this.nageurs.filter(nageur => nageur.groupeId === groupeId);
  }

  createEmptyGroupe(): groupe {
    return {
      id: 0,
      nom: '',
      club: '',
      niveau: Niveau.ECOLE,
      capaciteMax: 10
    };
  }

  goBack(): void {
    this.router.navigate(['/admin/dashboardO']);
  }

  filtrerGroupes(): void {
    if (!this.searchTerm) {
      this.groupesFiltres = [...this.groupes];
      return;
    }

    const terme = this.searchTerm.toLowerCase();
    this.groupesFiltres = this.groupes.filter(groupe => {
      const nageursGroupe = this.getNageursForGroupe(groupe.id);
      return groupe.nom.toLowerCase().includes(terme) ||
             groupe.niveau.toLowerCase().includes(terme) ||
             groupe.club.toLowerCase().includes(terme) ||
             nageursGroupe.some(nageur => 
               nageur.nom.toLowerCase().includes(terme) ||
               nageur.prenom.toLowerCase().includes(terme)
             );
    });
  }

  openAddModal(): void {
    this.isEditing = false;
    this.currentGroupe = this.createEmptyGroupe();
    this.showFormModal = true;
    this.showDeleteModal = false;
    this.showNageurModal = false;
  }

  openEditModal(groupe: groupe): void {
    this.isEditing = true;
    this.currentGroupe = JSON.parse(JSON.stringify(groupe)); // Deep copy
    this.showFormModal = true;
    this.showDeleteModal = false;
    this.showNageurModal = false;
  }

  openDeleteModal(id: number): void {
    this.groupeToDelete = id;
    this.showDeleteModal = true;
    this.showFormModal = false;
    this.showNageurModal = false;
  }

  openNageurModal(groupe: groupe): void {
    this.groupeForNageur = groupe ? JSON.parse(JSON.stringify(groupe)) : this.createEmptyGroupe();
    this.showNageurModal = true;
    this.showFormModal = false;
    this.showDeleteModal = false;
  }

  closeFormModal(): void {
    this.showFormModal = false;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.groupeToDelete = null;
  }

  closeNageurModal(): void {
    this.showNageurModal = false;
    this.groupeForNageur = null;
  }

  closeAllModals(): void {
    this.showFormModal = false;
    this.showDeleteModal = false;
    this.showNageurModal = false;
    this.groupeToDelete = null;
    this.groupeForNageur = null;
  }

  submitForm(): void {
    if (!this.currentGroupe.nom || !this.currentGroupe.club) {
      this.error = 'Veuillez remplir tous les champs obligatoires';
      return;
    }

    this.loading = true;
    this.error = '';

    if (this.isEditing) {
      // Mise à jour du groupe existant
      this.groupeService.updategroupe(this.currentGroupe.id, this.currentGroupe)
        .subscribe({
          next: (updatedGroupe) => {
            const index = this.groupes.findIndex(g => g.id === this.currentGroupe.id);
            if (index !== -1) {
              this.groupes[index] = updatedGroupe;
            }
            this.filtrerGroupes();
            this.closeFormModal();
            this.loading = false;
          },
          error: (error) => {
            console.error('Erreur lors de la mise à jour du groupe:', error);
            this.error = 'Erreur lors de la mise à jour du groupe';
            this.loading = false;
          }
        });
    } else {
      // Ajout d'un nouveau groupe
      const newGroupeData: groupeCreateDto = {
        nom: this.currentGroupe.nom,
        club: this.currentGroupe.club,
        niveau: this.currentGroupe.niveau,
        capaciteMax: this.currentGroupe.capaciteMax
      };

      // Note: Vous devrez décommenter et implémenter addgroupe dans votre service
      // this.groupeService.addgroupe(groupeCreateDto)
      //   .subscribe({
      //     next: (newGroupe) => {
      //       this.groupes.push(newGroupe);
      //       this.filtrerGroupes();
      //       this.closeFormModal();
      //       this.loading = false;
      //     },
      //     error: (error) => {
      //       console.error('Erreur lors de la création du groupe:', error);
      //       this.error = 'Erreur lors de la création du groupe';
      //       this.loading = false;
      //     }
      //   });
      
      // Temporaire jusqu'à ce que addgroupe soit implémenté
      console.log('Création de groupe temporairement désactivée');
      this.error = 'La création de nouveaux groupes n\'est pas encore implémentée';
      this.loading = false;
    }
  }

  confirmDelete(): void {
    if (this.groupeToDelete !== null) {
      this.loading = true;
      this.error = '';

      this.groupeService.deletegroupe(this.groupeToDelete)
        .subscribe({
          next: () => {
            // Avant de supprimer, retirer l'affectation de groupe des nageurs
            this.nageurs.forEach(nageur => {
              if (nageur.groupeId === this.groupeToDelete) {
                nageur.groupeId = undefined;
                nageur.groupeNom = undefined;
                // Vous devrez mettre à jour le nageur via l'API
                this.nageurService.updateNageur(nageur.id, nageur).subscribe();
              }
            });

            // Supprimer le groupe de la liste locale
            this.groupes = this.groupes.filter(g => g.id !== this.groupeToDelete);
            this.filtrerGroupes();
            this.updateNageursNonAffectes();
            this.closeDeleteModal();
            this.loading = false;
          },
          error: (error) => {
            console.error('Erreur lors de la suppression du groupe:', error);
            this.error = 'Erreur lors de la suppression du groupe';
            this.loading = false;
          }
        });
    }
  }

  // Méthodes pour gérer les nageurs dans les groupes
  ajouterNageurAuGroupe(): void {
    if (this.groupeForNageur && this.selectedNageur) {
      // Vérifier la capacité maximale
      const nageursCurrentGroupe = this.getNageursForGroupe(this.groupeForNageur.id);
      if (nageursCurrentGroupe.length >= this.groupeForNageur.capaciteMax) {
        this.error = "Ce groupe a atteint sa capacité maximale.";
        return;
      }

      this.loading = true;
      this.error = '';

      // Mettre à jour le nageur avec le nouveau groupe
      const updatedNageur = {
        ...this.selectedNageur,
        groupeId: this.groupeForNageur.id,
        groupeNom: this.groupeForNageur.nom
      };

      this.nageurService.updateNageur(this.selectedNageur.id, updatedNageur)
        .subscribe({
          next: (nageur) => {
            // Mettre à jour la liste locale
            const index = this.nageurs.findIndex(n => n.id === this.selectedNageur?.id);
            if (index !== -1) {
              this.nageurs[index] = nageur;
            }
            
            this.selectedNageur = null;
            this.updateNageursNonAffectes();
            this.loading = false;
          },
          error: (error) => {
            console.error('Erreur lors de l\'affectation du nageur:', error);
            this.error = 'Erreur lors de l\'affectation du nageur';
            this.loading = false;
          }
        });
    }
  }

  retirerNageurDuGroupe(groupe: groupe | null, nageur: Nageur): void {
    if (!groupe) return;
    
    this.loading = true;
    this.error = '';

    // Retirer le nageur du groupe
    const updatedNageur = {
      ...nageur,
      groupeId: undefined,
      groupeNom: undefined
    };

    this.nageurService.updateNageur(nageur.id, updatedNageur)
      .subscribe({
        next: (updatedNageurResponse) => {
          // Mettre à jour la liste locale
          const index = this.nageurs.findIndex(n => n.id === nageur.id);
          if (index !== -1) {
            this.nageurs[index] = updatedNageurResponse;
          }
          
          this.updateNageursNonAffectes();
          this.loading = false;
        },
        error: (error) => {
          console.error('Erreur lors du retrait du nageur:', error);
          this.error = 'Erreur lors du retrait du nageur';
          this.loading = false;
        }
      });
  }

  getDisponibleNageurs(): Nageur[] {
    if (!this.groupeForNageur?.niveau) return [];
    
    const groupeNiveau = this.groupeForNageur.niveau;
    
    return this.allNageurs.filter(nageur => {
      // Vérifier que le nageur n'est pas déjà dans ce groupe
      const isNotInGroup = nageur.groupeId !== this.groupeForNageur?.id;
      // Vérifier que le nageur a le bon niveau
      const hasMatchingNiveau = nageur.niveau === groupeNiveau;
      
      return isNotInGroup && hasMatchingNiveau;
    });
  }

  getNageursCount(groupeId: number): number {
    return this.getNageursForGroupe(groupeId).length;
  }

  getCapaciteText(groupe: groupe): string {
    const count = this.getNageursCount(groupe.id);
    return `${count}/${groupe.capaciteMax}`;
  }

  isGroupeFull(groupe: groupe): boolean {
    return this.getNageursCount(groupe.id) >= groupe.capaciteMax;
  }
}