import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from "@angular/core"
import { StatistiquesService, StatisticsData } from "../../../services/statistiques.service"

declare var google: any
declare var jsPDF: any
declare var html2canvas: any

@Component({
  selector: "app-stats",
  templateUrl: "./stats.component.html",
  styleUrls: ["./stats.component.css"],
})
export class StatsComponent implements OnInit, AfterViewInit {
  @ViewChild("attendanceChart", { static: false }) attendanceChartRef!: ElementRef<HTMLDivElement>
  @ViewChild("sessionsByLevelChart", { static: false }) sessionsByLevelChartRef!: ElementRef<HTMLDivElement>
  @ViewChild("swimmersGrowthChart", { static: false }) swimmersGrowthChartRef!: ElementRef<HTMLDivElement>
  @ViewChild("poolUsageChart", { static: false }) poolUsageChartRef!: ElementRef<HTMLDivElement>
  @ViewChild("trainerPerformanceChart", { static: false }) trainerPerformanceChartRef!: ElementRef<HTMLDivElement>
  @ViewChild("ageDistributionChart", { static: false }) ageDistributionChartRef!: ElementRef<HTMLDivElement>
  @ViewChild("cancellationsChart", { static: false }) cancellationsChartRef!: ElementRef<HTMLDivElement>

  statisticsData: StatisticsData | null = null
  isLoading = true
  errorMessage = ""
  googleChartsLoaded = false
  charts: { [key: string]: any } = {}

  constructor(private statisticsService: StatistiquesService) {}

  ngOnInit(): void {
    this.loadGoogleCharts()
  }

  ngAfterViewInit(): void {
    // Les graphiques seront initialisés après le chargement de Google Charts et des données
    if (this.googleChartsLoaded && this.statisticsData) {
      setTimeout(() => {
        this.drawCharts()
      }, 100)
    }
  }

  loadGoogleCharts(): void {
    // Vérifier si Google Charts est déjà chargé
    if (this.isGoogleChartsLoaded()) {
      this.googleChartsLoaded = true
      this.loadStatisticsData()
      return
    }

    // Charger Google Charts si pas déjà chargé
    const script = document.createElement("script")
    script.src = "https://www.gstatic.com/charts/loader.js"
    script.onload = () => {
      // Charger les packages nécessaires
      google.charts.load("current", {
        packages: ["corechart", "bar", "line", "controls"],
      })

      // Attendre que Google Charts soit complètement chargé
      google.charts.setOnLoadCallback(() => {
        this.googleChartsLoaded = true
        this.loadStatisticsData()
      })
    }

    script.onerror = () => {
      this.errorMessage = "Erreur lors du chargement de Google Charts"
      this.isLoading = false
    }

    document.head.appendChild(script)
  }

  isGoogleChartsLoaded(): boolean {
    return (
      typeof google !== "undefined" && google.charts && google.visualization && google.visualization.arrayToDataTable
    )
  }

  loadStatisticsData(): void {
    if (!this.googleChartsLoaded) {
      console.warn("Google Charts n'est pas encore chargé")
      return
    }

    this.statisticsService.getAllStatistics().subscribe({
      next: (data: StatisticsData) => {
        console.log("Données reçues:", data)
        this.statisticsData = data
        this.isLoading = false
        // Attendre que la vue soit mise à jour
        setTimeout(() => {
          this.drawCharts()
        }, 200)
      },
      error: (error) => {
        this.errorMessage = "Erreur lors du chargement des statistiques"
        this.isLoading = false
        console.error("Erreur:", error)
      },
    })
  }

  drawCharts(): void {
    if (!this.statisticsData || !this.googleChartsLoaded) {
      console.warn("Données ou Google Charts non disponibles")
      return
    }

    console.log("Début du dessin des graphiques")

    try {
      this.drawAttendanceChart()
      this.drawSessionsByLevelChart()
      this.drawSwimmersGrowthChart()
      this.drawPoolUsageChart()
      this.drawTrainerPerformanceChart()
      this.drawAgeDistributionChart()
      this.drawCancellationsChart()
    } catch (error) {
      console.error("Erreur lors du dessin des graphiques:", error)
      this.errorMessage = "Erreur lors de l'affichage des graphiques"
    }
  }

  drawAttendanceChart(): void {
    if (!this.isGoogleChartsLoaded() || !this.statisticsData?.attendanceByMonth || !this.attendanceChartRef) {
      console.warn("Conditions non remplies pour drawAttendanceChart")
      return
    }

    try {
      const data = google.visualization.arrayToDataTable([
        ["Mois", "Présences"],
        ...this.statisticsData.attendanceByMonth.map((item) => [String(item.month), Number(item.attendance) || 0]),
      ])

      const options = {
        title: "Évolution des présences par mois",
        titleTextStyle: { color: "#dc2626", fontSize: 16, bold: true },
        hAxis: { title: "Mois", titleTextStyle: { color: "#374151" } },
        vAxis: { title: "Nombre de présences", titleTextStyle: { color: "#374151" } },
        colors: ["#dc2626"],
        backgroundColor: "transparent",
        chartArea: { width: "80%", height: "70%" },
        legend: { position: "none" },
      }

      const chart = new google.visualization.LineChart(this.attendanceChartRef.nativeElement)
      this.charts["attendanceChart"] = chart
      chart.draw(data, options)
      console.log("Graphique des présences dessiné")
    } catch (error) {
      console.error("Erreur dans drawAttendanceChart:", error)
    }
  }

  drawSessionsByLevelChart(): void {
    if (!this.isGoogleChartsLoaded() || !this.statisticsData?.sessionsByLevel || !this.sessionsByLevelChartRef) {
      return
    }

    try {
      const cleanData = this.statisticsData.sessionsByLevel
        .filter((item) => item.level && (item.count || item.count === 0))
        .map((item) => [String(item.level), Number(item.count) || 0])

      if (cleanData.length === 0) {
        console.warn("Aucune donnée valide pour sessionsByLevelChart")
        return
      }

      const data = google.visualization.arrayToDataTable([["Niveau", "Nombre de séances"], ...cleanData])

      const options = {
        title: "Répartition des séances par niveau",
        titleTextStyle: { color: "#dc2626", fontSize: 16, bold: true },
        colors: ["#dc2626", "#fbbf24", "#374151", "#ef4444", "#f59e0b"],
        backgroundColor: "transparent",
        chartArea: { width: "80%", height: "70%" },
        legend: { position: "bottom" },
      }

      const chart = new google.visualization.PieChart(this.sessionsByLevelChartRef.nativeElement)
      this.charts["sessionsByLevelChart"] = chart
      chart.draw(data, options)
    } catch (error) {
      console.error("Erreur dans drawSessionsByLevelChart:", error)
    }
  }

  drawSwimmersGrowthChart(): void {
    if (!this.isGoogleChartsLoaded() || !this.statisticsData?.swimmersGrowth || !this.swimmersGrowthChartRef) {
      return
    }

    try {
      const data = google.visualization.arrayToDataTable([
        ["Mois", "Nombre de nageurs"],
        ...this.statisticsData.swimmersGrowth.map((item) => [String(item.month), Number(item.swimmers) || 0]),
      ])

      const options = {
        title: "Croissance du nombre de nageurs",
        titleTextStyle: { color: "#dc2626", fontSize: 16, bold: true },
        hAxis: { title: "Mois", titleTextStyle: { color: "#374151" } },
        vAxis: { title: "Nombre de nageurs", titleTextStyle: { color: "#374151" } },
        colors: ["#fbbf24"],
        backgroundColor: "transparent",
        chartArea: { width: "80%", height: "70%" },
        legend: { position: "none" },
        curveType: "function",
      }

      const chart = new google.visualization.LineChart(this.swimmersGrowthChartRef.nativeElement)
      this.charts["swimmersGrowthChart"] = chart
      chart.draw(data, options)
    } catch (error) {
      console.error("Erreur dans drawSwimmersGrowthChart:", error)
    }
  }

  drawPoolUsageChart(): void {
    if (!this.isGoogleChartsLoaded() || !this.statisticsData?.poolUsage || !this.poolUsageChartRef) {
      return
    }

    try {
      const cleanData = this.statisticsData.poolUsage
        .filter((item) => item.pool && (item.usage || item.usage === 0))
        .map((item) => [String(item.pool), Number(item.usage) || 0])

      if (cleanData.length === 0) {
        console.warn("Aucune donnée valide pour poolUsageChart")
        return
      }

      const data = google.visualization.arrayToDataTable([["Bassin", "Taux d'utilisation (%)"], ...cleanData])

      const options = {
        title: "Taux d'utilisation des bassins",
        titleTextStyle: { color: "#dc2626", fontSize: 16, bold: true },
        hAxis: { title: "Taux d'utilisation (%)", titleTextStyle: { color: "#374151" } },
        vAxis: { title: "Bassins", titleTextStyle: { color: "#374151" } },
        colors: ["#374151"],
        backgroundColor: "transparent",
        chartArea: { width: "70%", height: "70%" },
        legend: { position: "none" },
      }

      const chart = new google.visualization.BarChart(this.poolUsageChartRef.nativeElement)
      this.charts["poolUsageChart"] = chart
      chart.draw(data, options)
    } catch (error) {
      console.error("Erreur dans drawPoolUsageChart:", error)
    }
  }

  drawTrainerPerformanceChart(): void {
    if (!this.isGoogleChartsLoaded() || !this.statisticsData?.trainerPerformance || !this.trainerPerformanceChartRef) {
      return
    }

    try {
      const cleanData = this.statisticsData.trainerPerformance
        .filter((item) => item.trainer && (item.sessions || item.sessions === 0))
        .map((item) => [String(item.trainer), Number(item.sessions) || 0])

      if (cleanData.length === 0) {
        console.warn("Aucune donnée valide pour trainerPerformanceChart")
        return
      }

      const data = google.visualization.arrayToDataTable([["Entraîneur", "Nombre de séances"], ...cleanData])

      const options = {
        title: "Performance des entraîneurs",
        titleTextStyle: { color: "#dc2626", fontSize: 16, bold: true },
        hAxis: { title: "Nombre de séances", titleTextStyle: { color: "#374151" } },
        vAxis: { title: "Entraîneurs", titleTextStyle: { color: "#374151" } },
        colors: ["#dc2626"],
        backgroundColor: "transparent",
        chartArea: { width: "70%", height: "70%" },
        legend: { position: "none" },
      }

      const chart = new google.visualization.BarChart(this.trainerPerformanceChartRef.nativeElement)
      this.charts["trainerPerformanceChart"] = chart
      chart.draw(data, options)
    } catch (error) {
      console.error("Erreur dans drawTrainerPerformanceChart:", error)
    }
  }

  drawAgeDistributionChart(): void {
    if (!this.isGoogleChartsLoaded() || !this.statisticsData?.ageDistribution || !this.ageDistributionChartRef) {
      return
    }

    try {
      const data = google.visualization.arrayToDataTable([
        ["Tranche d'âge", "Nombre de nageurs"],
        ...this.statisticsData.ageDistribution.map((item) => [String(item.ageGroup), Number(item.count) || 0]),
      ])

      const options = {
        title: "Répartition par tranche d'âge",
        titleTextStyle: { color: "#dc2626", fontSize: 16, bold: true },
        hAxis: { title: "Tranche d'âge", titleTextStyle: { color: "#374151" } },
        vAxis: { title: "Nombre de nageurs", titleTextStyle: { color: "#374151" } },
        colors: ["#fbbf24"],
        backgroundColor: "transparent",
        chartArea: { width: "80%", height: "70%" },
        legend: { position: "none" },
      }

      const chart = new google.visualization.ColumnChart(this.ageDistributionChartRef.nativeElement)
      this.charts["ageDistributionChart"] = chart
      chart.draw(data, options)
    } catch (error) {
      console.error("Erreur dans drawAgeDistributionChart:", error)
    }
  }

  drawCancellationsChart(): void {
    if (!this.isGoogleChartsLoaded() || !this.statisticsData?.sessionCancellations || !this.cancellationsChartRef) {
      return
    }

    try {
      const data = google.visualization.arrayToDataTable([
        ["Mois", "Séances annulées", "Total séances"],
        ...this.statisticsData.sessionCancellations.map((item) => [
          String(item.month),
          Number(item.cancelled) || 0,
          Number(item.total) || 0,
        ]),
      ])

      const options = {
        title: "Évolution des annulations de séances",
        titleTextStyle: { color: "#dc2626", fontSize: 16, bold: true },
        hAxis: { title: "Mois", titleTextStyle: { color: "#374151" } },
        vAxis: { title: "Nombre de séances", titleTextStyle: { color: "#374151" } },
        colors: ["#dc2626", "#374151"],
        backgroundColor: "transparent",
        chartArea: { width: "80%", height: "70%" },
        legend: { position: "bottom" },
      }

      const chart = new google.visualization.ComboChart(this.cancellationsChartRef.nativeElement)
      this.charts["cancellationsChart"] = chart
      chart.draw(data, options)
    } catch (error) {
      console.error("Erreur dans drawCancellationsChart:", error)
    }
  }

  refreshStatistics(): void {
    if (!this.googleChartsLoaded) {
      this.loadGoogleCharts()
      return
    }

    this.isLoading = true
    this.errorMessage = ""
    this.loadStatisticsData()
  }

  exportStatistics(): void {
    this.exportAsPDF()
  }

  exportAsPDF(): void {
    if (!this.statisticsData) {
      alert("Aucune donnée à exporter")
      return
    }

    // Vérifier que jsPDF est disponible
    if (typeof jsPDF === "undefined") {
      this.loadPDFLibraries().then(() => {
        this.generatePDF()
      })
    } else {
      this.generatePDF()
    }
  }

  private loadPDFLibraries(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Charger jsPDF
      const jsPDFScript = document.createElement("script")
      jsPDFScript.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"
      jsPDFScript.onload = () => {
        // Charger html2canvas
        const html2canvasScript = document.createElement("script")
        html2canvasScript.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"
        html2canvasScript.onload = () => resolve()
        html2canvasScript.onerror = () => reject("Erreur lors du chargement de html2canvas")
        document.head.appendChild(html2canvasScript)
      }
      jsPDFScript.onerror = () => reject("Erreur lors du chargement de jsPDF")
      document.head.appendChild(jsPDFScript)
    })
  }

  private async generatePDF(): Promise<void> {
    try {
      const { jsPDF } = (window as any).jspdf
      const pdf = new jsPDF("p", "mm", "a4")

      // Titre du document
      pdf.setFontSize(20)
      pdf.setTextColor(220, 38, 38) // Rouge
      pdf.text("Rapport de Statistiques - Centre de Natation", 20, 20)

      // Date du rapport
      pdf.setFontSize(12)
      pdf.setTextColor(0, 0, 0)
      pdf.text(`Date du rapport: ${new Date().toLocaleDateString("fr-FR")}`, 20, 30)

      let yPosition = 50

      // Résumé des statistiques
      if (this.statisticsData) {
        pdf.setFontSize(16)
        pdf.setTextColor(220, 38, 38)
        pdf.text("Résumé Exécutif", 20, yPosition)
        yPosition += 10

        pdf.setFontSize(11)
        pdf.setTextColor(0, 0, 0)

        const totalNageurs =
          this.statisticsData.swimmersGrowth[this.statisticsData.swimmersGrowth.length - 1]?.swimmers || 0
        const totalSeances = this.statisticsData.sessionsByLevel.reduce((sum, item) => sum + Number(item.count), 0)
        const totalEntraineurs = this.statisticsData.trainerPerformance.length
        const tauxAnnulation = this.calculateAverageCancellationRate()

        pdf.text(`• Nombre total de nageurs: ${totalNageurs}`, 25, yPosition)
        yPosition += 7
        pdf.text(`• Nombre total de séances: ${totalSeances}`, 25, yPosition)
        yPosition += 7
        pdf.text(`• Nombre d'entraîneurs actifs: ${totalEntraineurs}`, 25, yPosition)
        yPosition += 7
        pdf.text(`• Taux d'annulation moyen: ${tauxAnnulation}%`, 25, yPosition)
        yPosition += 15
      }

      // Capturer et ajouter les graphiques
      const chartRefs = [
        this.attendanceChartRef,
        this.sessionsByLevelChartRef,
        this.swimmersGrowthChartRef,
        this.poolUsageChartRef,
        this.trainerPerformanceChartRef,
        this.ageDistributionChartRef,
      ]

      for (let i = 0; i < chartRefs.length; i++) {
        const chartRef = chartRefs[i]
        if (chartRef && chartRef.nativeElement && yPosition < 250) {
          try {
            const canvas = await html2canvas(chartRef.nativeElement, {
              backgroundColor: "#ffffff",
              scale: 1,
              width: 400,
              height: 300,
            })

            const imgData = canvas.toDataURL("image/png")
            const imgWidth = 160
            const imgHeight = (canvas.height * imgWidth) / canvas.width

            if (yPosition + imgHeight > 270) {
              pdf.addPage()
              yPosition = 20
            }

            pdf.addImage(imgData, "PNG", 25, yPosition, imgWidth, imgHeight)
            yPosition += imgHeight + 10
          } catch (error) {
            console.error(`Erreur lors de la capture du graphique ${i}:`, error)
          }
        }

        // Nouvelle page si nécessaire
        if (i < chartRefs.length - 1 && yPosition > 200) {
          pdf.addPage()
          yPosition = 20
        }
      }

      // Sauvegarder le PDF
      const fileName = `rapport-statistiques-natation-${new Date().toISOString().split("T")[0]}.pdf`
      pdf.save(fileName)

      alert("Rapport PDF généré avec succès !")
    } catch (error) {
      console.error("Erreur lors de la génération du PDF:", error)
      alert("Erreur lors de la génération du PDF")
    }
  }

  calculateAverageCancellationRate(): number {
    if (!this.statisticsData?.sessionCancellations) return 0

    const totalCancelled = this.statisticsData.sessionCancellations.reduce(
      (sum, item) => sum + Number(item.cancelled),
      0,
    )
    const totalSessions = this.statisticsData.sessionCancellations.reduce((sum, item) => sum + Number(item.total), 0)

    return totalSessions > 0 ? Math.round((totalCancelled / totalSessions) * 100 * 100) / 100 : 0
  }

  // Méthode pour exporter un graphique spécifique
  exportSingleChart(chartName: string): void {
    if (!this.charts[chartName]) {
      alert("Graphique non trouvé")
      return
    }

    try {
      const chart = this.charts[chartName]
      const imageURI = chart.getImageURI()

      const link = document.createElement("a")
      link.href = imageURI
      link.download = `${chartName}-${new Date().toISOString().split("T")[0]}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      alert(`Graphique ${chartName} exporté avec succès !`)
    } catch (error) {
      console.error("Erreur lors de l'export du graphique:", error)
      alert("Erreur lors de l'export du graphique")
    }
  }
}
