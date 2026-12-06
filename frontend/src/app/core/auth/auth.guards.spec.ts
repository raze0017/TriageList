import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { Observable, firstValueFrom, of } from 'rxjs';
import { authGuard, guestGuard } from './auth.guards';
import { AuthService } from './auth.service';

describe('authGuard and guestGuard', () => {
  const dummyRoute = {} as ActivatedRouteSnapshot;
  const dummyState = {} as RouterStateSnapshot;

  function setup(authenticated: boolean) {
    const authServiceStub = {
      checkSession: vi.fn(() => of(authenticated)),
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceStub },
      ],
    });

    return {
      router: TestBed.inject(Router),
      authServiceStub,
    };
  }

  it('authGuard allows access when authenticated', async () => {
    setup(true);
    const result$ = TestBed.runInInjectionContext(() =>
      authGuard(dummyRoute, dummyState),
    ) as Observable<boolean | UrlTree>;

    expect(await firstValueFrom(result$)).toBe(true);
  });

  it('authGuard redirects to /login when unauthenticated', async () => {
    const { router } = setup(false);
    const result$ = TestBed.runInInjectionContext(() =>
      authGuard(dummyRoute, dummyState),
    ) as Observable<boolean | UrlTree>;

    const result = await firstValueFrom(result$);
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/login');
  });

  it('guestGuard allows access to /login when unauthenticated', async () => {
    setup(false);
    const result$ = TestBed.runInInjectionContext(() =>
      guestGuard(dummyRoute, dummyState),
    ) as Observable<boolean | UrlTree>;

    expect(await firstValueFrom(result$)).toBe(true);
  });

  it('guestGuard redirects to /admin/dashboard when authenticated', async () => {
    const { router } = setup(true);
    const result$ = TestBed.runInInjectionContext(() =>
      guestGuard(dummyRoute, dummyState),
    ) as Observable<boolean | UrlTree>;

    const result = await firstValueFrom(result$);
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/admin/dashboard');
  });
});
