import { Component, OnInit, OnDestroy } from "@angular/core"
import { FormBuilder,  FormGroup, Validators } from "@angular/forms"
import { Router } from "@angular/router"
import { Subscription, of } from "rxjs"
import { catchError, finalize } from "rxjs/operators"
import { AuthentificationService, User } from "../../services/authentification.service"
import { DossierMedicalService } from "../../services/dossier-medical.service"
import { DossierMedical } from "../../models/news-item/dossier-medical.model"
import { SeanceService } from "../../services/seance.service"
import { HttpClient } from "@angular/common/http"
import { environment } from "src/enviroments/environment"

// 🆕 Interfaces mises à jour
interface AttendanceResponseDTO {
  id?: number
  seanceId: number
  nageurId: number
  isPresent: boolean
  seanceTitle?: string
  seanceDateDebut?: string
  seanceDateFin?: string
  duration?: string
}

interface AttendanceStatsDTO {
  total: number
  present: number
  absent: number
  percentage: number
}

@Component({
  selector: "app-nageur-dashboard",
  templateUrl: "./nageur-dashboard.component.html",
  styleUrls: ["./nageur-dashboard.component.css"],
})
export class NageurDashboardComponent implements OnInit, OnDestroy {
  currentUser: User | null = null
  profileForm: FormGroup
  dossierMedicalForm: FormGroup

  // UI state management
  activeTab = "profile"
  isEditingProfile = false
  isEditingDossierMedical = false
  loading = false
  error = false
  errorMessage = ""
  successMessage = ""

  // Dossier médical state
  dossierMedical: DossierMedical | null = null
  hasDossierMedical = false
  dossierMedicalLoading = false

  private userSubscription?: Subscription

  // 🆕 Données de présence mises à jour
  attendanceData: AttendanceResponseDTO[] = []
  attendanceStats: AttendanceStatsDTO = { total: 0, present: 0, absent: 0, percentage: 0 }
  attendanceLoading = false
  attendanceError = ""

  // Groupes sanguins disponibles
  groupesSanguins = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

  // Options de niveau pour les nageurs
  niveauOptions = ["ECOLE", "MINIME", "CADET", "JUNIOR", "SENIOR"]

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthentificationService,
    private dossierMedicalService: DossierMedicalService,
    private seanceService: SeanceService,
    private http: HttpClient,
  ) {
    this.profileForm = this.formBuilder.group({
      nom: ["", [Validators.required]],
      prenom: ["", [Validators.required]],
      email: ["", [Validators.required, Validators.email]],
      telephone: ["", [Validators.required]],
      dateNaissance: [""],
      niveau: [""],
      club: [""],
      sexe: [""],
    })

    this.dossierMedicalForm = this.formBuilder.group({
      antecedents: [""],
      groupeSanguin: ["", [Validators.required]],
      allergies: [""],
      medicaments: [""],
      dateDernierCertificat: ["", [Validators.required]],
      validiteCertificat: ["", [Validators.required]],
      inaptitudes: [""],
      contactUrgence: ["", [Validators.required, Validators.pattern(/^[0-9+\-\s()]+$/)]],
      poids: ["", [Validators.required, Validators.min(20), Validators.max(200)]],
      taille: ["", [Validators.required, Validators.min(100), Validators.max(250)]],
    })
  }

  ngOnInit(): void {
    this.loadCurrentUser()
  }

  ngOnDestroy(): void {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe()
    }
  }

  // 🆕 Méthode mise à jour pour charger les présences du nageur
  public loadNageurAttendances(): void {
    if (!this.currentUser?.id) return

    this.attendanceLoading = true
    this.attendanceError = ""

    // Charger les présences du nageur
    this.http
      .get<AttendanceResponseDTO[]>(`${environment.apiUrl}/nageurs/${this.currentUser.id}/attendances`, {
        withCredentials: true,
      })
      .subscribe({
        next: (attendances) => {
          console.log("✅ Présences du nageur chargées:", attendances)
          this.attendanceData = attendances
          this.loadNageurAttendanceStats()
        },
        error: (err) => {
          console.error("❌ Erreur lors du chargement des présences:", err)
          this.attendanceError = "Erreur lors du chargement des présences."
          this.attendanceLoading = false
        },
      })
  }

  // 🆕 Charger les statistiques de présence du nageur
  private loadNageurAttendanceStats(): void {
    if (!this.currentUser?.id) return

    this.http
      .get<AttendanceStatsDTO>(`${environment.apiUrl}/nageurs/${this.currentUser.id}/attendance-stats`, {
        withCredentials: true,
      })
      .subscribe({
        next: (stats) => {
          console.log("✅ Statistiques de présence chargées:", stats)
          this.attendanceStats = stats
          this.attendanceLoading = false
        },
        error: (err) => {
          console.error("❌ Erreur lors du chargement des statistiques:", err)
          this.attendanceError = "Erreur lors du chargement des statistiques."
          this.attendanceLoading = false
        },
      })
  }

  private loadCurrentUser(): void {
    this.loading = true
    this.error = false

    // S'abonner aux changements de l'utilisateur courant
    this.userSubscription = this.authService.currentUser$.subscribe({
      next: (user) => {
        if (user) {
          // Vérifier que l'utilisateur est bien un nageur
          const userType = user.type?.toLowerCase()
          if (userType !== "nageur" && userType !== "swimmer") {
            this.router.navigate(["/unauthorized"])
            return
          }

          this.currentUser = user
          console.log("Current user loaded:", user)
          this.populateForm()
          this.loadDossierMedical()
          this.loadNageurAttendances() // 🆕 Charger les présences
          this.loading = false
        } else {
          this.router.navigate(["/login"])
        }
      },
      error: (error) => {
        this.error = true
        this.errorMessage = "Erreur lors du chargement de votre profil."
        this.loading = false
        console.error("Error loading current user:", error)
      },
    })
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab
    this.clearMessages()

    // Load dossier médical when switching to medical tab
    if (tab === "medical" && this.currentUser) {
      this.loadDossierMedical()
    }

    // 🆕 Recharger les présences quand on va sur l'onglet présences
    if (tab === "attendance" && this.currentUser) {
      this.loadNageurAttendances()
    }
  }

  // 🆕 Méthode mise à jour pour les statistiques
  getAttendanceStats() {
    return {
      total: this.attendanceStats.total,
      present: this.attendanceStats.present,
      absent: this.attendanceStats.absent,
      percentage: this.attendanceStats.percentage,
    }
  }

  // 🆕 Transformer les données pour l'affichage dans le tableau
  getAttendanceTableData() {
    return this.attendanceData.map((attendance) => ({
      date: new Date(attendance.seanceDateDebut || ""),
      session: attendance.seanceTitle || "Séance",
      status: attendance.isPresent ? "Présent" : "Absent",
      duration: attendance.duration || "N/A",
    }))
  }

  private populateForm(): void {
    if (this.currentUser) {
      // Format dateNaissance properly for the date input
      let formattedDate = ""
      if (this.currentUser.dateNaissance) {
        try {
          const dateObj = new Date(this.currentUser.dateNaissance)
          if (!isNaN(dateObj.getTime())) {
            formattedDate = this.formatDateForInput(dateObj)
          } else {
            formattedDate = this.currentUser.dateNaissance
          }
        } catch (error) {
          formattedDate = ""
        }
      }

      // Traitement spécial pour le niveau
      let niveauValue = ""
      if (this.currentUser.niveau) {
        if (typeof this.currentUser.niveau === "string") {
          niveauValue = this.currentUser.niveau
        } else if (typeof this.currentUser.niveau === "object" && this.currentUser.niveau) {
          niveauValue = this.currentUser.niveau
        }
      }

      this.profileForm.patchValue({
        nom: this.currentUser.nom || "",
        prenom: this.currentUser.prenom || "",
        email: this.currentUser.email || "",
        telephone: this.currentUser.telephone || "",
        dateNaissance: formattedDate,
        niveau: niveauValue,
        club: this.currentUser.club || "",
        sexe: this.currentUser.sexe || "",
      })
    }
  }

  private formatDateForInput(date: any): string {
    if (!date) return ""

    try {
      let dateObj: Date

      if (date instanceof Date) {
        dateObj = date
      } else if (typeof date === "string") {
        if (date.includes("T")) {
          dateObj = new Date(date)
        } else if (date.includes("-")) {
          return date // Already in YYYY-MM-DD format
        } else {
          dateObj = new Date(date)
        }
      } else {
        dateObj = new Date(date)
      }

      if (isNaN(dateObj.getTime())) {
        return ""
      }

      const year = dateObj.getFullYear()
      const month = String(dateObj.getMonth() + 1).padStart(2, "0")
      const day = String(dateObj.getDate()).padStart(2, "0")

      return `${year}-${month}-${day}`
    } catch (error) {
      return ""
    }
  }

  toggleEditProfile(): void {
    this.isEditingProfile = !this.isEditingProfile
    if (!this.isEditingProfile) {
      this.populateForm()
    }
    this.clearMessages()
  }

  toggleEditDossierMedical(): void {
    this.isEditingDossierMedical = !this.isEditingDossierMedical
    if (!this.isEditingDossierMedical && this.hasDossierMedical) {
      this.populateDossierMedicalForm()
    }
    this.clearMessages()
  }

  saveProfile(): void {
    if (this.profileForm.valid && this.currentUser) {
      this.loading = true
      this.clearMessages()

      const formData = this.profileForm.value

      const updatedData: any = {
        nom: formData.nom?.trim() || "",
        prenom: formData.prenom?.trim() || "",
        telephone: formData.telephone?.trim() || "",
        niveau: formData.niveau || "",
        club: formData.club?.trim() || "",
        sexe: formData.sexe || "",
      }

      // Ajouter la date de naissance si elle existe
      if (formData.dateNaissance) {
        updatedData.dateNaissance = formData.dateNaissance
      }

      this.authService
        .updateUserInfo(updatedData)
        .pipe(
          catchError((error: any) => {
            this.errorMessage = "Erreur lors de la mise à jour du profil."
            console.error("Error updating profile:", error)
            return of(null)
          }),
          finalize(() => {
            this.loading = false
          }),
        )
        .subscribe((response: any) => {
          if (response) {
            this.currentUser = { ...this.currentUser, ...response.user }
            this.isEditingProfile = false
            this.successMessage = "Profil mis à jour avec succès!"
            setTimeout(() => this.clearMessages(), 3000)
          }
        })
    } else {
      this.errorMessage = "Veuillez corriger les erreurs dans le formulaire."
    }
  }

  saveDossierMedical(): void {
    if (this.dossierMedicalForm.valid && this.currentUser) {
      this.dossierMedicalLoading = true
      this.clearMessages()

      const dossierData: DossierMedical = {
        ...this.dossierMedicalForm.value,
        nageurId: this.currentUser.id,
      }

      const saveOperation =
        this.hasDossierMedical && this.dossierMedical?.id
          ? this.dossierMedicalService.updateDossierMedical(this.dossierMedical.id, dossierData)
          : this.dossierMedicalService.createDossierMedical(dossierData)

      saveOperation
        .pipe(
          catchError((error: any) => {
            this.errorMessage = "Erreur lors de la sauvegarde du dossier médical."
            console.error("Error saving dossier médical:", error)
            return of(null)
          }),
          finalize(() => {
            this.dossierMedicalLoading = false
          }),
        )
        .subscribe((response) => {
          if (response) {
            this.dossierMedical = response
            this.hasDossierMedical = true
            this.isEditingDossierMedical = false
            this.successMessage = this.hasDossierMedical
              ? "Dossier médical mis à jour avec succès!"
              : "Dossier médical créé avec succès!"
            setTimeout(() => this.clearMessages(), 3000)
          }
        })
    }
  }

  clearMessages(): void {
    this.errorMessage = ""
    this.successMessage = ""
    this.attendanceError = ""
  }

  logout(): void {
    this.authService.logout()
  }

  // Dossier médical helper methods
  isCertificatValide(): boolean {
    return this.dossierMedical ? this.dossierMedicalService.isCertificatValide(this.dossierMedical) : false
  }

  getJoursRestantsValidite(): number {
    return this.dossierMedical ? this.dossierMedicalService.getJoursRestantsValidite(this.dossierMedical) : 0
  }

  getCertificatStatus(): { class: string; text: string; icon: string } {
    if (!this.dossierMedical || !this.dossierMedical.validiteCertificat) {
      return { class: "badge-danger", text: "Aucun certificat", icon: "fas fa-times-circle" }
    }

    const joursRestants = this.getJoursRestantsValidite()

    if (joursRestants <= 0) {
      return { class: "badge-danger", text: "Expiré", icon: "fas fa-times-circle" }
    } else if (joursRestants <= 30) {
      return { class: "badge-warning", text: `Expire dans ${joursRestants} jours`, icon: "fas fa-exclamation-triangle" }
    } else {
      return { class: "badge-success", text: "Valide", icon: "fas fa-check-circle" }
    }
  }

  // Nouvelles méthodes pour poids et taille
  calculateIMC(): number {
    if (!this.dossierMedical?.poids || !this.dossierMedical?.taille) {
      return 0
    }
    return this.dossierMedicalService.calculateIMC(this.dossierMedical.poids, this.dossierMedical.taille)
  }

  getIMCInterpretation(): { category: string; color: string } {
    const imc = this.calculateIMC()
    return this.dossierMedicalService.getIMCInterpretation(imc)
  }

  private loadDossierMedical(): void {
    if (!this.currentUser?.id) return

    this.dossierMedicalLoading = true
    this.dossierMedicalService
      .getDossierMedicalByNageurId(this.currentUser.id)
      .pipe(
        catchError((error) => {
          console.error("Error loading dossier médical:", error)
          return of(null)
        }),
        finalize(() => {
          this.dossierMedicalLoading = false
        }),
      )
      .subscribe((dossier) => {
        this.dossierMedical = dossier
        this.hasDossierMedical = !!dossier
        if (dossier) {
          this.populateDossierMedicalForm()
        }
      })
  }

  private populateDossierMedicalForm(): void {
    if (this.dossierMedical) {
      this.dossierMedicalForm.patchValue({
        antecedents: this.dossierMedical.antecedents || "",
        groupeSanguin: this.dossierMedical.groupeSanguin || "",
        allergies: this.dossierMedical.allergies || "",
        medicaments: this.dossierMedical.medicaments || "",
        dateDernierCertificat: this.dossierMedical.dateDernierCertificat || "",
        validiteCertificat: this.dossierMedical.validiteCertificat || "",
        inaptitudes: this.dossierMedical.inaptitudes || "",
        contactUrgence: this.dossierMedical.contactUrgence || "",
        poids: this.dossierMedical.poids || "",
        taille: this.dossierMedical.taille || "",
      })
    }
  }
}
