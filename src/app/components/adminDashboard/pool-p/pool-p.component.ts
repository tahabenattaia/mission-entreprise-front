// src/app/components/pool-p/pool-p.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Bassin } from 'src/app/models/news-item/Bassin.models';
import { BassinService } from 'src/app/services/bassin.service';

@Component({
  selector: 'app-pool-p',
  templateUrl: './pool-p.component.html',
  styleUrls: ['./pool-p.component.css']
})
export class PoolPComponent implements OnInit {
  bassins: Bassin[] = [];
  bassinsFiltres: Bassin[] = [];
  currentBassin: Bassin = this.getEmptyBassin();
  isEditing: boolean = false;
  showFormModal: boolean = false;
  showDeleteModal: boolean = false;
  deleteId: number | null = null;
  searchTerm: string = '';

  constructor(
    private router: Router,
    private bassinService: BassinService
  ) {}

  ngOnInit(): void {
    this.loadBassins();
  }

  getEmptyBassin(): Bassin {
    return {
      id: 0,
      nom: '',
      adresse: '',
      nombreCouloirs: 0,
      profondeur: 0,
      longueur: 0
    };
  }

  loadBassins(): void {
    this.bassinService.getBassins().subscribe({
      next: (data) => {
        this.bassins = data;
        this.bassinsFiltres = [...this.bassins];
      },
      error: (err) => console.error('Erreur chargement bassins', err)
    });
  }

  goBack(): void {
    this.router.navigate(['/admin/dashboardO']);
  }

  filtrerBassins(): void {
    if (!this.searchTerm.trim()) {
      this.bassinsFiltres = [...this.bassins];
    } else {
      const term = this.searchTerm.toLowerCase().trim();
      this.bassinsFiltres = this.bassins.filter(bassin =>
        bassin.nom.toLowerCase().includes(term) ||
        bassin.adresse.toLowerCase().includes(term)
      );
    }
  }

  openAddModal(): void {
    this.isEditing = false;
    this.currentBassin = this.getEmptyBassin();
    this.showFormModal = true;
  }

  openEditModal(bassin: Bassin): void {
    this.isEditing = true;
    this.currentBassin = { ...bassin };
    this.showFormModal = true;
  }

  openDeleteModal(id: number): void {
    this.deleteId = id;
    this.showDeleteModal = true;
  }

  closeFormModal(): void {
    this.showFormModal = false;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.deleteId = null;
  }

  closeAllModals(): void {
    this.showFormModal = false;
    this.showDeleteModal = false;
    this.deleteId = null;
  }
submitForm(): void {
  console.log('Submitting bassin:', this.currentBassin);

  if (this.isEditing) {
    // Update (pas de changement ici)
    this.bassinService.updateBassin(this.currentBassin.id, this.currentBassin).subscribe({
      next: (updated) => {
        const index = this.bassins.findIndex(b => b.id === updated.id);
        if (index !== -1) {
          this.bassins[index] = updated;
          this.bassinsFiltres = [...this.bassins];
        }
        this.closeFormModal();
      },
      error: (err) => console.error('Erreur mise à jour', err)
    });
  } else {
    // Create: créer un objet sans id pour l'envoi
    const { id, ...bassinSansId } = this.currentBassin;  // destructure pour retirer id

    this.bassinService.addBassin(bassinSansId).subscribe({
      next: (created) => {
        this.bassins.push(created);
        this.bassinsFiltres = [...this.bassins];
        this.closeFormModal();
      },
      error: (err) => console.error('Erreur création', err)
    });
  }
}

  confirmDelete(): void {
    if (this.deleteId !== null) {
      this.bassinService.deleteBassin(this.deleteId).subscribe({
        next: () => {
          this.bassins = this.bassins.filter(b => b.id !== this.deleteId);
          this.bassinsFiltres = [...this.bassins];
          this.closeDeleteModal();
        },
        error: (err) => console.error('Erreur suppression', err)
      });
    }
  }
}
