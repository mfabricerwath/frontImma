import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';

/* =========================================
   VALIDATEUR : Les deux mots de passe doivent correspondre
   ========================================= */
export const passwordsMatchValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const password = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;

  // 👇 Si le champ de confirmation est vide (mode connexion), on ignore
  if (!confirm) return null; 

  return password === confirm ? null : { passwordsMismatch: true };
};

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule
  ],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  /* =========================================
     ÉTAT DE L'INTERFACE
     ========================================= */
  isRegisterMode = false;
  showPassword = false;
  showConfirmPassword = false;
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  /* =========================================
     FORMULAIRE
     ========================================= */
  authForm = this.fb.group(
    {
      name: [''],
      contactNumber: [''],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['']
    },
    { validators: passwordsMatchValidator }
  );

  constructor() {
    this.applyModeValidators();
  }

  /* =========================================
     VALIDATEURS DYNAMIQUES
     ========================================= */
  private applyModeValidators(): void {
    const nameCtrl = this.authForm.get('name');
    const contactCtrl = this.authForm.get('contactNumber');
    const confirmCtrl = this.authForm.get('confirmPassword');

    if (this.isRegisterMode) {
      nameCtrl?.setValidators([Validators.required]);
      contactCtrl?.setValidators([Validators.required]);
      confirmCtrl?.setValidators([Validators.required]);
    } else {
      nameCtrl?.clearValidators();
      contactCtrl?.clearValidators();
      confirmCtrl?.clearValidators();
    }
    nameCtrl?.updateValueAndValidity();
    contactCtrl?.updateValueAndValidity();
    confirmCtrl?.updateValueAndValidity();
    this.authForm.updateValueAndValidity();
  }

  /* =========================================
     VISIBILITÉ DES MOTS DE PASSE
     ========================================= */
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  /* =========================================
     BASCULE CONNEXION / INSCRIPTION
     ========================================= */
  toggleMode(): void {
    this.isRegisterMode = !this.isRegisterMode;
    this.errorMessage = '';
    this.successMessage = '';
    this.authForm.reset();
    this.applyModeValidators();
    this.cdr.detectChanges();
  }

  /* =========================================
     ERREUR DE CONFIRMATION DE MOT DE PASSE
     ========================================= */
  get passwordsMismatch(): boolean {
    return (
      this.isRegisterMode &&
      this.authForm.hasError('passwordsMismatch') &&
      (this.authForm.get('confirmPassword')?.touched ?? false)
    );
  }

  /* =========================================
     SOUMISSION
     ========================================= */
  onSubmit(): void {
    if (this.authForm.invalid || this.isLoading) {
      this.authForm.markAllAsTouched();
      this.cdr.detectChanges();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();

    if (this.isRegisterMode) {
      this.register();
    } else {
      this.login();
    }
  }

  /* =========================================
     CONNEXION
     ========================================= */
  private login(): void {
    const { email, password } = this.authForm.value;

    this.authService.login({ email, password } as any).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.cdr.detectChanges();

        const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = this.extractMessage(err);
        this.successMessage = '';
        this.cdr.detectChanges();
      }
    });
  }

  /* =========================================
     INSCRIPTION
     ========================================= */
  private register(): void {
    const payload = {
      name: this.authForm.value.name,
      contactNumber: this.authForm.value.contactNumber,
      email: this.authForm.value.email,
      password: this.authForm.value.password
    };

    this.authService.register(payload as any).subscribe({
      next: (res: any) => {
        this.processAuthResponse(res);
      },
      error: (err) => {
        this.processAuthResponse(err);
      }
    });
  }

  /* =========================================
     TRAITEMENT DE LA RÉPONSE (SUCCÈS / ERREUR)
     ========================================= */
  private processAuthResponse(response: any): void {
    this.isLoading = false;

    // Si c'est une erreur HTTP, la vraie réponse est dans response.error
    // Sinon, c'est la réponse directement.
    const body = response?.error || response;
    const message = this.extractMessageFromBody(body);

    // Détection intelligente du succès (même si le statut HTTP est une erreur)
    const isSuccess = /success|registered|créé|réussi|valide/i.test(message);

    if (isSuccess) {
      this.successMessage = message;
      this.errorMessage = '';
      this.cdr.detectChanges();

      // Basculer automatiquement vers le formulaire de connexion après 3 secondes
      setTimeout(() => {
        this.isRegisterMode = false;
        this.authForm.reset();
        this.applyModeValidators();
        this.successMessage = '';
        this.cdr.detectChanges();
      }, 3000);
    } else {
      this.errorMessage = message;
      this.successMessage = '';
      this.cdr.detectChanges();
    }
  }

  /* =========================================
     EXTRACTION DES MESSAGES
     ========================================= */
  private extractMessage(err: any): string {
    if (typeof err === 'string') return err;
    const body = err?.error || err;
    return this.extractMessageFromBody(body);
  }

  private extractMessageFromBody(body: any): string {
    if (!body) return "Une erreur est survenue.";

    // 1. Si c'est une string brute
    if (typeof body === 'string') {
      try {
        const parsed = JSON.parse(body);
        return parsed.text || parsed.message || body;
      } catch {
        return body.trim();
      }
    }

    // 2. Si c'est un objet JSON (Cas de Spring Boot AuthUtils)
    if (typeof body === 'object') {
      if (body.text) return body.text;          // Votre backend
      if (body.message) return body.message;    // Autres backends
      if (body.error && typeof body.error === 'string') return body.error;
      
      try {
        return JSON.stringify(body);
      } catch { /* ignore */ }
    }

    // 3. Erreur réseau / CORS
    return "Impossible de contacter le serveur.";
  }
}