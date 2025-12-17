import { Component, type OnInit } from "@angular/core"
import  { AvisService } from "../../../services/avis.service"
import  { Avis } from "../../../models/news-item/avis.model"

@Component({
  selector: "app-avis",
  templateUrl: "./avis.component.html",
  styleUrls: ["./avis.component.css"],
})
export class AvisComponent implements OnInit {
  avis: Avis[] = []
  avisAffiches: Avis[] = []
  isLoading = true
  errorMessage = ""
  searchTerm = ""
  filtreStatut = "TOUS"

  // Pagination
  currentPage = 1
  itemsPerPage = 10
  totalPages = 0

  // Statistiques
  totalAvis = 0
  avisNouveaux = 0
  avisLus = 0
  avisArchives = 0

  constructor(private avisService: AvisService) {}

  ngOnInit(): void {
    this.chargerAvis()
  }

  chargerAvis(): void {
    this.isLoading = true
    this.errorMessage = ""

    this.avisService.getAllAvis().subscribe({
      next: (data) => {
        this.avis = data
        this.calculerStatistiques()
        this.appliquerFiltres()
        this.isLoading = false
      },
      error: (error) => {
        this.errorMessage = "Erreur lors du chargement des avis"
        this.isLoading = false
        console.error("Erreur:", error)
      },
    })
  }

  calculerStatistiques(): void {
    this.totalAvis = this.avis.length
    this.avisNouveaux = this.avis.filter((a) => a.statut === "NOUVEAU").length
    this.avisLus = this.avis.filter((a) => a.statut === "LU").length
    this.avisArchives = this.avis.filter((a) => a.statut === "ARCHIVE").length
  }

  appliquerFiltres(): void {
    let avisFiltres = [...this.avis]

    // Filtre par statut
    if (this.filtreStatut !== "TOUS") {
      avisFiltres = avisFiltres.filter((avis) => avis.statut === this.filtreStatut)
    }

    // Filtre par recherche
    if (this.searchTerm.trim()) {
      avisFiltres = avisFiltres.filter((avis) => avis.contenu.toLowerCase().includes(this.searchTerm.toLowerCase()))
    }

    // Pagination
    this.totalPages = Math.ceil(avisFiltres.length / this.itemsPerPage)
    const startIndex = (this.currentPage - 1) * this.itemsPerPage
    const endIndex = startIndex + this.itemsPerPage
    this.avisAffiches = avisFiltres.slice(startIndex, endIndex)
  }

  onSearchChange(): void {
    this.currentPage = 1
    this.appliquerFiltres()
  }

  onFiltreStatutChange(): void {
    this.currentPage = 1
    this.appliquerFiltres()
  }

  marquerCommeLu(avis: Avis): void {
    if (avis.id && avis.statut === "NOUVEAU") {
      this.avisService.marquerCommeLu(avis.id).subscribe({
        next: () => {
          avis.statut = "LU"
          this.calculerStatistiques()
          this.appliquerFiltres()
        },
        error: (error) => {
          console.error("Erreur lors du marquage comme lu:", error)
        },
      })
    }
  }

  archiverAvis(avis: Avis): void {
    if (avis.id && confirm("Êtes-vous sûr de vouloir archiver cet avis ?")) {
      this.avisService.archiverAvis(avis.id).subscribe({
        next: () => {
          avis.statut = "ARCHIVE"
          this.calculerStatistiques()
          this.appliquerFiltres()
        },
        error: (error) => {
          console.error("Erreur lors de l'archivage:", error)
        },
      })
    }
  }

  supprimerAvis(avis: Avis): void {
    if (avis.id && confirm("Êtes-vous sûr de vouloir supprimer définitivement cet avis ?")) {
      this.avisService.supprimerAvis(avis.id).subscribe({
        next: () => {
          this.chargerAvis() // Recharger la liste
        },
        error: (error) => {
          console.error("Erreur lors de la suppression:", error)
        },
      })
    }
  }

  changerPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page
      this.appliquerFiltres()
    }
  }

  getStatutBadgeClass(statut: string): string {
    switch (statut) {
      case "NOUVEAU":
        return "badge-new"
      case "LU":
        return "badge-read"
      case "ARCHIVE":
        return "badge-archived"
      default:
        return "badge-default"
    }
  }

  getStatutText(statut: string): string {
    switch (statut) {
      case "NOUVEAU":
        return "Nouveau"
      case "LU":
        return "Lu"
      case "ARCHIVE":
        return "Archivé"
      default:
        return statut
    }
  }

  rafraichir(): void {
    this.chargerAvis()
  }

  exporterAvis(): void {
    const csvContent = this.generateCSV()
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `avis-visiteurs-${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  private generateCSV(): string {
    const headers = ["ID", "Contenu", "Date de création", "Statut"]
    const csvRows = [headers.join(",")]

    this.avis.forEach((avis) => {
      const row = [avis.id, `"${avis.contenu.replace(/"/g, '""')}"`, this.formatDate(avis.dateCreation), avis.statut]
      csvRows.push(row.join(","))
    })

    return csvRows.join("\n")
  }

  private formatDate(dateString: string): string {
    try {
      return new Date(dateString).toLocaleDateString("fr-FR")
    } catch (error) {
      return dateString || "Date invalide"
    }
  }
}
