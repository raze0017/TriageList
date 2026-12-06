import { isPlatformBrowser, isPlatformServer } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  Injectable,
  PLATFORM_ID,
  REQUEST,
  TransferState,
  computed,
  inject,
  makeStateKey,
  signal,
} from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { hasAuthCookie } from './cookie.util';

const AUTH_STATE_KEY = makeStateKey<boolean>('triagelist-auth');

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly transferState = inject(TransferState);
  private readonly request = inject(REQUEST, { optional: true });

  private readonly authenticatedSignal = signal<boolean | null>(null);
  readonly isAuthenticated = computed(() => this.authenticatedSignal() === true);

  constructor() {
    if (isPlatformServer(this.platformId)) {
      const authenticated = hasAuthCookie(this.request?.headers.get('cookie'));
      this.transferState.set(AUTH_STATE_KEY, authenticated);
      this.authenticatedSignal.set(authenticated);
    } else if (isPlatformBrowser(this.platformId) && this.transferState.hasKey(AUTH_STATE_KEY)) {
      const authenticated = this.transferState.get(AUTH_STATE_KEY, false);
      this.transferState.remove(AUTH_STATE_KEY);
      this.authenticatedSignal.set(authenticated);
    }
  }

  checkSession(): Observable<boolean> {
    const cached = this.authenticatedSignal();
    if (cached !== null) {
      return of(cached);
    }

    return this.http.get<{ authenticated: boolean }>('/api/auth/session').pipe(
      map((res) => Boolean(res.authenticated)),
      tap((authenticated) => this.authenticatedSignal.set(authenticated)),
      catchError(() => {
        this.authenticatedSignal.set(false);
        return of(false);
      }),
    );
  }

  login(email: string, password: string): Observable<boolean> {
    return this.http.post<{ success: boolean }>('/api/login', { email, password }).pipe(
      map((res) => Boolean(res.success)),
      tap((success) => {
        if (success) {
          this.authenticatedSignal.set(true);
        }
      }),
      catchError(() => of(false)),
    );
  }

  logout(): Observable<boolean> {
    return this.http.post<{ success: boolean }>('/api/logout', {}).pipe(
      map((res) => Boolean(res.success)),
      tap((success) => {
        if (success) {
          this.authenticatedSignal.set(false);
        }
      }),
      catchError(() => of(false)),
    );
  }
}
