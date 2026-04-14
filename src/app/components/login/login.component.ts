import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-layout">
      <div class="card auth-card">
        <div class="auth-header text-center">
          <h2 class="auth-title">Connexion à TaskBoard</h2>
          <p class="auth-subtitle">Gérez vos tâches efficacement</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-group">
            <label class="form-label" for="email">Adresse Email</label>
            <input 
              id="email" 
              type="email" 
              class="form-control" 
              formControlName="email" 
              placeholder="votre@email.com"
              [class.is-invalid]="loginForm.get('email')?.invalid && loginForm.get('email')?.touched"
            >
            @if (loginForm.get('email')?.invalid && loginForm.get('email')?.touched) {
              <div class="text-danger mt-1 text-sm">Valid email is required</div>
            }
          </div>

          <div class="form-group">
            <label class="form-label" for="password">Mot de passe</label>
            <input 
              id="password" 
              type="password" 
              class="form-control" 
              formControlName="password" 
              placeholder="••••••••"
              [class.is-invalid]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched"
            >
            @if (loginForm.get('password')?.invalid && loginForm.get('password')?.touched) {
              <div class="text-danger mt-1 text-sm">Password must be at least 6 characters</div>
            }
          </div>

          <button 
            type="submit" 
            class="btn btn-primary w-100 mt-4 auth-btn" 
            [disabled]="loginForm.invalid || isLoading()"
          >
            @if (isLoading()) {
              Connexion en cours...
            } @else {
              Se connecter
            }
          </button>
        </form>

        <div class="auth-footer text-center mt-4">
          <span class="text-muted text-sm">Pas encore de compte ?</span>
          <a routerLink="/register" class="font-medium text-primary ms-1 text-sm">S'inscrire</a>
        </div>
      </div>
    </div>
  `,
  styles: `
    .auth-header { margin-bottom: 2rem; }
    .auth-title { font-size: 1.5rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.5rem; }
    .auth-subtitle { color: var(--text-muted); font-size: 0.9rem; }
    .text-center { text-align: center; }
    .w-100 { width: 100%; }
    .mt-4 { margin-top: 1.5rem; }
    .mt-1 { margin-top: 0.25rem; }
    .text-sm { font-size: 0.875rem; }
    .text-danger { color: var(--danger); }
    .text-muted { color: var(--text-muted); }
    .text-primary { color: var(--primary); }
    .ms-1 { margin-left: 0.25rem; }
    .font-medium { font-weight: 500; }
    .auth-btn { padding: 0.75rem 1rem; font-size: 1rem; }
    .is-invalid { border-color: var(--danger); }
    .is-invalid:focus { box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.2); }
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  isLoading = signal(false);

  loginForm = this.fb.nonNullable.group({
    email: ['ahmed@mail.com', [Validators.required, Validators.email]],
    password: ['123456', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    
    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: (user) => {
        this.isLoading.set(false);
        this.toast.success(`Bienvenue de retour, ${user.name}!`);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.toast.error(err.message || 'Erreur de connexion');
      }
    });
  }
}
