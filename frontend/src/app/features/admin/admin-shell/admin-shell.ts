import { NgTemplateOutlet } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  LucideChevronRight,
  LucideDynamicIcon,
  LucideIcon,
  LucideLayoutDashboard,
  LucideLogOut,
  LucideMenu,
  LucideUpload,
  LucideX,
} from '@lucide/angular';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';

interface NavItem {
  name: string;
  path: string;
  icon: LucideIcon;
}

@Component({
  selector: 'app-admin-shell',
  imports: [
    NgTemplateOutlet,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    LucideDynamicIcon,
    LucideLogOut,
    LucideMenu,
    LucideX,
    LucideChevronRight,
  ],
  templateUrl: './admin-shell.html',
  host: {
    '(document:keydown.escape)': 'closeMobileMenu()',
  },
})
export class AdminShell {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly isMobileMenuOpen = signal(false);
  readonly isLoggingOut = signal(false);

  readonly navItems: readonly NavItem[] = [
    { name: 'JDs', path: '/admin/dashboard', icon: LucideLayoutDashboard },
    { name: 'Upload Resume', path: '/admin/upload', icon: LucideUpload },
  ];

  openMobileMenu(): void {
    this.isMobileMenuOpen.set(true);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  handleLogout(): void {
    if (this.isLoggingOut()) {
      return;
    }

    this.isLoggingOut.set(true);
    this.authService
      .logout()
      .pipe(finalize(() => this.isLoggingOut.set(false)))
      .subscribe((ok) => {
        if (ok) {
          this.closeMobileMenu();
          void this.router.navigate(['/login']);
        }
      });
  }
}
