import { Component, type OnInit, type OnDestroy, EventEmitter, Output } from "@angular/core"
import type { Seance } from "src/app/models/news-item/Seance.models"
import type { Attendance } from "src/app/models/news-item/attendance.model"
import type { Nageur } from "src/app/models/news-item/nageur.models"
import type { NageurDetails } from "src/app/models/news-item/nageurDetails.model"
import  { SeanceService } from "src/app/services/seance.service"
import  { NageurService } from "src/app/services/nageur.service"
import  { ActivatedRoute, Router } from "@angular/router"
import { Subscription } from "rxjs"

@Component({
  selector: "app-attendance-management",
  templateUrl: "./attendance-management.component.html",
  styleUrls: ["./attendance-management.component.css"],
})
export class AttendanceTabComponent implements OnInit, OnDestroy {
  // Données principales
  selectedSession = ""
  currentSeance: Seance | null = null
  nageurs: Nageur[] = []
  attendanceData: Attendance[] = []
@Output() backToPlanning = new EventEmitter<void>();

isChecked = false;

  // États de chargement
  loading = false
  dataLoading = false
  error: string | null = null

  // Modal properties
  showNageurModal = false
  selectedNageurDetails: NageurDetails | null = null
  loadingNageurDetails = false

  // Contrôle d'accès
  hasValidSession = false

  private subscriptions = new Subscription()

  constructor(
    private seanceService: SeanceService,
    private nageurService: NageurService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const sessionId = this.route.snapshot.paramMap.get("id")

    if (sessionId) {
      this.selectedSession = sessionId
      this.hasValidSession = true
      this.loadSessionData(sessionId)
    } else {
      // Pas d'ID de session, rediriger vers le dashboard
      this.redirectToDashboard()
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe()
  }

  /**
   * Redirige vers le dashboard avec l'onglet planning activé
   */
  redirectToDashboard(): void {
    console.log("Redirection vers le dashboard avec onglet planning") // Pour debug

    // Navigation vers le coach-dashboard avec l'onglet planning activé
    this.router.navigate(["/coach-dashboard"], {
      queryParams: { tab: "planning" },
    })
  }

  /**
   * Charge toutes les données pour la session sélectionnée
   */
  loadSessionData(sessionId: string): void {
    this.dataLoading = true
    this.error = null

    // Charger les détails de la séance
    this.subscriptions.add(
      this.seanceService.getSeanceById(+sessionId).subscribe({
        next: (seance) => {
          this.currentSeance = seance

          // Charger les présences existantes
          this.loadAttendanceData(sessionId)

          // Charger les nageurs selon le niveau de la séance
          const niveau = seance.niveau
          if (niveau) {
            this.loadNageursByNiveau(niveau)
          } else {
            this.dataLoading = false
          }
        },
        error: (err) => {
          console.error("Erreur chargement séance :", err)
          this.error = "Séance introuvable"
          this.dataLoading = false
          // Rediriger vers le dashboard après 2 secondes
          setTimeout(() => this.redirectToDashboard(), 2000)
        },
      }),
    )
  }

  /**
   * Charge les nageurs selon le niveau
   */
  loadNageursByNiveau(niveau: string): void {
    this.subscriptions.add(
      this.nageurService.getNageursByNiveau(niveau).subscribe({
        next: (nageurs) => {
          this.nageurs = nageurs
          this.initAttendanceData()
          this.dataLoading = false
        },
        error: (err) => {
          console.error("Erreur récupération nageurs :", err)
          this.error = "Erreur lors du chargement des nageurs"
          this.dataLoading = false
        },
      }),
    )
  }

  /**
   * Charge les données de présence existantes
   */
  loadAttendanceData(sessionId: string): void {
    this.subscriptions.add(
      this.seanceService.getAttendanceBySession(sessionId).subscribe({
        next: (attendanceData) => {
          this.attendanceData = attendanceData
        },
        error: (err) => {
          console.error("Erreur chargement présences :", err)
          // On continue même si pas de présences existantes
          this.attendanceData = []
        },
      }),
    )
  }

  /**
   * Initialise les données de présence avec les nageurs
   */
  initAttendanceData(): void {
    const existingMap = new Map<number, Attendance>(this.attendanceData.map((a) => [a.nageurId, a]))

    this.attendanceData = this.nageurs.map((nageur) => {
      const existingAttendance = existingMap.get(nageur.id)
      return existingAttendance || ({ nageurId: nageur.id, present: false } as Attendance)
    })
  }

  /**
   * Bascule la présence d'un nageur
   */
  toggleAttendance(nageurId: number): void {
    const attendance = this.attendanceData.find((a) => a.nageurId === nageurId)
    if (attendance) {
      attendance.present = !attendance.present
    }
  }

  /**
   * Sauvegarde les présences
   */
  saveAttendance(): void {
    if (!this.selectedSession) return

    this.loading = true
    const sessionId = +this.selectedSession
    const attendanceToSend = this.attendanceData.map((a) => ({
      nageurId: a.nageurId,
      isPresent: a.present,
    }))

    this.subscriptions.add(
      this.seanceService.saveAttendance(sessionId, attendanceToSend).subscribe({
        next: () => {
          this.loading = false
          alert("Présences enregistrées avec succès !")
        },
        error: (err) => {
          console.error("Erreur sauvegarde :", err)
          this.loading = false
          alert("Erreur lors de l'enregistrement des présences")
        },
      }),
    )
  }

  /**
   * Calcule les statistiques de présence
   */
  getSessionStats() {
    const total = this.attendanceData.length
    const present = this.attendanceData.filter((a) => a.present).length
    const absent = total - present
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0

    return { total, present, absent, percentage }
  }

  /**
   * Récupère un nageur par son ID
   */
  getNageur(nageurId: number): Nageur | undefined {
    return this.nageurs.find((n) => n.id === nageurId)
  }

  /**
   * Formate une date
   */
  formatDate(date: string | Date): string {
    if (!date) return "Non renseigné"
    return new Date(date).toLocaleDateString("fr-FR")
  }

  /**
   * Formate une heure
   */
  formatTime(date: string | Date): string {
    if (!date) return "Non renseigné"
    return new Date(date).toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  /**
   * RETOUR AU DASHBOARD AVEC ONGLET PLANNING ACTIVÉ
   * Version améliorée avec debug
   */


  goBackToPlanning(): void {
       
 console.log('Back to planning clicked');

    this.backToPlanning.emit();
  }

 /**

  goBackToPlanning(): void {
    console.log("Navigation vers le dashboard avec onglet planning") // Pour debug

    // Navigation vers le coach-dashboard avec l'onglet planning activé
    this.router
      .navigate(["/coach-dashboard"], {
        queryParams: { tab: "planning" },
      })
      .then((success) => {
        if (success) {
          console.log("Navigation réussie vers coach-dashboard")
        } else {
          console.error("Échec de la navigation")
        }
      })
  } */

  // === MÉTHODES MODAL ===

  /**
   * Ouvre le modal des détails d'un nageur
   */
  openNageurModal(nageurId: number): void {
    this.loadingNageurDetails = true
    this.showNageurModal = true

    this.subscriptions.add(
      this.nageurService.getNageurWithMedicalRecord(nageurId).subscribe({
        next: (details) => {
          this.selectedNageurDetails = details
          this.loadingNageurDetails = false
        },
        error: (err) => {
          console.error("Erreur chargement détails nageur :", err)
          this.loadingNageurDetails = false
          alert("Erreur lors du chargement des détails du nageur")
          this.closeNageurModal()
        },
      }),
    )
  }

  /**
   * Ferme le modal des détails
   */
  closeNageurModal(): void {
    this.showNageurModal = false
    this.selectedNageurDetails = null
  }

  /**
   * Télécharge le dossier médical
   */
  downloadMedicalRecord(): void {
    if (!this.selectedNageurDetails) return

    this.subscriptions.add(
      this.nageurService.downloadMedicalRecord(this.selectedNageurDetails.id).subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob)
          const link = document.createElement("a")
          link.href = url
          link.download = `dossier_medical_${this.selectedNageurDetails?.nom}_${this.selectedNageurDetails?.prenom}.pdf`
          link.click()
          window.URL.revokeObjectURL(url)
        },
        error: (err) => {
          console.error("Erreur téléchargement dossier médical :", err)
          alert("Erreur lors du téléchargement du dossier médical")
        },
      }),
    )
  }
}
