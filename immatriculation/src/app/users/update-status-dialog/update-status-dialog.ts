import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { UserWrapper } from '../../core/services/user.service';

@Component({
  selector: 'app-update-status-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title>Modifier le statut</h2>
    <mat-dialog-content>
      <p>Voulez-vous vraiment changer le statut de <strong>{{ data.user.name }}</strong> ?</p>
      <p>Statut actuel : 
        <span [style.color]="data.user.status === 'true' ? '#059669' : '#dc2626'">
          {{ data.user.status === 'true' ? 'Actif' : 'Inactif' }}
        </span>
      </p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Annuler</button>
      <button mat-raised-button color="primary" (click)="onConfirm()">
        Confirmer le changement
      </button>
    </mat-dialog-actions>
  `
})
export class UpdateStatusDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<UpdateStatusDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { user: UserWrapper }
  ) {}

  onCancel(): void {
    this.dialogRef.close(false); // Renvoie false
  }

  onConfirm(): void {
    this.dialogRef.close(true); // Renvoie true pour valider
  }
}