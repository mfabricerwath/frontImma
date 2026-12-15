import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router'; // <-- AJOUTER
import { MatToolbarModule } from '@angular/material/toolbar'; // <-- AJOUTER
import { MatIconModule } from '@angular/material/icon'; // <-- AJOUTER
import { MatButtonModule } from '@angular/material/button'; // <-- AJOUTER
import { AuthService } from '../core/services/auth.service';
import { HttpClient } from '@angular/common/http';
@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,        // <-- AJOUTER
    MatToolbarModule,    // <-- AJOUTER
    MatIconModule,       // <-- AJOUTER
    MatButtonModule      // <-- AJOUTER
  ],
  templateUrl: './layout.html',
  styleUrls: ['./layout.css']
})
export class LayoutComponent {
  // ...

public authService: AuthService = inject(AuthService);  
 private http = inject(HttpClient);
ngOnInit() {
    console.log('=== TEST WHOAMI ===');
    this.http.get('http://localhost:8083/api/whoami').subscribe({
      next: (r) => console.log('WHOAMI =', r),
      error: (e) => console.error('ERREUR =', e)
    });
  }

logout() {
  this.authService.logout();
}
}