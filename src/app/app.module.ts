import { ErrorHandler, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';

import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';
import { LandingPAgeComponent } from './components/landing-page/landing-page.component';
import { LoginComponent } from './components/login/login.component';
import { NewsItemComponent } from './components/news-item/news-item.component';
import { SignupComponent } from './components/signup/signup.component';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SwimmersPComponent } from './components/adminDashboard/swimmers-p/swimmers-p.component';
import { CoachPComponent } from './components/adminDashboard/coach-p/coach-p.component';
import { PoolPComponent } from './components/adminDashboard/pool-p/pool-p.component';
import { SessionPComponent } from './components/adminDashboard/session-p/session-p.component';
import { DashbordOverviewComponent } from './components/adminDashboard/dashbord-overview/dashbord-overview.component';
import { GroupsComponent } from './components/adminDashboard/groups/groups.component';
import { CancelledSessionsComponent } from './components/adminDashboard/cancelled-sessions/cancelled-sessions.component';
import { VerifyEmailComponent } from './components/verify-email/verify-email.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';



import { GoogleCallbackComponent } from './components/google-callback/google-callback.component';
import { RECAPTCHA_SETTINGS, RecaptchaFormsModule, RecaptchaModule, RecaptchaSettings } from 'ng-recaptcha';
import { AuthInterceptor } from './interceptors/auth-interceptor.interceptor';
import { AnalysisDashboardComponent } from './components/analysis-dashboard/analysis-dashboard.component';
import { RouterModule } from '@angular/router';
import { DashboardService } from './services/dashboard.service';
import { NageurDashboardComponent } from './components/nageur-dashboard/nageur-dashboard.component';
import { PlanningComponent } from './components/planning/planning.component';
import { CoachDashboardComponent } from './components/coach-dashboard/coach-dashboard.component';
import { AttendanceTabComponent } from './components/attendance-management/attendance-management.component';
import { PlanningTabComponent } from './components/planning-tab/planning-tab.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { DemandeEntraineurComponent } from './components/demande-entraineur/demande-entraineur.component';
import { VerifyEmailDemandeComponent } from './components/verify-email-demande/verify-email-demande.component';

import { AthletesComponent } from './components/scrapping/athletes/athletes.component';
import { ClubsComponent } from './components/scrapping/clubs/clubs.component';
import { CompetitionsComponent } from './components/scrapping/competitions/competitions.component';
import { DashboardComponent } from './components/scrapping/dashboard/dashboard.component';
import { ResultPagePlacementComponent } from './components/scrapping/result-page-placement/result-page-placement.component';
import { StatsComponent } from './components/adminDashboard/stats/stats.component';
import { NotFoundComponent } from './components/not-found/not-found.component';
import { DatePipe } from '@angular/common';
import { AvisComponent } from './components/adminDashboard/avis/avis.component';
import { ForumComponent } from './components/forum/forum.component';
import { QuestionDetailComponent } from './components/question-detail/question-detail.component';
import { PublicCalendarComponent } from './components/public-calendar/public-calendar.component';
import { ChatbotIframeComponent } from './components/chatbot-iframe/chatbot-iframe.component';



@NgModule({
  declarations: [
    AppComponent,
    NavbarComponent,
    FooterComponent,
    LandingPAgeComponent,
    LoginComponent,
    NewsItemComponent,
    SignupComponent,
    SwimmersPComponent,
    CoachPComponent,
    PoolPComponent,
    SessionPComponent,
    DashbordOverviewComponent,
    GroupsComponent,
    CancelledSessionsComponent,
    VerifyEmailComponent,
    ForgotPasswordComponent,
    ResetPasswordComponent,

    

    GoogleCallbackComponent,
    AnalysisDashboardComponent,
    NageurDashboardComponent,
    PlanningComponent,
    CoachDashboardComponent,
    AttendanceTabComponent,
    PlanningTabComponent,
    DemandeEntraineurComponent,
    VerifyEmailDemandeComponent,

    AthletesComponent,
    ClubsComponent,
    CompetitionsComponent,
    DashboardComponent,
    ResultPagePlacementComponent,
    StatsComponent,
    NotFoundComponent,
    AvisComponent,
    ForumComponent,
    QuestionDetailComponent,
    AttendanceTabComponent,
    PublicCalendarComponent,
    ChatbotIframeComponent

    
   


  ],
    exports: [AttendanceTabComponent], // 👈 Important

  imports: [
    BrowserModule,
    AppRoutingModule,HttpClientModule , ReactiveFormsModule , FormsModule,    RecaptchaModule,RouterModule,
    RecaptchaFormsModule,NgbModule
    
  ],
  providers: [DashboardService,
    DatePipe,
     { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    {
      provide: RECAPTCHA_SETTINGS,
      useValue: {
        siteKey: "6LdjqDErAAAAALF0a052pKZrlVCRM8bSSRlbtorT",
      } as RecaptchaSettings,
    },
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
