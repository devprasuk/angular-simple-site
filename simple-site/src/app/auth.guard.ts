import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const authed = auth.isAuthenticated();
  if (authed) return true;

  console.log('[Guard] Blocked, redirecting to login. redirectTo =', state.url);
  return router.createUrlTree(['/login'], { queryParams: { redirectTo: state.url } });
};
