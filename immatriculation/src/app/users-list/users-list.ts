import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService, UserWrapper } from '../../app/core/services/user.service';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { UpdateStatusDialogComponent } from '../users/update-status-dialog/update-status-dialog';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatIconModule, MatButtonModule, MatCardModule, MatDialogModule],
  templateUrl: './users-list.html',
  styleUrl: './users-list.css'
})
export class UsersList implements OnInit {
  private userService = inject(UserService);
  private dialog = inject(MatDialog);

  users = signal<UserWrapper[]>([]);
  // 👇 N'oubliez pas que 'actions' doit être dans ce tableau (c'est le cas ici, parfait)
  displayedColumns: string[] = ['id', 'name', 'email', 'contactNumber', 'role', 'status', 'actions'];

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getAllUsers().subscribe({
      next: (data) => this.users.set(data),
      error: (err) => console.error('Erreur lors de la récupération des utilisateurs', err)
    });
  }

  openStatusDialog(user: UserWrapper) {
    const dialogRef = this.dialog.open(UpdateStatusDialogComponent, {
      width: '400px',
      data: { user: user }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        this.updateUserStatus(user);
      }
    });
  }

  updateUserStatus(user: UserWrapper) {
    // 1. On s'assure de bien lire le statut actuel (qu'il soit booléen ou texte)
    const currentStatusStr = String(user.status).toLowerCase(); // convertit true en "true"
    
    // 2. On détermine le nouveau statut
    const newStatus = currentStatusStr === 'true' ? 'false' : 'true'; 
    
    // 3. Appel API
    this.userService.updateStatus(user.id, newStatus).subscribe({
      next: () => {
        // ✅ MISE À JOUR DU SIGNAL
        this.users.update(currentUsers => {
          // On crée un nouveau tableau pour forcer Angular à détecter le changement
          return currentUsers.map(u => {
            if (u.id === user.id) {
              // On retourne un NOUVEL objet avec le statut mis à jour
              // (On s'assure que le statut est bien au format string pour l'affichage)
              return { ...u, status: newStatus }; 
            }
            return u;
          });
        });
        
        console.log(`✅ Succès : Le statut de ${user.name} est maintenant ${newStatus}`);
      },
      error: (err) => {
        console.error('❌ Erreur API', err);
      }
    });
  }

  editUser(user: UserWrapper) {
    console.log('Modifier l\'utilisateur :', user);
  }
}