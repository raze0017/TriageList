import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID, REQUEST, TransferState, makeStateKey } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { hasAuthCookie } from './cookie.util';

const AUTH_STATE_KEY = makeStateKey<boolean>('triagelist-auth');

describe('hasAuthCookie', () => {
  it('returns false for missing or non-matching cookies', () => {
    expect(hasAuthCookie(undefined)).toBe(false);
    expect(hasAuthCookie(null)).toBe(false);
    expect(hasAuthCookie('')).toBe(false);
    expect(hasAuthCookie('auth=false')).toBe(false);
    expect(hasAuthCookie('other=true; myauth=true')).toBe(false);
  });

  it('returns true when auth=true is present among cookies', () => {
    expect(hasAuthCookie('auth=true')).toBe(true);
    expect(hasAuthCookie('foo=bar; auth=true; baz=1')).toBe(true);
  });
});

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('checks session from /api/auth/session and caches result', async () => {
    const firstPromise = firstValueFrom(service.checkSession());
    const req = httpMock.expectOne('/api/auth/session');
    expect(req.request.method).toBe('GET');
    req.flush({ authenticated: true });

    expect(await firstPromise).toBe(true);
    expect(service.isAuthenticated()).toBe(true);

    // Second call uses cached signal without issuing another HTTP request
    expect(await firstValueFrom(service.checkSession())).toBe(true);
  });

  it('falls back to false if session request errors', async () => {
    const resultPromise = firstValueFrom(service.checkSession());
    const req = httpMock.expectOne('/api/auth/session');
    req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

    expect(await resultPromise).toBe(false);
    expect(service.isAuthenticated()).toBe(false);
  });

  it('sets authenticated state on successful login', async () => {
    const resultPromise = firstValueFrom(service.login('admin@example.com', '123456'));
    const req = httpMock.expectOne('/api/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'admin@example.com', password: '123456' });
    req.flush({ success: true });

    expect(await resultPromise).toBe(true);
    expect(service.isAuthenticated()).toBe(true);
  });

  it('returns false on 401 login failure', async () => {
    const resultPromise = firstValueFrom(service.login('wrong@example.com', 'bad'));
    const req = httpMock.expectOne('/api/login');
    req.flush({ error: 'Invalid' }, { status: 401, statusText: 'Unauthorized' });

    expect(await resultPromise).toBe(false);
    expect(service.isAuthenticated()).toBe(false);
  });

  it('clears authenticated state on logout', async () => {
    const loginPromise = firstValueFrom(service.login('admin@example.com', '123456'));
    httpMock.expectOne('/api/login').flush({ success: true });
    await loginPromise;

    const logoutPromise = firstValueFrom(service.logout());
    const logoutReq = httpMock.expectOne('/api/logout');
    expect(logoutReq.request.method).toBe('POST');
    logoutReq.flush({ success: true });

    expect(await logoutPromise).toBe(true);
    expect(service.isAuthenticated()).toBe(false);
  });
});

describe('AuthService SSR TransferState hydration', () => {
  it('reads cookie from REQUEST on server and populates TransferState', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: 'server' },
        {
          provide: REQUEST,
          useValue: new Request('http://localhost:3000/admin/dashboard', {
            headers: { cookie: 'auth=true' },
          }),
        },
      ],
    });

    const service = TestBed.inject(AuthService);
    const transferState = TestBed.inject(TransferState);

    expect(service.isAuthenticated()).toBe(true);
    expect(transferState.get(AUTH_STATE_KEY, false)).toBe(true);
    expect(await firstValueFrom(service.checkSession())).toBe(true);
  });

  it('hydrates state from TransferState on browser and avoids HTTP fetch', async () => {
    const transferState = new TransferState();
    transferState.set(AUTH_STATE_KEY, true);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: TransferState, useValue: transferState },
      ],
    });

    const service = TestBed.inject(AuthService);
    const httpMock = TestBed.inject(HttpTestingController);

    expect(service.isAuthenticated()).toBe(true);
    expect(transferState.hasKey(AUTH_STATE_KEY)).toBe(false);
    expect(await firstValueFrom(service.checkSession())).toBe(true);
    httpMock.verify();
  });
});
