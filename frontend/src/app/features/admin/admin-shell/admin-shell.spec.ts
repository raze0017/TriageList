import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { AdminShell } from './admin-shell';

describe('AdminShell', () => {
  function setup() {
    const authServiceStub = {
      logout: vi.fn(() => of(true)),
    };

    TestBed.configureTestingModule({
      imports: [AdminShell],
      providers: [provideRouter([]), { provide: AuthService, useValue: authServiceStub }],
    });

    const fixture = TestBed.createComponent(AdminShell);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    return { fixture, authServiceStub, navigateSpy };
  }

  it('renders admin navigation links', async () => {
    const { fixture } = setup();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('JDs');
    expect(el.textContent).toContain('Upload Resume');
    expect(el.textContent).toContain('Admin User');
  });

  it('opens and closes the mobile navigation drawer', async () => {
    const { fixture } = setup();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('aside[aria-label="Mobile navigation"]')).toBeNull();

    const openBtn = el.querySelector('button[aria-label="Open navigation menu"]') as HTMLButtonElement;
    openBtn.click();
    await fixture.whenStable();

    expect(el.querySelector('aside[aria-label="Mobile navigation"]')).not.toBeNull();

    fixture.componentInstance.closeMobileMenu();
    await fixture.whenStable();

    expect(el.querySelector('aside[aria-label="Mobile navigation"]')).toBeNull();
  });

  it('calls AuthService.logout and navigates to /login', async () => {
    const { fixture, authServiceStub, navigateSpy } = setup();
    await fixture.whenStable();

    fixture.componentInstance.handleLogout();
    await fixture.whenStable();

    expect(authServiceStub.logout).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });
});
