import { Component,  OnInit } from "@angular/core"
import {  FormBuilder,  FormGroup, Validators } from "@angular/forms"
import  { Router, ActivatedRoute } from "@angular/router"
import  { AuthentificationService, LoginRequest } from "../../services/authentification.service"

@Component({
  selector: "app-login",
  templateUrl: "./login.component.html",
  styleUrls: ["./login.component.css"],
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup
  isLoading = false // ✅ Changé de 'loading' à 'isLoading'
  errorMessage = ""
  successMessage = ""
  showPassword = false

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthentificationService,
    private router: Router,
    private route: ActivatedRoute,
  ) {
    this.loginForm = this.formBuilder.group({
      email: ["", [Validators.required, Validators.email]],
      motDePasse: ["", [Validators.required, Validators.minLength(6)]],
      rememberMe: [false],
      recaptcha: ["", Validators.required], 
    })
  }

  ngOnInit(): void {
    // Vérifier si l'utilisateur est déjà connecté
    if (this.authService.isLoggedIn()) {
      const userType = this.authService.getUserType()
      this.redirectBasedOnUserType(userType)
      return
    }

    // Vérifier la session Google au retour de l'authentification
    this.route.queryParams.subscribe((params) => {
      if (params["googleAuth"] === "success") {
        this.checkGoogleSession()
      } else if (params["error"]) {
        this.errorMessage = "Erreur lors de l'authentification Google"
      }
    })
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true // ✅ Changé de 'loading' à 'isLoading'
      this.errorMessage = ""
      this.successMessage = ""

      const loginRequest: LoginRequest = {
        email: this.loginForm.value.email,
        motDePasse: this.loginForm.value.motDePasse,
        rememberMe: this.loginForm.value.rememberMe,
        recaptchaToken: this.loginForm.value.recaptcha || "", // ✅ Mapping correct
      }

      this.authService.login(loginRequest).subscribe({
        next: (user) => {
          this.isLoading = false // ✅ Changé de 'loading' à 'isLoading'
          this.successMessage = "Connexion réussie !"
          // La redirection est gérée automatiquement dans le service
        },
        error: (error) => {
          this.isLoading = false // ✅ Changé de 'loading' à 'isLoading'
          this.errorMessage = error.message || "Erreur lors de la connexion"
        },
      })
    } else {
      this.markFormGroupTouched()
    }
  }

  loginWithGoogle(): void {
    this.authService.loginWithGoogle()
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword
  }

  private checkGoogleSession(): void {
    this.isLoading = true // ✅ Changé de 'loading' à 'isLoading'
    this.authService.checkGoogleSession().subscribe({
      next: (user) => {
        this.isLoading = false // ✅ Changé de 'loading' à 'isLoading'
        this.successMessage = "Connexion Google réussie !"
        // La redirection est gérée automatiquement dans le service
      },
      error: (error) => {
        this.isLoading = false // ✅ Changé de 'loading' à 'isLoading'
        this.errorMessage = "Erreur lors de la vérification de la session Google"
      },
    })
  }

  private redirectBasedOnUserType(userType: string): void {
    switch (userType.toLowerCase()) {
      case "nageur":
      case "swimmer":
        this.router.navigate(["/nageur-dashboard"])
        break
      case "entraineur":
      case "coach":
        this.router.navigate(["/coach-dashboard"])
        break
      case "administrateur":
      case "admin":
        this.router.navigate(["/admin/dashboard-overview"])
        break
      default:
        this.router.navigate(["/dashboard"])
        break
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach((key) => {
      const control = this.loginForm.get(key)
      if (control) {
        control.markAsTouched()
      }
    })
  }

  // Getters pour faciliter l'accès aux contrôles du formulaire
  get email() {
    return this.loginForm.get("email")
  }
  get motDePasse() {
    return this.loginForm.get("motDePasse")
  }

  // ✅ Ajout du getter manquant pour recaptcha
  get recaptcha() {
    return this.loginForm.get("recaptcha")
  }
}
