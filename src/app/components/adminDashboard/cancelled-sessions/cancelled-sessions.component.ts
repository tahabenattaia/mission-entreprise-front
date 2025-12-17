import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { Seance } from "src/app/models/news-item/Seance.models";
import { SeanceService } from "src/app/services/seance.service";

@Component({
  selector: 'app-cancelled-sessions',
  templateUrl: './cancelled-sessions.component.html',
  styleUrls: ['./cancelled-sessions.component.css']
})
export class CancelledSessionsComponent implements OnInit {

  cancelledSessions: Seance[] = [];

  constructor(
    private router: Router,
    private seanceService: SeanceService
  ) { }

  ngOnInit(): void {
    // Appel au service pour récupérer les séances annulées
    this.seanceService.getCancelledSeances().subscribe({
      next: (data: Seance[]) => {
        this.cancelledSessions = data;
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des séances annulées', error);
      }
    });
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  goBack(): void {
    this.router.navigate(['/admin/dashboardO']);
  }
}