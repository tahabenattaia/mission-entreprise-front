import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { Entraineur, EntraineurCreateDto } from "src/app/models/news-item/entraineur.models";
import { EntraineurService } from "src/app/services/entraineur.service";
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-coach-p',
  templateUrl: './coach-p.component.html',
  styleUrls: ['./coach-p.component.css']
})
export class CoachPComponent implements OnInit {

  entraineurs: Entraineur[] = [];
  entraineursFiltres: Entraineur[] = [];
  searchTerm: string = '';
  showFormModal: boolean = false;
  showDeleteModal: boolean = false;
  isEditing: boolean = false;
  currentEntraineur: Entraineur = this.createEmptyEntraineur();
  entraineurToDelete: number | null = null;
  selectedCertificationFile: File | null = null;
  today: string = new Date().toISOString().split('T')[0]; // pour le max date

  specialiteOptions = [
    { value: "NATATION", label: "Natation" },
    { value: "WATERPOLO", label: "Water-polo" },
    { value: "PLONGEON", label: "Plongeon" },
    { value: "NAGE_SYNCHRONISEE", label: "Nage synchronisée" },
  ];

  constructor(
    private router: Router,
    private entraineurService: EntraineurService,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.loadEntraineurs();
  }

  createEmptyEntraineur(): Entraineur {
    return {
      id: 0,
      nom: '',
      prenom: '',
      email: '',
      motDePasse: '',
      telephone: '',
      dateNaissance: new Date(),
      specialite: '',
      certification: '',
      club: 'EST'
    };
  }

  loadEntraineurs(): void {
    this.entraineurService.getEntraineurs().subscribe(data => {
      this.entraineurs = data;
      this.entraineursFiltres = [...this.entraineurs];
    });
  }

  filtrerEntraineurs(): void {
    const terme = this.searchTerm.toLowerCase();
    this.entraineursFiltres = this.entraineurs.filter(e =>
      e.nom.toLowerCase().includes(terme) ||
      e.prenom.toLowerCase().includes(terme) ||
      e.email.toLowerCase().includes(terme) ||
      e.specialite.toLowerCase().includes(terme) ||
      e.certification.toLowerCase().includes(terme)
    );
  }

 openAddModal(): void {
  this.isEditing = false;
  this.currentEntraineur = this.createEmptyEntraineur();
  this.selectedCertificationFile = null;
  this.showFormModal = true;

  // Petite pause pour laisser le DOM se mettre à jour puis reset
  setTimeout(() => {
    const form = document.querySelector('form') as HTMLFormElement;
    if (form) form.reset();
  }, 0);
}





  openEditModal(entraineur: Entraineur): void {
    this.isEditing = true;
    this.currentEntraineur = { ...entraineur };
    if (this.currentEntraineur.dateNaissance) {
      const d = new Date(this.currentEntraineur.dateNaissance);
      const y = d.getFullYear();
      const m = ('0' + (d.getMonth() + 1)).slice(-2);
      const day = ('0' + d.getDate()).slice(-2);
      (this.currentEntraineur as any).dateNaissance = `${y}-${m}-${day}`;
    }
    this.selectedCertificationFile = null;
    this.showFormModal = true;
  }

  openDeleteModal(id: number): void {
    this.entraineurToDelete = id;
    this.showDeleteModal = true;
  }

  closeFormModal(): void {
    this.showFormModal = false;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.entraineurToDelete = null;
  }

  closeAllModals(): void {
    this.closeFormModal();
    this.closeDeleteModal();
  }

  onCertificationFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.selectedCertificationFile = input.files[0];
    }
  }

  clearSelectedFile(): void {
    this.selectedCertificationFile = null;
  }

submitForm(): void {
  const dateNaissance = new Date(this.currentEntraineur.dateNaissance);
  const aujourdHui = new Date();

  // Validation 1 : Date future
  if (dateNaissance > aujourdHui) {
    alert("La date de naissance ne peut pas être dans le futur.");
    return;
  }

  // Validation 2 : Âge entre 2 et 40 ans
  const age = aujourdHui.getFullYear() - dateNaissance.getFullYear();
  const moisDiff = aujourdHui.getMonth() - dateNaissance.getMonth();
  const jourDiff = aujourdHui.getDate() - dateNaissance.getDate();
  const ageExact = moisDiff < 0 || (moisDiff === 0 && jourDiff < 0) ? age - 1 : age;

  if (ageExact < 20 || ageExact > 40) {
    alert("L'entraîneur doit avoir entre 20 et 40 ans.");
    return;
  }

  const formatted = this.datePipe.transform(dateNaissance, 'yyyy-MM-dd') || '';

  const dto: EntraineurCreateDto = {
    nom: this.currentEntraineur.nom,
    prenom: this.currentEntraineur.prenom,
    email: this.currentEntraineur.email,
    motDePasse: this.currentEntraineur.motDePasse,
    specialite: this.currentEntraineur.specialite,
    certification: this.currentEntraineur.certification,
    club: this.currentEntraineur.club,
    telephone: this.currentEntraineur.telephone,
    dateNaissance: formatted
  };

  const obs = this.isEditing && this.currentEntraineur.id
    ? this.entraineurService.updateEntraineur(this.currentEntraineur.id, dto)
    : this.entraineurService.addEntraineur(dto);

  obs.subscribe({
    next: () => {
      this.loadEntraineurs();
      this.closeFormModal();
    },
    error: err => console.error('Erreur API', err)
  });
}


  confirmDelete(): void {
    if (this.entraineurToDelete !== null) {
      this.entraineurService.deleteEntraineur(this.entraineurToDelete).subscribe(() => {
        this.loadEntraineurs();
        this.closeDeleteModal();
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/admin/dashboardO']);
  }
}
