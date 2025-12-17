import { Component,  ElementRef, ViewChild,  OnInit,  AfterViewInit } from "@angular/core"
import {  FormBuilder,  FormGroup, Validators } from "@angular/forms"
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  DoughnutController,
  ArcElement,
  Legend,
  Tooltip,
  Filler,
} from "chart.js"
import  { DashboardService } from "src/app/services/dashboard.service"
import  { AuthentificationService, DemandeEntrainement } from "src/app/services/authentification.service"
import  { NgbModal } from "@ng-bootstrap/ng-bootstrap"

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  DoughnutController,
  ArcElement,
  Legend,
  Tooltip,
  Filler,
)

interface DashboardStats {
  totalSwimmers: number
  swimmersGrowth: number
  totalTrainers: number
  newTrainers: number
  totalBassins: number
  totalSessions: number
  newSessions: number
  totalGroups: number
  newGroups: number
  canceledSessions: number
  newCanceledSessions: number
}

interface Contact {
  id: number
  name: string
  message: string
  time: string
  isNew: boolean
}

@Component({
  selector: "app-dashbord-overview",
  templateUrl: "./dashbord-overview.component.html",
  styleUrls: ["./dashbord-overview.component.css"],
})
export class DashbordOverviewComponent implements OnInit, AfterViewInit {
  @ViewChild("attendanceChart") attendanceChartRef!: ElementRef<HTMLCanvasElement>
  @ViewChild("groupsChart") groupsChartRef!: ElementRef<HTMLCanvasElement>
  @ViewChild("demandeDetailsModal") demandeDetailsModal!: any
  @ViewChild("historyModal") historyModal!: any
  @ViewChild("licenceModal") licenceModal!: any

  attendanceChart!: Chart
  groupsChart!: Chart

  // Formulaire pour la création de licence
  licenceForm: FormGroup
  isCreatingLicence = false
  licenceSuccessMessage = ""
  licenceErrorMessage = ""

  dashboardStats: DashboardStats = {
    totalSwimmers: 0,
    swimmersGrowth: 0,
    totalTrainers: 0,
    newTrainers: 0,
    totalBassins: 0,
    totalSessions: 0,
    newSessions: 0,
    totalGroups: 0,
    newGroups: 0,
    canceledSessions: 0,
    newCanceledSessions: 0,
  }

  demandes: DemandeEntrainement[] = []
  historiqueDemandes: DemandeEntrainement[] = []
  selectedDemande: DemandeEntrainement | null = null
  isLoading = false
  errorMessage = ""

  contacts: Contact[] = [
    {
      id: 1,
      name: "Thomas Durand",
      message: "Bonjour, je suis entraîneur de natation et je souhaiterais rejoindre votre plateforme.",
      time: "Aujourd'hui, 10:25",
      isNew: true,
    },
    {
      id: 2,
      name: "Sophie Martin",
      message: "Bonjour, je suis une nageuse intéressée par vos cours pour adultes.",
      time: "Hier, 16:42",
      isNew: true,
    },
  ]

  constructor(
    private dashboardService: DashboardService,
    private authService: AuthentificationService,
    public modalService: NgbModal,
    private formBuilder: FormBuilder,
  ) {
    // Initialiser le formulaire de licence
    this.licenceForm = this.formBuilder.group({
      code: ["", [Validators.required, Validators.minLength(6), Validators.maxLength(20)]],
      email: ["", [Validators.required, Validators.email]],
    })
  }

  ngOnInit(): void {
    this.loadDashboardStats()
    this.loadDemandes()
    this.loadHistorique()
  }

  // Méthode pour ouvrir la modal de création de licence
  openLicenceModal(): void {
    this.licenceForm.reset()
    this.licenceSuccessMessage = ""
    this.licenceErrorMessage = ""
    this.modalService.open(this.licenceModal, { size: "md" })
  }

  // Méthode pour créer et envoyer le code de licence
  createLicenceCode(): void {
    if (this.licenceForm.valid) {
      this.isCreatingLicence = true
      this.licenceSuccessMessage = ""
      this.licenceErrorMessage = ""

      const licenceData = {
        code: this.licenceForm.get("code")?.value?.trim(),
        email: this.licenceForm.get("email")?.value?.trim(),
      }

      console.log("Création du code licence:", licenceData)

      this.authService.createLicenceCode(licenceData).subscribe({
        next: (response) => {
          console.log("Code licence créé avec succès:", response)
          this.licenceSuccessMessage = response.message || "Code de licence créé et envoyé avec succès!"
          this.isCreatingLicence = false

          // Fermer la modal après 2 secondes
          setTimeout(() => {
            this.modalService.dismissAll()
          }, 2000)
        },
        error: (error) => {
          console.error("Erreur lors de la création du code licence:", error)
          this.licenceErrorMessage = error.message || "Erreur lors de la création du code de licence"
          this.isCreatingLicence = false
        },
      })
    } else {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.licenceForm.controls).forEach((key) => {
        this.licenceForm.get(key)?.markAsTouched()
      })
    }
  }

  // Nouvelle méthode pour télécharger le CV
  downloadCV(demande: DemandeEntrainement): void {
    if (!demande.cv) {
      alert("Aucun CV disponible pour cette demande")
      return
    }

    try {
      // Convertir le base64 en blob
      const byteCharacters = atob(demande.cv.split(",")[1])
      const byteNumbers = new Array(byteCharacters.length)
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i)
      }
      const byteArray = new Uint8Array(byteNumbers)
      const blob = new Blob([byteArray], { type: "application/pdf" })

      // Créer un lien de téléchargement
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `CV_${demande.prenom}_${demande.nom}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Erreur lors du téléchargement du CV:", error)
      alert("Erreur lors du téléchargement du CV")
    }
  }

  // Nouvelle méthode pour télécharger la certification
  downloadCertification(demande: DemandeEntrainement): void {
    if (!demande.certification) {
      alert("Aucune certification disponible pour cette demande")
      return
    }

    try {
      // Vérifier si c'est un fichier base64 ou juste du texte
      if (demande.certification.startsWith("data:")) {
        // C'est un fichier base64
        const byteCharacters = atob(demande.certification.split(",")[1])
        const byteNumbers = new Array(byteCharacters.length)
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i)
        }
        const byteArray = new Uint8Array(byteNumbers)
        const blob = new Blob([byteArray], { type: "application/pdf" })

        // Créer un lien de téléchargement
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        link.download = `Certification_${demande.prenom}_${demande.nom}.pdf`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
      } else {
        // C'est juste du texte, afficher une alerte
        alert("La certification est au format texte : " + demande.certification)
      }
    } catch (error) {
      console.error("Erreur lors du téléchargement de la certification:", error)
      alert("Erreur lors du téléchargement de la certification")
    }
  }

  // Méthode pour vérifier si un fichier est disponible
  hasFile(fileData: string | null | undefined): boolean {
    return !!(fileData && fileData.startsWith("data:"))
  }

  // Méthode pour obtenir l'image par défaut
  getDefaultImage(): string {
    return "assets/images/default-avatar.png"
  }

  // Méthode pour obtenir l'image de profil avec fallback
  getProfileImage(demande: DemandeEntrainement): string {
    return demande.image || this.getDefaultImage()
  }

  loadHistorique(): void {
    this.authService.getDemandesByStatut("ACCEPTEE").subscribe({
      next: (demandesAcceptees: DemandeEntrainement[]) => {
        this.authService.getDemandesByStatut("REFUSEE").subscribe({
          next: (demandesRefusees: DemandeEntrainement[]) => {
            this.historiqueDemandes = [...demandesAcceptees, ...demandesRefusees].sort((a, b) => {
              const dateA = a.dateDemande ? new Date(a.dateDemande).getTime() : 0
              const dateB = b.dateDemande ? new Date(b.dateDemande).getTime() : 0
              return dateB - dateA
            })
          },
          error: (error: any) => {
            console.error("Erreur lors du chargement des demandes refusées:", error)
          },
        })
      },
      error: (error: any) => {
        console.error("Erreur lors du chargement des demandes acceptées:", error)
      },
    })
  }

  openDemandeDetails(demande: DemandeEntrainement): void {
    this.selectedDemande = demande
    this.modalService.open(this.demandeDetailsModal, { size: "lg" })
  }

  showHistory(): void {
    this.loadHistorique()
    this.modalService.open(this.historyModal, { size: "lg" })
  }

  loadDemandes(): void {
    this.isLoading = true
    this.authService.getDemandesByStatut("EN_ATTENTE").subscribe({
      next: (demandes: DemandeEntrainement[]) => {
        this.demandes = demandes
        this.isLoading = false
      },
      error: (error: any) => {
        this.errorMessage = "Erreur lors du chargement des demandes"
        this.isLoading = false
        console.error("Erreur:", error)
      },
    })
  }

  accepterDemande(demande: DemandeEntrainement): void {
    if (!demande) return

    if (confirm("Êtes-vous sûr de vouloir accepter cette demande ?")) {
      this.authService.accepterDemande(demande.id).subscribe({
        next: () => {
          this.modalService.dismissAll()
          this.loadDemandes()
          this.loadHistorique()
        },
        error: (error) => {
          console.error("Erreur lors de l'acceptation:", error)
          alert("Erreur lors de l'acceptation de la demande")
        },
      })
    }
  }

  refuserDemande(demande: DemandeEntrainement): void {
    if (!demande) return

    if (confirm("Êtes-vous sûr de vouloir refuser cette demande ?")) {
      this.authService.refuserDemande(demande.id).subscribe({
        next: () => {
          this.modalService.dismissAll()
          this.loadDemandes()
          this.loadHistorique()
        },
        error: (error) => {
          console.error("Erreur lors du refus:", error)
          alert("Erreur lors du refus de la demande")
        },
      })
    }
  }

  supprimerDemande(demande: DemandeEntrainement): void {
    if (!demande) return

    if (confirm("Êtes-vous sûr de vouloir supprimer cette demande ?")) {
      this.authService.deleteDemande(demande.id).subscribe({
        next: () => {
          this.modalService.dismissAll()
          this.loadDemandes()
        },
        error: (error) => {
          console.error("Erreur lors de la suppression:", error)
          alert("Erreur lors de la suppression de la demande")
        },
      })
    }
  }

  ngAfterViewInit(): void {
    this.initAttendanceChart()
    this.initGroupsChart()
  }

  loadDashboardStats(): void {
    this.dashboardService.getNageursCount().subscribe((count) => {
      this.dashboardStats.totalSwimmers = count
      this.dashboardStats.swimmersGrowth = Math.floor(count * 0.1)
    })

    this.dashboardService.getEntraineursCount().subscribe((count) => {
      this.dashboardStats.totalTrainers = count
      this.dashboardStats.newTrainers = Math.floor(count * 0.1)
    })

    this.dashboardService.getSeancesCount().subscribe((count) => {
      this.dashboardStats.totalSessions = count
      this.dashboardStats.newSessions = Math.floor(count * 0.1)
      this.dashboardStats.canceledSessions = Math.floor(count * 0.05)
      this.dashboardStats.newCanceledSessions = 1
    })

    this.dashboardService.getGroupesCount().subscribe((count) => {
      this.dashboardStats.totalGroups = count
      this.dashboardStats.newGroups = Math.floor(count * 0.1)
    })

    this.dashboardService.getBassinsCount().subscribe((count) => {
      this.dashboardStats.totalBassins = count
    })
  }

  initAttendanceChart(): void {
    const ctx = this.attendanceChartRef.nativeElement.getContext("2d")
    if (ctx) {
      this.attendanceChart = new Chart(ctx, {
        type: "line",
        data: {
          labels: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
          datasets: [
            {
              label: "Fréquentation",
              data: [65, 78, 52, 91, 86, 105, 59],
              backgroundColor: "rgba(0, 119, 204, 0.1)",
              borderColor: "rgba(0, 119, 204, 1)",
              borderWidth: 2,
              tension: 0.4,
              fill: true,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
          },
          scales: {
            y: { beginAtZero: true },
            x: {},
          },
        },
      })
    }
  }

  initGroupsChart(): void {
    const ctx = this.groupsChartRef.nativeElement.getContext("2d")
    if (ctx) {
      this.groupsChart = new Chart(ctx, {
        type: "doughnut",
        data: {
          labels: ["Kids", "Junior", "Teen", "Adult", "Competition"],
          datasets: [
            {
              data: [12, 8, 6, 4, 2],
              backgroundColor: [
                "rgba(0, 119, 204, 0.8)",
                "rgba(0, 51, 102, 0.8)",
                "rgba(102, 178, 255, 0.8)",
                "rgba(0, 153, 204, 0.8)",
                "rgba(51, 102, 153, 0.8)",
              ],
              borderColor: "#fff",
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                font: { size: 11 },
                usePointStyle: true,
              },
            },
          },
        },
      })
    }
  }

  refreshData(): void {
    this.loadDashboardStats()
    this.updateCharts()
  }

  updateCharts(): void {
    if (this.attendanceChart) {
      this.attendanceChart.data.datasets[0].data = [70, 75, 80, 90, 100, 95, 85]
      this.attendanceChart.update()
    }
  }

  exportData(): void {
    alert("Export en cours...")
  }

  replyToContact(contact: Contact): void {
    console.log("Répondre à", contact.name)
  }

  archiveContact(contact: Contact): void {
    this.contacts = this.contacts.filter((c) => c.id !== contact.id)
  }
}
