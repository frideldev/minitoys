import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { AuthStateService } from '../../auth/services/auth-state.service';

import { InicioComponent } from './inicio.component';

describe('InicioComponent', () => {
  let component: InicioComponent;
  let fixture: ComponentFixture<InicioComponent>;
  let router: Router;
  const authState = signal({
    status: 'idle' as 'idle' | 'success',
    user: null as object | null
  });

  beforeEach(async () => {
    authState.set({ status: 'idle', user: null });

    await TestBed.configureTestingModule({
      imports: [InicioComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap({ returnUrl: '/users/ventas' }) } }
        },
        { provide: AuthStateService, useValue: { state: authState, login: jasmine.createSpy('login') } }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
      .overrideComponent(InicioComponent, { set: { template: '<div></div>', imports: [] } })
    .compileComponents();

    router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true));
    fixture = TestBed.createComponent(InicioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('returns to the requested page after authentication', () => {
    authState.set({ status: 'success', user: {} });
    fixture.detectChanges();

    expect(router.navigateByUrl).toHaveBeenCalledWith('/users/ventas');
  });
});
