import { Component, HostListener, type OnInit, type OnDestroy } from "@angular/core"
import { Router } from "@angular/router"
import { AuthentificationService, User } from "src/app/services/authentification.service"
import { NotificationService } from "src/app/services/notification.service"
import { Subscription, interval } from "rxjs"

interface Notification {
  id?: number
  titre: string
  message: string
  lue: boolean
  dateCreation: Date
  lien?: string
}

@Component({
  selector: "app-navbar",
  templateUrl: "./navbar.component.html",
  styleUrls: ["./navbar.component.css"],
})
export class NavbarComponent implements OnInit, OnDestroy {
  isMenuOpen = false
  isNotificationMenuOpen = false
  user: User | null = null
  notifications: Notification[] = []
  nombreNotificationsNonLues = 0

  private subscriptions: Subscription[] = []

  constructor(
    public authService: AuthentificationService,
    private router: Router,
    private notificationService: NotificationService,
  ) {}

  ngOnInit() {
    // S'abonner aux changements d'utilisateur
    this.subscriptions.push(
      this.authService.currentUser$.subscribe((user) => {
        this.user = user
        // if (user) {
        //   this.chargerNotifications()
        //   this.demarrerPollingNotifications()
        // }
      }),
    )
  }

  ngOnDestroy() {
    this.subscriptions.forEach((sub) => sub.unsubscribe())
  }

  // private chargerNotifications() {
  //   if (!this.user?.id) return

  //   this.subscriptions.push(
  //     this.notificationService.getUnreadNotifications().subscribe({
  //       next: (notifications) => {
  //         this.notifications = notifications
  //         this.nombreNotificationsNonLues = notifications.filter((n) => !n.lue).length
  //       },
  //       error: (error) => {
  //         console.error("Erreur lors du chargement des notifications:", error)
  //       },
  //     }),
  //   )
  // }

  // private demarrerPollingNotifications() {
  //   // Vérifier les nouvelles notifications toutes les 30 secondes
  //   this.subscriptions.push(
  //     interval(30000).subscribe(() => {
  //       if (this.user?.id) {
  //         this.chargerNotifications()
  //       }
  //     }),
  //   )
  // }

  // toggleNotifications() {
  //   this.isNotificationMenuOpen = !this.isNotificationMenuOpen
  //   if (this.isMenuOpen) {
  //     this.isMenuOpen = false
  //   }
  // }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen
    if (this.isNotificationMenuOpen) {
      this.isNotificationMenuOpen = false
    }
  }

  isLoggedIn(): boolean {
    return !!this.user
  }

  goToDshaboard() {
    this.router.navigate(["/admin/dashboard-overview"])
    this.isMenuOpen = false
  }

  logout(event?: Event) {
    if (event) event.stopPropagation()
    this.authService.logout()
    this.isMenuOpen = false
    this.isNotificationMenuOpen = false
  }

  goToAccountSettings(event: Event) {
    event.stopPropagation()
    this.router.navigate(["/"])
    this.isMenuOpen = false
  }

  // marquerCommeLue(notificationId: number, event: Event) {
  //   event.stopPropagation()

  //   this.subscriptions.push(
  //     this.notificationService.markAsRead(notificationId).subscribe({
  //       next: () => {
  //         // Mettre à jour localement
  //         const notification = this.notifications.find((n) => n.id === notificationId)
  //         if (notification) {
  //           notification.lue = true
  //           this.nombreNotificationsNonLues = this.notifications.filter((n) => !n.lue).length
  //         }
  //       },
  //       error: (error) => {
  //         console.error("Erreur lors du marquage de la notification:", error)
  //       },
  //     }),
  //   )
  // }

  // marquerToutesCommeLues(event: Event) {
  //   event.stopPropagation()

  //   if (!this.user?.id) return

  //   this.subscriptions.push(
  //     this.notificationService.markAllAsRead().subscribe({
  //       next: () => {
  //         // Mettre à jour localement
  //         this.notifications.forEach((n) => (n.lue = true))
  //         this.nombreNotificationsNonLues = 0
  //       },
  //       error: (error) => {
  //         console.error("Erreur lors du marquage des notifications:", error)
  //       },
  //     }),
  //   )
  // }

  // gererClicNotification(notification: Notification, event: Event) {
  //   event.stopPropagation()

  //   // Marquer comme lue si pas encore lue
  //   if (!notification.lue && notification.id) {
  //     this.marquerCommeLue(notification.id, event)
  //   }

  //   // Naviguer vers le lien si disponible
  //   if (notification.lien) {
  //     this.router.navigate([notification.lien])
  //     this.isNotificationMenuOpen = false
  //   }
  // }

  // getTimeAgo(date: Date | string): string {
  //   if (!date) return ""

  //   const now = new Date()
  //   const notificationDate = new Date(date)
  //   const diffInSeconds = Math.floor((now.getTime() - notificationDate.getTime()) / 1000)

  //   if (diffInSeconds < 60) {
  //     return "À l'instant"
  //   } else if (diffInSeconds < 3600) {
  //     const minutes = Math.floor(diffInSeconds / 60)
  //     return `Il y a ${minutes} minute${minutes > 1 ? "s" : ""}`
  //   } else if (diffInSeconds < 86400) {
  //     const hours = Math.floor(diffInSeconds / 3600)
  //     return `Il y a ${hours} heure${hours > 1 ? "s" : ""}`
  //   } else {
  //     const days = Math.floor(diffInSeconds / 86400)
  //     return `Il y a ${days} jour${days > 1 ? "s" : ""}`
  //   }
  // }

  // Fermer les menus si on clique ailleurs
  @HostListener("document:click", ["$event"])
  onClickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement
    if (!target.closest(".user-menu")) {
      this.isMenuOpen = false
    }
    if (!target.closest(".notification-container")) {
      this.isNotificationMenuOpen = false
    }
  }
}
