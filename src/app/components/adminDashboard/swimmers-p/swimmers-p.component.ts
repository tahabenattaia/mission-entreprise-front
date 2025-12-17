import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Nageur } from 'src/app/models/news-item/nageur.models';
import { NageurService } from 'src/app/services/nageur.service';
import { catchError, finalize } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-swimmers-p',
  templateUrl: './swimmers-p.component.html',
  styleUrls: ['./swimmers-p.component.css']
})
export class SwimmersPComponent implements OnInit {

  nageurs: Nageur[] = [];
  nageursFiltres: Nageur[] = [];
  searchTerm: string = '';
  clubFilter: string = ''; // New property for club filter
  niveauFilter: string = ''; // New property for niveau filter
  nageurASupprimer: number | null = null;
  showModal = false;
  loading = true;
  error = false;
  errorMessage = '';

  constructor(
    private router: Router,
    private nageurService: NageurService
  ) {}

  ngOnInit(): void {
    this.loadNageurs();
  }

  loadNageurs(): void {
    this.loading = true;
    this.error = false;
    
    this.nageurService.getAllNageurs()
      .pipe(
        catchError(error => {
          this.error = true;
          this.errorMessage = 'Erreur lors du chargement des nageurs. Veuillez réessayer plus tard.';
          console.error('Error fetching nageurs:', error);
          return of([]);
        }),
        finalize(() => {
          this.loading = false;
        })
      )
      .subscribe(data => {
        this.nageurs = data;
        this.nageursFiltres = [...this.nageurs];
        console.log(this.nageurs);
      });
  }

  // Modified filtrerNageurs method to handle all filters
  filtrerNageurs(): void {
    let filteredResults = [...this.nageurs];
    
    // Apply text search filter
    if (this.searchTerm) {
      const terme = this.searchTerm.toLowerCase();
      filteredResults = filteredResults.filter(nageur =>
        nageur.nom.toLowerCase().includes(terme) ||
        nageur.prenom.toLowerCase().includes(terme) ||
        nageur.email.toLowerCase().includes(terme) ||
        (nageur.niveau?.toLowerCase().includes(terme) || false) ||
        (nageur.club?.toLowerCase().includes(terme) || false)
      );
    }
    
    // Apply club filter
    if (this.clubFilter) {
      filteredResults = filteredResults.filter(nageur => 
        nageur.club === this.clubFilter
      );
    }
    
    // Apply niveau filter
    if (this.niveauFilter) {
      filteredResults = filteredResults.filter(nageur => 
        nageur.niveau === this.niveauFilter
      );
    }
    
    this.nageursFiltres = filteredResults;
  }

  getUniqueClubs(): string[] {
  const clubs = this.nageurs
    .map(nageur => nageur.club)
    .filter((club): club is string => !!club && club.trim() !== '');
  return [...new Set(clubs)];
}

// Fixed method to get unique niveaux
getUniqueNiveaux(): string[] {
  const niveaux = this.nageurs
    .map(nageur => nageur.niveau)
    .filter((niveau): niveau is string => !!niveau && niveau.trim() !== '');
  return [...new Set(niveaux)];
}

  openConfirmationModal(id: number): void {
    this.nageurASupprimer = id;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.nageurASupprimer = null;
  }

  confirmerSuppression(): void {
    if (this.nageurASupprimer !== null) {
      this.loading = true;
      
      this.nageurService.deleteNageur(this.nageurASupprimer)
        .pipe(
          catchError(error => {
            console.error('Error deleting nageur:', error);
            alert('Erreur lors de la suppression du nageur.');
            return of(null);
          }),
          finalize(() => {
            this.loading = false;
          })
        )
        .subscribe(() => {
          // Remove from local arrays only after successful deletion
          this.nageurs = this.nageurs.filter(n => n.id !== this.nageurASupprimer);
          this.nageursFiltres = this.nageursFiltres.filter(n => n.id !== this.nageurASupprimer);
          this.closeModal();
        });
    }
  }

  goBack(): void {
    this.router.navigate(['/admin/dashboardO']);
  }

  // Helper method to format date for display
  formatDate(date: Date): string {
    if (!date) return '';
    
    // Check if date is already a Date object or needs conversion
    const dateObj = date instanceof Date ? date : new Date(date);
    
    return dateObj.toLocaleDateString('fr-FR');
  }
}