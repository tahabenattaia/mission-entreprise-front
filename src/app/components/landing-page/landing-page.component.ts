import { Component } from "@angular/core"
import  { NewsItem } from "src/app/models/news-item/news-item.model"
import  { NewsServiceService } from "src/app/services/news-service.service"
import  { AvisService } from "src/app/services/avis.service"

@Component({
  selector: "app-landing-page",
  templateUrl: "./landing-page.component.html",
  styleUrls: ["./landing-page.component.css"],
})
export class LandingPAgeComponent {
  newsItems: NewsItem[] = []
  loading = true
  error = false

  // Propriétés pour les avis
  avisContent = ""
  isSubmittingAvis = false
  avisSubmitted = false
  avisError = ""

  features = [
    {
      icon: "calendar",
      title: "Calendrier des Événements",
      description: "Accédez à tous les événements et compétitions de natation en Tunisie",
    },
    {
      icon: "users",
      title: "Gestion des Membres",
      description: "Gérez facilement les adhésions et les informations des membres",
    },
    {
      icon: "clipboard-check",
      title: "Résultats en Direct",
      description: "Suivez les résultats des compétitions en temps réel",
    },
    {
      icon: "chart-line",
      title: "Statistiques",
      description: "Analysez les performances des nageurs avec des outils avancés",
    },
  ]

  constructor(
    private newsService: NewsServiceService,
    private avisService: AvisService,
  ) {}

  ngOnInit(): void {
    this.loadNews()
  }

  activeTab = "planning"

  setActiveTab(tab: string): void {
    this.activeTab = tab
  }

  loadNews(): void {
    this.loading = true
    this.error = false

    this.newsService.getNews().subscribe({
      next: (data) => {
        this.newsItems = data
        this.loading = false
      },
      error: (err) => {
        console.error("Error fetching news:", err)
        this.error = true
        this.loading = false
      },
    })
  }

  // Méthode pour soumettre un avis
  onSubmitAvis(): void {
    if (!this.avisContent.trim()) {
      this.avisError = "Veuillez saisir votre avis avant de l'envoyer."
      return
    }

    if (this.avisContent.trim().length < 10) {
      this.avisError = "Votre avis doit contenir au moins 10 caractères."
      return
    }

    this.isSubmittingAvis = true
    this.avisError = ""

    this.avisService.creerAvis(this.avisContent).subscribe({
      next: (nouvelAvis) => {
        this.avisSubmitted = true
        this.avisContent = ""
        this.isSubmittingAvis = false

        // Masquer le message de succès après 5 secondes
        setTimeout(() => {
          this.avisSubmitted = false
        }, 5000)
      },
      error: (error) => {
        this.avisError = "Erreur lors de l'envoi de votre avis. Veuillez réessayer."
        this.isSubmittingAvis = false
        console.error("Erreur lors de l'envoi de l'avis:", error)
      },
    })
  }

  // Méthode pour réinitialiser le formulaire d'avis
  resetAvisForm(): void {
    this.avisContent = ""
    this.avisError = ""
    this.avisSubmitted = false
  }
}
