import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AuthUser {
  id?: string | number;
  name?: string;
  email?: string;
  contactNumber?: string;
  role?: string; // ✅ AJOUT : pour stocker le rôle (ex: 'ADMIN', 'ROLE_ADMIN', 'USER')
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  contactNumber: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user?: AuthUser;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  //private readonly loginUrl = `http://172.16.0.205:8084/user/login`;
  //private readonly registerUrl = `http://172.16.0.205:8084/user/signup`;

  private readonly loginUrl = environment.authApiUrl+`/user/login`;
  private readonly registerUrl = environment.authApiUrl+`/user/signup`;
  private readonly TOKEN_KEY = 'inss_auth_token';
  private readonly USER_KEY = 'inss_auth_user';

  private _currentUser = signal<AuthUser | null>(this.readUserFromStorage());
  readonly currentUser = this._currentUser.asReadonly();

  private _token = signal<string | null>(localStorage.getItem(this.TOKEN_KEY));
  readonly token = this._token.asReadonly();

  readonly isLoggedIn = computed(() => !!this._token());

  // ✅ AJOUT : un computed pratique pour vérifier si l'utilisateur est admin dans le HTML
  readonly isAdmin = computed(() => {
    const role = this._currentUser()?.role;
    return role === 'ADMIN' || role === 'ROLE_ADMIN' || role === 'admin';
  });

  login(payload: LoginPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.loginUrl, payload).pipe(
      tap((res) => this.storeSession(res, payload.email))
    );
  }

  register(payload: RegisterPayload): Observable<any> {
    return this.http.post<any>(this.registerUrl, payload);
  }

  private storeSession(res: AuthResponse, fallbackEmail?: string): void {
    if (res?.token) {
      localStorage.setItem(this.TOKEN_KEY, res.token);
      this._token.set(res.token);
    }

    const user: AuthUser | null =
      res?.user ??
      this.decodeUserFromToken(res?.token) ??
      (fallbackEmail ? { email: fallbackEmail } : null);

    if (user) {
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
      this._currentUser.set(user);
    }
  }

  /** Extrait les infos utilisateur du payload JWT */
  private decodeUserFromToken(token?: string): AuthUser | null {
    if (!token) return null;
    try {
      const payload = token.split('.')[1];

      // base64url → base64 → UTF-8
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const json = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );

      const decoded = JSON.parse(json);

      // ✅ AJOUT : extraction du rôle (Spring Security le met souvent dans "role" ou "authorities")
      let userRole: string | undefined;
      if (decoded.role) {
        userRole = decoded.role;
      } else if (Array.isArray(decoded.authorities) && decoded.authorities.length > 0) {
        // Spring Boot place souvent ça dans authorities: [{authority: "ROLE_ADMIN"}]
        userRole = decoded.authorities[0].authority || decoded.authorities[0];
      } else if (decoded.scope) {
        userRole = decoded.scope;
      }

      return {
        id: decoded.id ?? decoded.userId ?? decoded.sub,
        email: decoded.email ?? decoded.sub ?? decoded.preferred_username,
        name: decoded.name ?? decoded.fullName,
        contactNumber: decoded.contactNumber ?? decoded.phone,
        role: userRole // ✅ AJOUT
      };
    } catch (e) {
      console.warn('Impossible de décoder le token JWT', e);
      return null;
    }
  }

  private readUserFromStorage(): AuthUser | null {
    const raw = localStorage.getItem(this.USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }

  getToken(): string | null {
    return this._token();
  }
  getUser(): AuthUser | null {
    return this._currentUser();
  }
  isAuthenticated(): boolean {
    return !!this._token();
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this._token.set(null);
    this._currentUser.set(null);
    this.router.navigateByUrl('/login');
  }
}