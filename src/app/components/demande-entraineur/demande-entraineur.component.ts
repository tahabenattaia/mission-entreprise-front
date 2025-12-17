import { Component } from "@angular/core"
import { FormBuilder, FormGroup, Validators, ValidatorFn, AbstractControl } from "@angular/forms"
import { Router } from "@angular/router"
import { HttpClient } from "@angular/common/http"
import { AuthentificationService, DemandeEntrainementResponse } from "src/app/services/authentification.service"

@Component({
  selector: "app-demande-entraineur",
  templateUrl: "./demande-entraineur.component.html",
  styleUrls: ["./demande-entraineur.component.css"],
})
export class DemandeEntraineurComponent {
  demandeForm: FormGroup
  submitted = false
  success = false
  isLoading = false
  errorMessage = ""

  // Nouveaux champs pour les fichiers
  cvPreview: string | null = null
  certificationPreview: string | null = null
  selectedCV: string | null = null
  selectedCertification: string | null = null

  selectedImage: string | null = null
  tunisianClubs: string[] = []
  imagePreview: string | ArrayBuffer | null = null
  showPassword = false
  showConfirmPassword = false

  specialiteOptions = [
    { value: "NATATION", label: "Natation" },
    { value: "WATERPOLO", label: "Water-polo" },
    { value: "PLONGEON", label: "Plongeon" },
    { value: "NAGE_SYNCHRONISEE", label: "Nage synchronisée" },
  ]

  sexeOptions = [
    { value: "Homme", label: "Homme" },
    { value: "Femme", label: "Femme" },
  ]

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthentificationService,
    private http: HttpClient,
  ) {
    this.demandeForm = this.formBuilder.group(
      {
        nom: ["", [Validators.required]],
        prenom: ["", [Validators.required]],
        email: ["", [Validators.required, Validators.email]],
        confirmEmail: ["", [Validators.required, Validators.email]],
        motDePasse: ["", [Validators.required, Validators.minLength(8)]],
        confirmMotDePasse: ["", [Validators.required]],
        telephone: ["", [Validators.required]],
        sexe: ["", [Validators.required]],
        specialite: ["", [Validators.required]],
        certification: [null], // Maintenant optionnel car c'est un fichier
        message: ["", [Validators.required, Validators.minLength(10)]],
        image: [null],
        cv: [null], // Nouveau champ pour le CV
        dateNaissance: ["", [Validators.required, this.ageValidator]],
      },
      { validators: [this.passwordsMatchValidator, this.emailsMatchValidator] },
    )

    this.loadTunisianClubs()
  }

  // Nouveau validateur pour l'âge minimum de 20 ans
  ageValidator: ValidatorFn = (control: AbstractControl) => {
    if (!control.value) {
      return null // Si pas de valeur, laisser le validateur required s'en occuper
    }

    const birthDate = new Date(control.value)
    const today = new Date()
    const age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()

    // Ajuster l'âge si l'anniversaire n'est pas encore passé cette année
    const actualAge = monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate()) ? age - 1 : age

    return actualAge >= 20 ? null : { ageMinimum: { requiredAge: 20, actualAge: actualAge } }
  }

  passwordsMatchValidator: ValidatorFn = (group: AbstractControl) => {
    const password = group.get("motDePasse")?.value
    const confirmPassword = group.get("confirmMotDePasse")?.value
    return password === confirmPassword ? null : { passwordMismatch: true }
  }

  emailsMatchValidator: ValidatorFn = (group: AbstractControl) => {
    const email = group.get("email")?.value
    const confirmEmail = group.get("confirmEmail")?.value
    return email === confirmEmail ? null : { emailMismatch: true }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword
  }

  onImageSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => {
        this.imagePreview = reader.result
        this.selectedImage = reader.result as string
        this.demandeForm.patchValue({ image: this.selectedImage })
      }
      reader.readAsDataURL(file)
    }
  }

  // Nouvelle méthode pour gérer la sélection du CV
  onCVSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0]
    if (file) {
      // Vérifier que c'est un PDF
      if (file.type !== "application/pdf") {
        this.errorMessage = "Veuillez sélectionner un fichier PDF pour le CV"
        return
      }

      // Vérifier la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.errorMessage = "Le fichier CV ne doit pas dépasser 5MB"
        return
      }

      const reader = new FileReader()
      reader.onload = () => {
        this.selectedCV = reader.result as string
        this.cvPreview = file.name
        this.demandeForm.patchValue({ cv: this.selectedCV })
        this.errorMessage = ""
      }
      reader.readAsDataURL(file)
    }
  }

  // Nouvelle méthode pour gérer la sélection de la certification
  onCertificationSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0]
    if (file) {
      // Vérifier que c'est un PDF
      if (file.type !== "application/pdf") {
        this.errorMessage = "Veuillez sélectionner un fichier PDF pour la certification"
        return
      }

      // Vérifier la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.errorMessage = "Le fichier de certification ne doit pas dépasser 5MB"
        return
      }

      const reader = new FileReader()
      reader.onload = () => {
        this.selectedCertification = reader.result as string
        this.certificationPreview = file.name
        this.demandeForm.patchValue({ certification: this.selectedCertification })
        this.errorMessage = ""
      }
      reader.readAsDataURL(file)
    }
  }

  loadTunisianClubs() {
    this.http.get<string[]>("http://localhost:8081/api/scraper/tunisie").subscribe({
      next: (clubs) => {
        this.tunisianClubs = clubs
      },
      error: (error) => {
        console.error("Erreur lors du chargement des clubs:", error)
        this.errorMessage = "Erreur lors du chargement des clubs"
      },
    })
  }

  onSubmit() {
    this.submitted = true
    this.errorMessage = ""

    if (this.demandeForm.invalid) {
      // Vérifier spécifiquement l'erreur d'âge pour afficher un message personnalisé
      const dateNaissanceControl = this.demandeForm.get("dateNaissance")
      if (dateNaissanceControl?.errors?.["ageMinimum"]) {
        const ageError = dateNaissanceControl.errors["ageMinimum"]
        this.errorMessage = `Vous devez avoir au moins ${ageError.requiredAge} ans pour postuler en tant qu'entraîneur. Âge actuel: ${ageError.actualAge} ans.`
      }
      return
    }

    this.isLoading = true

    const demandeRequest = {
      nom: this.demandeForm.value.nom,
      prenom: this.demandeForm.value.prenom,
      email: this.demandeForm.value.email,
      confirmEmail: this.demandeForm.value.confirmEmail,
      motDePasse: this.demandeForm.value.motDePasse,
      confirmMotDePasse: this.demandeForm.value.confirmMotDePasse,
      telephone: this.demandeForm.value.telephone,
      sexe: this.demandeForm.value.sexe,
      specialite: this.demandeForm.value.specialite,
      certification: this.demandeForm.value.certification, // Fichier de certification
      club: this.demandeForm.value.club,
      message: this.demandeForm.value.message,
      image: this.demandeForm.value.image,
      cv: this.demandeForm.value.cv, // Nouveau : fichier CV
      dateNaissance: this.demandeForm.value.dateNaissance,
    }

    this.authService.createDemandeEntrainement(demandeRequest).subscribe({
      next: (response: DemandeEntrainementResponse) => {
        this.isLoading = false
        this.success = true
        localStorage.setItem("demandeEntrainementId", response.id.toString())
        console.log(response)
        localStorage.setItem("verificationEmailDemande", this.demandeForm.get("email")?.value)
        this.router.navigate(["/verify-email-demande"])
      },
      error: (error) => {
        this.isLoading = false
        this.errorMessage = error.message || "Une erreur est survenue lors de la soumission de la demande"
      },
    })
  }
}
