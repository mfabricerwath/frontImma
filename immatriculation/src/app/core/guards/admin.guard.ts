import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // 1. On récupère l'utilisateur actuel
  const user = authService.currentUser();
  
  // 2. On regarde EXACTEMENT ce qu'il y a dedans
  console.log('=== ADMIN GUARD ===');
  console.log('User :', user);
  console.log('Role :', user?.role);

  // 3. On vérifie le rôle en ignorant la casse (majuscule/minuscule)
  if (user && user.role && user.role.toLowerCase() === 'admin') {
    console.log('✅ Accès autorisé');
    return true;
  }

  // 4. Sinon on redirige
  console.log('❌ Accès refusé, redirection vers dashboard');
  router.navigate(['/dashboard']);
  return false;
};