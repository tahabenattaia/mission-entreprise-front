import { Component, OnInit, OnDestroy } from "@angular/core";
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { Subscription, of } from "rxjs";
import { catchError, finalize } from "rxjs/operators";
import { AuthentificationService, User } from "../../services/authentification.service";

@Component({
  selector: "app-coach-dashboard",
  templateUrl: "./coach-dashboard.component.html",
  styleUrls: ["./coach-dashboard.component.css"],
})
export class CoachDashboardComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  profileForm: FormGroup;

  // UI state management
  activeTab = "profile";
  isEditingProfile = false;
  loading = false;
  error = false;
  errorMessage = "";
  successMessage = "";

  private userSubscription?: Subscription;
  private routeSubscription?: Subscription;

  // Options de spécialité pour les entraîneurs
  specialiteOptions = [
    { value: "NATATION", label: "Natation" },
    { value: "WATERPOLO", label: "Water-polo" },
    { value: "PLONGEON", label: "Plongeon" },
    { value: "NAGE_SYNCHRONISEE", label: "Nage synchronisée" },
  ];

  // Variables pour la gestion des fichiers
  selectedCertificationFile: File | null = null;
  currentCertificationUrl: string | null = null;
  certificationFileName: string | null = null;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthentificationService,
  ) {
    this.profileForm = this.formBuilder.group({
      nom: ["", [Validators.required]],
      prenom: ["", [Validators.required]],
      email: ["", [Validators.required, Validators.email]],
      telephone: ["", [Validators.required]],
      specialite: [""],
      dateNaissance: ["", [Validators.required, this.ageValidator.bind(this)]],
      club: [""],
    });
  }

  ngOnInit(): void {
    // Écouter les query parameters AVANT de charger l'utilisateur
    this.routeSubscription = this.route.queryParams.subscribe((params) => {
      if (params["tab"]) {
        console.log("Query param détecté - onglet:", params["tab"]);
        this.setActiveTab(params["tab"]);
      }
    });

    this.loadCurrentUser();
  }

  ngOnDestroy(): void {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }

    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }

    if (this.currentCertificationUrl) {
      URL.revokeObjectURL(this.currentCertificationUrl);
    }
  }

  /**
   * Validateur d'âge optimisé qui vérifie que l'âge est entre 20 et 40 ans
   * @param control - Le contrôle du formulaire
   * @returns ValidationErrors | null
   */
  private ageValidator(control: AbstractControl): ValidationErrors | null {
    // Si la valeur est vide, laisser le validateur 'required' gérer ça
    if (!control.value) {
      return null;
    }

    const birthDate = new Date(control.value);
    
    // Vérifier si la date est valide
    if (isNaN(birthDate.getTime())) {
      return { 
        invalidDate: true,
        message: "Date de naissance invalide."
      };
    }

    const today = new Date();
    
    // Vérifier que la date de naissance n'est pas dans le futur
    if (birthDate > today) {
      return { 
        futureDate: true,
        message: "La date de naissance ne peut pas être dans le futur."
      };
    }

    // Calculer l'âge précis
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    // Ajuster l'âge si l'anniversaire n'est pas encore passé cette année
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    // Vérifier la plage d'âge (20-40 ans)
    if (age < 20) {
      return { 
        ageTooYoung: true,
        actualAge: age,
        minAge: 20,
        message: `L'âge doit être d'au moins 20 ans. Âge actuel: ${age} ans.`
      };
    }

    if (age > 40) {
      return { 
        ageTooOld: true,
        actualAge: age,
        maxAge: 40,
        message: `L'âge ne peut pas dépasser 40 ans. Âge actuel: ${age} ans.`
      };
    }

    return null; // Validation réussie
  }

  /**
   * Méthode utilitaire pour obtenir le message d'erreur d'âge
   * @returns string - Le message d'erreur approprié
   */
  getAgeErrorMessage(): string {
    const dateControl = this.profileForm.get('dateNaissance');
    if (!dateControl || !dateControl.errors) {
      return '';
    }

    const errors = dateControl.errors;
    
    if (errors['required']) {
      return 'La date de naissance est requise.';
    }
    
    if (errors['invalidDate']) {
      return errors['message'] || 'Date de naissance invalide.';
    }
    
    if (errors['futureDate']) {
      return errors['message'] || 'La date de naissance ne peut pas être dans le futur.';
    }
    
    if (errors['ageTooYoung']) {
      return errors['message'] || 'Âge trop jeune.';
    }
    
    if (errors['ageTooOld']) {
      return errors['message'] || 'Âge trop élevé.';
    }
    
    return '';
  }

  /**
   * Vérifie si le champ date de naissance a des erreurs
   * @returns boolean
   */
  hasDateError(): boolean {
    const dateControl = this.profileForm.get('dateNaissance');
    return !!(dateControl && dateControl.errors && (dateControl.dirty || dateControl.touched));
  }

  private loadCurrentUser(): void {
    this.loading = true;
    this.error = false;
    this.userSubscription = this.authService.currentUser$.subscribe({
      next: (user) => {
        if (user) {
          // Vérifier que l'utilisateur est bien un entraîneur
          const userType = user.type?.toLowerCase();
          if (userType !== "entraineur" && userType !== "coach") {
            this.router.navigate(["/unauthorized"]);
            return;
          }
          this.currentUser = user;
          console.log("Current user loaded:", user);
          this.populateForm();
          this.processCertificationData();
          this.loading = false;
        } else {
          this.router.navigate(["/login"]);
        }
      },
      error: (error) => {
        this.error = true;
        this.errorMessage = "Erreur lors du chargement de votre profil.";
        this.loading = false;
        console.error("Error loading current user:", error);
      },
    });
  }

  private populateForm(): void {
    if (this.currentUser) {
      this.profileForm.patchValue({
        nom: this.currentUser.nom || "",
        prenom: this.currentUser.prenom || "",
        email: this.currentUser.email || "",
        telephone: this.currentUser.telephone || "",
        specialite: this.currentUser.specialite || "",
        dateNaissance: this.formatDateForInput(this.currentUser.dateNaissance),
        club: this.currentUser.club || "",
      });
      console.log("Form populated with:", this.profileForm.value);
    }
  }

  private processCertificationData(): void {
    if (this.currentUser?.certification) {
      if (this.currentUser.certification.startsWith("data:application/pdf;base64,")) {
        try {
          const base64Data = this.currentUser.certification.split(",")[1];
          const binaryData = atob(base64Data);
          const bytes = new Uint8Array(binaryData.length);
          for (let i = 0; i < binaryData.length; i++) {
            bytes[i] = binaryData.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: "application/pdf" });
          this.currentCertificationUrl = URL.createObjectURL(blob);
          this.certificationFileName = "certification.pdf";
        } catch (error) {
          console.error("Erreur lors du traitement du PDF:", error);
        }
      }
    }
  }

  private formatDateForInput(date: any): string {
    if (!date) return "";
    try {
      let dateObj: Date;
      if (date instanceof Date) {
        dateObj = date;
      } else if (typeof date === "string") {
        if (date.includes("T")) {
          dateObj = new Date(date);
        } else if (date.includes("-")) {
          return date; // Already in YYYY-MM-DD format
        } else {
          dateObj = new Date(date);
        }
      } else {
        dateObj = new Date(date);
      }
      if (isNaN(dateObj.getTime())) {
        return "";
      }
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, "0");
      const day = String(dateObj.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    } catch (error) {
      console.error("Error formatting date:", error);
      return "";
    }
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
    this.clearMessages();

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab },
      queryParamsHandling: 'merge',
    });
  }

  toggleEditProfile(): void {
    this.isEditingProfile = !this.isEditingProfile;
    if (!this.isEditingProfile) {
      this.populateForm();
      this.selectedCertificationFile = null;
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      if (fileInput) {
        fileInput.value = "";
      }
    }
    this.clearMessages();
  }

  onCertificationFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      if (file.type !== "application/pdf") {
        this.errorMessage = "Veuillez sélectionner un fichier PDF.";
        input.value = "";
        return;
      }
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        this.errorMessage = "Le fichier est trop volumineux. Taille maximale : 5MB.";
        input.value = "";
        return;
      }
      this.selectedCertificationFile = file;
      this.clearMessages();
    }
  }

  downloadCurrentCertification(): void {
    if (this.currentCertificationUrl && this.certificationFileName) {
      const link = document.createElement("a");
      link.href = this.currentCertificationUrl;
      link.download = this.certificationFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  clearSelectedFile(): void {
    this.selectedCertificationFile = null;
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = "";
    }
    this.clearMessages();
  }

  saveProfile(): void {
    if (this.profileForm.valid && this.currentUser) {
      this.loading = true;
      this.clearMessages();
      const formData = this.profileForm.value;
      
      const updatedData: any = {
        nom: formData.nom?.trim() || "",
        prenom: formData.prenom?.trim() || "",
        telephone: formData.telephone?.trim() || "",
        specialite: formData.specialite?.trim() || "",
        club: formData.club?.trim() || "",
      };

      if (formData.dateNaissance) {
        updatedData.dateNaissance = formData.dateNaissance;
      }

      console.log("Saving profile with data:", updatedData);

      if (this.selectedCertificationFile) {
        const reader = new FileReader();
        reader.onload = () => {
          updatedData.certification = reader.result as string;
          this.sendUpdateRequest(updatedData);
        };
        reader.onerror = () => {
          this.errorMessage = "Erreur lors de la lecture du fichier.";
          this.loading = false;
        };
        reader.readAsDataURL(this.selectedCertificationFile);
      } else {
        if (this.currentUser.certification) {
          updatedData.certification = this.currentUser.certification;
        }
        this.sendUpdateRequest(updatedData);
      }
    } else {
      this.errorMessage = "Veuillez corriger les erreurs dans le formulaire.";
      console.log("Form errors:", this.profileForm.errors);
      
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.profileForm.controls).forEach(key => {
        const control = this.profileForm.get(key);
        if (control) {
          control.markAsTouched();
        }
      });
    }
  }

  private sendUpdateRequest(updatedData: any): void {
    console.log("Sending update request with:", updatedData);
    this.authService
      .updateUserInfo(updatedData)
      .pipe(
        catchError((error: any) => {
          console.error("Erreur complète :", error);
          this.errorMessage = "Une erreur est survenue lors de la mise à jour.";
          return of(null);
        }),
        finalize(() => {
          this.loading = false;
        }),
      )
      .subscribe((response: any) => {
        console.log("Update response:", response);
        if (response) {
          this.currentUser = { ...this.currentUser, ...response.user };
          this.isEditingProfile = false;
          this.successMessage = "Profil mis à jour avec succès !";
          if (this.selectedCertificationFile) {
            this.processCertificationData();
            this.selectedCertificationFile = null;
          }
          setTimeout(() => this.clearMessages(), 3000);
        }
      });
  }

  clearMessages(): void {
    this.errorMessage = "";
    this.successMessage = "";
  }

  logout(): void {
    this.authService.logout();
  }

  exportData(): void {
    console.log("Export data functionality");
  }

  refreshData(): void {
    this.loadCurrentUser();
  }
}