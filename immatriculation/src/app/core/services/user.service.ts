import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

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
  private apiUrl = 'http://172.16.0.205:8084/user';

  // Appel de ta route GET /user/get
  getAllUsers(): Observable<UserWrapper[]> {
    return this.http.get<UserWrapper[]>(`${this.apiUrl}/get`);
  }
}