import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { throwError } from 'rxjs';
import { AuthService } from '../../auth/services/auth.service';
import { AuthStateService } from '../../auth/services/auth-state.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let authState: jasmine.SpyObj<AuthStateService>;

  beforeEach(() => {
    authState = jasmine.createSpyObj<AuthStateService>('AuthStateService', ['handleAuthError']);
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { getToken: () => 'test-token' } },
        { provide: AuthStateService, useValue: authState }
      ]
    });
  });

  it('does not log out for a forbidden response', () => {
    const error = new HttpErrorResponse({ status: 403 });
    const request = new HttpRequest('GET', '/api/private');

    TestBed.runInInjectionContext(() =>
      authInterceptor(request, () => throwError(() => error))
    ).subscribe({ error: () => undefined });

    expect(authState.handleAuthError).not.toHaveBeenCalled();
  });

  it('handles an unauthorized response as an expired or invalid session', () => {
    const error = new HttpErrorResponse({ status: 401 });
    const request = new HttpRequest('GET', '/api/private');

    TestBed.runInInjectionContext(() =>
      authInterceptor(request, () => throwError(() => error))
    ).subscribe({ error: () => undefined });

    expect(authState.handleAuthError).toHaveBeenCalledWith(error);
  });
});
