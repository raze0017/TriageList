import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService
    .checkSession()
    .pipe(map((authenticated) => (authenticated ? true : router.createUrlTree(['/login']))));
};

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService
    .checkSession()
    .pipe(
      map((authenticated) => (authenticated ? router.createUrlTree(['/admin/dashboard']) : true)),
    );
};
