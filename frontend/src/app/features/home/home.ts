import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { catchError, of } from 'rxjs';
import { Navbar } from '../../shared/components/navbar/navbar';

export interface GitHubContributor {
  id: number;
  login: string;
  avatar_url: string;
  html_url: string;
}

@Component({
  selector: 'app-home',
  imports: [Navbar, ReactiveFormsModule],
  templateUrl: './home.html',
})
export class Home {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  readonly titleLetters = 'Contributors'.split('');
  readonly submitted = signal(false);
  readonly contributors = signal<GitHubContributor[]>([]);
  readonly emailControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });

  constructor() {
    afterNextRender(() => {
      this.fetchContributors();
    });
  }

  handleSubmit(): void {
    if (this.emailControl.invalid || !this.emailControl.value.trim()) {
      this.emailControl.markAsTouched();
      return;
    }

    this.submitted.set(true);
  }

  private fetchContributors(): void {
    this.http
      .get<unknown>('https://api.github.com/repos/raze0017/TriageList/contributors')
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error) => {
          console.error('Failed to fetch contributors', error);
          return of([]);
        }),
      )
      .subscribe((data) => {
        if (Array.isArray(data)) {
          this.contributors.set((data as GitHubContributor[]).slice(0, 5));
        }
      });
  }
}
