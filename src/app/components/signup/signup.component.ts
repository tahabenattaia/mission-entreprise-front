import { Component } from "@angular/core"
import  { FormBuilder,Validators, FormGroup } from "@angular/forms"
import  { Router } from "@angular/router"
import  { AuthentificationService, RegisterRequest } from "src/app/services/authentification.service"
import  { HttpClient } from "@angular/common/http"

@Component({
  selector: "app-signup",
  templateUrl: "./signup.component.html",
  styleUrls: ["./signup.component.css"],
})
export class SignupComponent {
  signupForm: FormGroup
  submitted = false
  success = false
  isLoading = false
  errorMessage = ""
  licenceValidationMessage = ""
  isValidatingLicence = false
  licenceValid = false

  niveauOptions = ["ECOLE", "MINIME", "CADET", "JUNIOR", "SENIOR"]
  tunisianClubs: string[] = []
  genderOptions = [
    { value: "HOMME", label: "Homme" },
    { value: "FEMME", label: "Femme" },
  ]
  imagePreview: string | ArrayBuffer | null = null
  selectedImage: string | null = null
  showPassword = false
  showConfirmPassword = false

  maxDate: string

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthentificationService,
    private http: HttpClient,
  ) {
    const today = new Date()
    this.maxDate = today.toISOString().split("T")[0]

    this.signupForm = this.formBuilder.group(
      {
        nom: ["", [Validators.required]],
        prenom: ["", [Validators.required]],
        email: ["", [Validators.required, Validators.email]],
        confirmEmail: ["", [Validators.required, Validators.email]],
        motDePasse: ["", [Validators.required, Validators.minLength(8)]],
        confirmMotDePasse: ["", [Validators.required]],
        telephone: ["", [Validators.required, Validators.pattern(/^\d{8}$/)]],
        niveau: ["", [Validators.required]],
        dateNaissance: ["", [Validators.required]],
        sexe: ["", [Validators.required]],
        licenceCode: ["", [Validators.required]], // Nouveau champ obligatoire
        image: [null],
      },
      {
        validators: [this.passwordMatchValidator, this.emailMatchValidator],
      },
    )

    this.loadTunisianClubs()

    // Écouter les changements du champ licence pour validation en temps réel
    this.signupForm.get("licenceCode")?.valueChanges.subscribe((value) => {
      if (value && value.length >= 3) {
        this.validateLicenceCode(value)
      } else {
        this.licenceValidationMessage = ""
        this.licenceValid = false
      }
    })
  }

  validateLicenceCode(code: string): void {
    if (!code || code.trim().length === 0) {
      return
    }

    this.isValidatingLicence = true
    this.licenceValidationMessage = "Vérification en cours..."

    this.authService.validateLicence(code.trim()).subscribe({
      next: (response) => {
        this.isValidatingLicence = false
        if (response.valid) {
          this.licenceValidationMessage = "✓ Code de licence valide"
          this.licenceValid = true
        } else {
          this.licenceValidationMessage = "✗ Code de licence invalide ou déjà utilisé"
          this.licenceValid = false
        }
      },
      error: (error) => {
        this.isValidatingLicence = false
        this.licenceValidationMessage = "✗ Erreur lors de la vérification"
        this.licenceValid = false
      },
    })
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

  passwordMatchValidator(formGroup: FormGroup) {
    const password = formGroup.get("motDePasse")?.value
    const confirmPassword = formGroup.get("confirmMotDePasse")?.value

    if (password !== confirmPassword) {
      formGroup.get("confirmMotDePasse")?.setErrors({ passwordMismatch: true })
      return { passwordMismatch: true }
    } else {
      return null
    }
  }

  emailMatchValidator(formGroup: FormGroup) {
    const email = formGroup.get("email")?.value
    const confirmEmail = formGroup.get("confirmEmail")?.value

    if (email !== confirmEmail) {
      formGroup.get("confirmEmail")?.setErrors({ emailMismatch: true })
      return { emailMismatch: true }
    } else {
      return null
    }
  }

  calculateAge(birthDate: string): number {
    const today = new Date()
    const birth = new Date(birthDate)
    let age = today.getFullYear() - birth.getFullYear()
    const m = today.getMonth() - birth.getMonth()

    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--
    }

    return age
  }

  onImageSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => {
        this.imagePreview = reader.result
        this.selectedImage = reader.result as string
        this.signupForm.patchValue({ image: this.selectedImage })
      }
      reader.readAsDataURL(file)
    }
  }

  onSubmit() {
    this.submitted = true
    this.errorMessage = ""

    // Vérifier si la licence est valide avant de soumettre
    if (!this.licenceValid) {
      this.errorMessage = "Veuillez entrer un code de licence valide"
      return
    }

    if (this.signupForm.invalid) {
      if (this.signupForm.get("nom")?.invalid) {
        this.errorMessage = "Le nom est requis"
      } else if (this.signupForm.get("prenom")?.invalid) {
        this.errorMessage = "Le prénom est requis"
      } else if (this.signupForm.get("email")?.invalid) {
        this.errorMessage = "Veuillez entrer une adresse email valide"
      } else if (this.signupForm.get("confirmEmail")?.invalid) {
        this.errorMessage = "Les emails ne correspondent pas"
      } else if (this.signupForm.get("motDePasse")?.invalid) {
        this.errorMessage = "Le mot de passe doit contenir au moins 8 caractères"
      } else if (this.signupForm.get("confirmMotDePasse")?.invalid) {
        this.errorMessage = "Les mots de passe ne correspondent pas"
      } else if (this.signupForm.get("telephone")?.invalid) {
        this.errorMessage = "Veuillez entrer un numéro de téléphone valide (8 chiffres)"
      } else if (this.signupForm.get("niveau")?.invalid) {
        this.errorMessage = "Veuillez sélectionner un niveau"
      } else if (this.signupForm.get("dateNaissance")?.invalid) {
        this.errorMessage = "Veuillez entrer une date de naissance valide"
      } else if (this.signupForm.get("licenceCode")?.invalid) {
        this.errorMessage = "Le code de licence est requis"
      }
      return
    }

    this.isLoading = true

    const registerRequest: RegisterRequest = {
      nom: this.signupForm.value.nom,
      prenom: this.signupForm.value.prenom,
      email: this.signupForm.value.email,
      confirmEmail: this.signupForm.value.confirmEmail,
      motDePasse: this.signupForm.value.motDePasse,
      confirmMotDePasse: this.signupForm.value.confirmMotDePasse,
      telephone: this.signupForm.value.telephone.toString(),
      typeUtilisateur: "NAGEUR",
      niveau: this.signupForm.value.niveau,
      dateNaissance: this.signupForm.value.dateNaissance,
      image: this.signupForm.value.image,
      sexe: this.signupForm.value.sexe,
      licenceCode: this.signupForm.value.licenceCode, // Nouveau champ
    }

    this.authService.register(registerRequest).subscribe({
      next: (response) => {
        this.isLoading = false
        this.success = true

        localStorage.setItem("verificationEmail", this.signupForm.value.email)

        if (response && response.verificationCode) {
          localStorage.setItem("verificationCode", response.verificationCode)
        }

        setTimeout(() => {
          this.router.navigate(["/verify-email"])
        }, 2000)
      },
      error: (error) => {
        this.isLoading = false
        if (error.error && error.error.error) {
          this.errorMessage = error.error.error
        } else {
          this.errorMessage = error.message || "Une erreur est survenue lors de l'inscription"
        }
      },
    })
  }
}
