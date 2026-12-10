import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  let authenticated: boolean;
  let router: Router;

  beforeEach(() => {
    authenticated = false;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { isAuthenticated: () => authenticated } }
      ]
    });
    router = TestBed.inject(Router);
  });

  it('redirects unauthenticated users to login while retaining the requested route', () => {
    const result = TestBed.runInInjectionContext(() =>
      authGuard(
        {} as ActivatedRouteSnapshot,
        { url: '/users/ventas?tab=hoy' } as RouterStateSnapshot
      )
    );

    expect(result instanceof UrlTree).toBeTrue();
    if (result instanceof UrlTree) {
      expect(result.queryParamMap.get('returnUrl')).toBe('/users/ventas?tab=hoy');
      expect(router.serializeUrl(result)).toContain('/landing');
    }
  });

  it('allows authenticated users to remain on the requested route', () => {
    authenticated = true;

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/users/ventas' } as RouterStateSnapshot)
    );

    expect(result).toBeTrue();
  });
});
