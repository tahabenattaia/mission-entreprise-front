import { Component,  OnInit } from "@angular/core"
import  { Router } from "@angular/router"
import  { Bassin } from "src/app/models/news-item/Bassin.models"
import  { Entraineur } from "src/app/models/news-item/entraineur.models"
import  { Seance, SeanceCreateDto } from "src/app/models/news-item/Seance.models"
import  { groupe } from "src/app/models/news-item/groupe.models"
import  { BassinService } from "src/app/services/bassin.service"
import  { EntraineurService } from "src/app/services/entraineur.service"
import  { SeanceService } from "src/app/services/seance.service"
import  { GroupeService } from "src/app/services/groupe.service"
import  { EmailService } from "src/app/services/email.service"

@Component({
  selector: "app-sessionp",
  templateUrl: "./session-p.component.html",
  styleUrls: ["./session-p.component.css"],
})
export class SessionPComponent implements OnInit {
  seances: Seance[] = []
  seancesFiltres: Seance[] = []
  searchTerm = ""

  entraineurs: Entraineur[] = []
  bassins: Bassin[] = []
  groupes: groupe[] = []

  showFormModal = false
  isEditing = false
  currentSeance: any = this.getEmptySeance()

  showDeleteModal = false
  seanceToDelete: number | null = null

  // Nouvelles propriétés pour l'envoi du planning
  showSendModal = false
  sendingPlanning = false

  constructor(
    private router: Router,
    private seanceService: SeanceService,
    private entraineurService: EntraineurService,
    private bassinService: BassinService,
    private groupeService: GroupeService,
    private emailService: EmailService,
  ) {}

  ngOnInit(): void {
    this.loadSeances()
    this.loadEntraineurs()
    this.loadBassins()
    this.loadGroupes()
  }

  goBack(): void {
    this.router.navigate(["/admin/dashboardO"])
  }

  getEmptySeance(): Seance {
    return {
      id: 0,
      titre: "",
      dateDebut: new Date(),
      dateFin: new Date(),
      description: "",
      capaciteMax: 0,
      estAnnulee: false,
      club: "",
      niveau: "",
      entraineur: undefined,
      bassin: undefined,
      groupe: undefined,
      couloirsReserves: [],
    }
  }

  getEmptySeanceWithIds(): any {
    return {
      id: 0,
      titre: "",
      dateDebut: new Date(),
      dateFin: new Date(),
      description: "",
      capaciteMax: 0,
      estAnnulee: false,
      club: "",
      niveau: "",
      entraineur: undefined,
      bassin: undefined,
      groupe: undefined,
      entraineurId: undefined,
      bassinId: undefined,
      groupeId: undefined,
      couloirsReserves: [],
    }
  }

  loadSeances(): void {
    this.seanceService.getSeances().subscribe({
      next: (data) => {
        this.seances = data
        this.seancesFiltres = [...data]
      },
      error: (err) => console.error("Erreur lors du chargement des séances :", err),
    })
  }

  loadEntraineurs(): void {
    this.entraineurService.getEntraineurs().subscribe({
      next: (data) => (this.entraineurs = data),
      error: (err) => console.error("Erreur lors du chargement des entraîneurs :", err),
    })
  }

  loadBassins(): void {
    this.bassinService.getBassins().subscribe({
      next: (data) => (this.bassins = data),
      error: (err) => console.error("Erreur lors du chargement des bassins :", err),
    })
  }

  loadGroupes(): void {
    this.groupeService.getgroupes().subscribe({
      next: (data) => (this.groupes = data),
      error: (err) => console.error("Erreur lors du chargement des groupes :", err),
    })
  }

  filterSeances(): void {
    this.seancesFiltres = this.seances.filter((seance) =>
      seance.titre.toLowerCase().includes(this.searchTerm.toLowerCase()),
    )
  }

  formatDateForInput(date: Date | string): string {
    const d = new Date(date)
    const pad = (n: number) => n.toString().padStart(2, "0")
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }

  openFormModal(seance?: Seance): void {
    if (seance && seance.id) {
      this.isEditing = true

      this.seanceService.getSeanceById(seance.id).subscribe({
        next: (data) => {
          this.currentSeance = {
            ...data,
            dateDebut: this.formatDateForInput(data.dateDebut),
            dateFin: this.formatDateForInput(data.dateFin),
            entraineurId: data.entraineur?.id,
            bassinId: data.bassin?.id,
            groupeId: data.groupe?.id,
          }
          this.showFormModal = true
        },
        error: (err) => {
          console.error("Erreur lors du chargement de la séance", err)
        },
      })
    } else {
      this.isEditing = false
      this.currentSeance = this.getEmptySeanceWithIds()
      this.showFormModal = true
    }
  }
compareById(option: any, value: any): boolean {
  return option && value && option.id === value.id;
}

  openAddModal(): void {
    this.openFormModal()
  }

  closeFormModal(): void {
    this.showFormModal = false
  }

  submitForm(): void {
    this.debugFormData()

    if (this.isEditing) {
      const updateData = {
        ...this.currentSeance,
        entraineurId: this.currentSeance.entraineur?.id || this.currentSeance.entraineurId,
        bassinId: this.currentSeance.bassin?.id || this.currentSeance.bassinId,
        groupeId: this.currentSeance.groupe?.id || this.currentSeance.groupeId,
      }

      this.seanceService.updateSeance(this.currentSeance.id, updateData).subscribe({
        next: () => {
          this.loadSeances()
          this.closeFormModal()
        },
        error: (err) => console.error("Erreur lors de la mise à jour :", err),
      })
    } else {
      const dto: SeanceCreateDto = {
        titre: this.currentSeance.titre,
        dateDebut: this.currentSeance.dateDebut,
        dateFin: this.currentSeance.dateFin,
        description: this.currentSeance.description,
        capaciteMax: this.currentSeance.capaciteMax,
        estAnnulee: this.currentSeance.estAnnulee,
        club: this.currentSeance.club,
        niveau: this.currentSeance.niveau,
        entraineurId: this.currentSeance.entraineur?.id || this.currentSeance.entraineurId,
        bassinId: this.currentSeance.bassin?.id || this.currentSeance.bassinId,
        groupeId: this.currentSeance.groupe?.id || this.currentSeance.groupeId,
        couloirsReserves: this.currentSeance.couloirsReserves || [],
      }

      console.log("Submitting DTO:", dto)

      this.seanceService.addSeance(dto).subscribe({
        next: () => {
          this.loadSeances()
          this.closeFormModal()
        },
        error: (err) => console.error("Erreur lors de l'ajout :", err),
      })
    }
  }

  openDeleteModal(seanceId: number): void {
    this.seanceToDelete = seanceId
    this.showDeleteModal = true
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false
    this.seanceToDelete = null
  }

  confirmDelete(): void {
    if (this.seanceToDelete !== null) {
      this.seanceService.deleteSeance(this.seanceToDelete).subscribe({
        next: () => {
          this.loadSeances()
          this.closeDeleteModal()
        },
        error: (err) => console.error("Erreur lors de la suppression :", err),
      })
    }
  }

  goToPlanning(): void {
    this.router.navigate(["/planning"])
  }

  getCouloirsDisponibles(): number[] {
    const bassinId = this.currentSeance.bassin?.id
    const bassin = this.bassins.find((b) => b.id === bassinId)
    if (!bassin) return []
    return Array.from({ length: bassin.nombreCouloirs }, (_, i) => i + 1)
  }

  toggleCouloir(numero: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked
    const index = this.currentSeance.couloirsReserves.indexOf(numero)
    if (checked && index === -1) {
      this.currentSeance.couloirsReserves.push(numero)
    } else if (!checked && index !== -1) {
      this.currentSeance.couloirsReserves.splice(index, 1)
    }
  }

  debugFormData(): void {
    console.log("Current Seance Data:", this.currentSeance)
    console.log("Entraineur:", this.currentSeance.entraineur)
    console.log("Bassin:", this.currentSeance.bassin)
    console.log("Groupe:", this.currentSeance.groupe)
    console.log("Entraineur ID:", this.currentSeance.entraineur?.id)
    console.log("Bassin ID:", this.currentSeance.bassin?.id)
    console.log("Groupe ID:", this.currentSeance.groupe?.id)
  }

  // Nouvelles méthodes pour l'envoi du planning
  sendPlanningToTrainers(): void {
    this.showSendModal = true
  }

  closeSendModal(): void {
    this.showSendModal = false
  }

  confirmSendPlanning(): void {
    this.sendingPlanning = true
    this.closeSendModal()

    this.emailService.sendPlanningToTrainers().subscribe({
      next: (response) => {
        this.sendingPlanning = false
        alert("Planning envoyé avec succès à tous les entraîneurs !")
      },
      error: (error) => {
        this.sendingPlanning = false
        console.error("Erreur lors de l'envoi du planning:", error)
        alert("Erreur lors de l'envoi du planning. Veuillez réessayer.")
      },
    })
  }
 

  isDateInvalid(): boolean {
  const debut = new Date(this.currentSeance.dateDebut);
  const fin = new Date(this.currentSeance.dateFin);
  if (!debut || !fin) return false;

  const sameDay = debut.toDateString() === fin.toDateString();
  const diffMs = fin.getTime() - debut.getTime();

  return !(sameDay && diffMs >= 30 * 60 * 1000); // 30 minutes
}

isCouloirSelectionValid(): boolean {
  return Array.isArray(this.currentSeance.couloirsReserves) &&
         this.currentSeance.couloirsReserves.length > 0;
}

}
