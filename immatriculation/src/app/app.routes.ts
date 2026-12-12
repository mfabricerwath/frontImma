import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login';
import { LayoutComponent } from './layout/layout'; // 👈 IMPORT DU LAYOUT
import { TravailleurComponent } from './travailleur/travailleur';
import { EmployeurComponent } from './employeur/employeur';
import { DashboardComponent } from './dashboard/dashboard';
import { authGuard } from './core/guards/auth.guard';
import { UsersList } from './users-list/users-list';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  // 1. Route publique (pas de barre de navigation)
  { path: 'login', component: LoginComponent },
  
  // 2. Routes protégées (AVEC barre de navigation via LayoutComponent)
  {
    path: '',
    component: LayoutComponent, // 👈 Le parent qui contient la barre
    canActivate: [authGuard],   // 👈 Protège TOUTES les routes enfants d'un coup
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'travailleur', component: TravailleurComponent },
      { path: 'employeur', component: EmployeurComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }, // Redirection si on tape juste '/'
      { path: 'users', component: UsersList,canActivate: [adminGuard] }// Protégé !
  
    ]
  },
  
  // 3. Redirection par défaut (si l'URL ne correspond à rien)
  { path: '**', redirectTo: '/login' }
];