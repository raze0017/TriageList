import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { Login } from './login';

describe('Login', () => {
  function setup(loginResult: boolean) {
    const authServiceStub = {
      login: vi.fn(() => of(loginResult)),
    };

    TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([]), { provide: AuthService, useValue: authServiceStub }],
    });

    const fixture = TestBed.createComponent(Login);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    return { fixture, authServiceStub, navigateSpy };
  }

  it('navigates to /admin/dashboard on valid credentials', async () => {
    const { fixture, authServiceStub, navigateSpy } = setup(true);
    await fixture.whenStable();

    fixture.componentInstance.form.setValue({
      email: 'admin@example.com',
      password: '123456',
    });
    fixture.componentInstance.handleLogin();
    await fixture.whenStable();

    expect(authServiceStub.login).toHaveBeenCalledWith('admin@example.com', '123456');
    expect(navigateSpy).toHaveBeenCalledWith(['/admin/dashboard']);
    expect(fixture.componentInstance.error()).toBe('');
  });

  it('displays error message when login fails', async () => {
    const { fixture, navigateSpy } = setup(false);
    await fixture.whenStable();

    fixture.componentInstance.form.setValue({
      email: 'admin@example.com',
      password: 'wrong-password',
    });
    fixture.componentInstance.handleLogin();
    await fixture.whenStable();

    expect(navigateSpy).not.toHaveBeenCalled();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Invalid email or password.');
  });
});
