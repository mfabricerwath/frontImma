import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

// Crée cette interface selon ce que renvoie exactement ton UserWrapper backend
export interface UserWrapper {
  id: number;
  name: string;
  email: string;
  contactNumber: string;
  status: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  
  // L'URL de ton backend
  private apiUrl = environment.authApiUrl+'/user';

  // Appel de ta route GET /user/get
  getAllUsers(): Observable<UserWrapper[]> {
    return this.http.get<UserWrapper[]>(`${this.apiUrl}/get`);
  }

    updateStatus(id: number, newStatus: string): Observable<string> {
    const payload = {
      id: id.toString(), // On convertit en string car votre Map attend des String
      status: newStatus  // "true" ou "false"
    };
    return this.http.post(`${this.apiUrl}/update`, payload, { responseType: 'text' });
  }
}