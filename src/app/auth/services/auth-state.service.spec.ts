import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { AuthStateService } from './auth-state.service';
import { User } from '../interfaces/user.interface';

describe('AuthStateService', () => {
  let authService: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;
  let service: AuthStateService;

  beforeEach(() => {
    TestBed.resetTestingModule();
    authService = jasmine.createSpyObj<AuthService>('AuthService', ['getCurrentUser', 'logout']);
    authService.getCurrentUser.and.returnValue(null);
    router = jasmine.createSpyObj<Router>('Router', ['navigate', 'getCurrentNavigation'], {
      url: '/users/ventas'
    });
  });

  it('keeps the protected destination when a 401 expires the session', () => {
    initializeService();
    service.handleAuthError({ status: 401 });

    expect(router.navigate).toHaveBeenCalledWith(['/landing'], {
      queryParams: { returnUrl: '/users/ventas' }
    });
  });

  it('does not log out for a forbidden response', () => {
    initializeService();
    authService.logout.calls.reset();
    router.navigate.calls.reset();

    service.handleAuthError({ status: 403 });

    expect(authService.logout).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('restores the authenticated user from storage when the app initializes', () => {
    const storedUser = {
      id: 12,
      name: 'Test User',
      username: 'test',
      email: 'test@example.com',
      id_sucursal: 1,
      id_rol: 2,
      token: 'stored-token',
      token_type: 'Bearer'
    };
    initializeService(storedUser);

    expect(authService.getCurrentUser).toHaveBeenCalled();
    expect(service.getCurrentUser()).toEqual(storedUser);
    expect(service.getAuthStatus().isAuthenticated).toBeTrue();
    expect(service.validateUserAndRedirect()).toBeTrue();
  });

  it('validates the persisted user even before the reactive state finishes hydrating', () => {
    const storedUser: User = {
      id: 12,
      name: 'Test User',
      username: 'test',
      email: 'test@example.com',
      id_sucursal: 1,
      id_rol: 2,
      token: 'stored-token',
      token_type: 'Bearer'
    };
    initializeService();
    authService.getCurrentUser.and.returnValue(storedUser);
    authService.logout.calls.reset();

    expect(service.validateUserAndRedirect()).toBeTrue();
    expect(authService.logout).not.toHaveBeenCalled();
  });

  function initializeService(user: User | null = null): void {
    authService.getCurrentUser.and.returnValue(user);
    TestBed.configureTestingModule({
      providers: [
        AuthStateService,
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router }
      ]
    });
    service = TestBed.inject(AuthStateService);
  }
});
