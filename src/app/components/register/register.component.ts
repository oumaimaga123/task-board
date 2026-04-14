import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password');
  const confirmPassword = control.get('confirmPassword');
  
  if (password && confirmPassword && password.value !== confirmPassword.value) {
    confirmPassword.setErrors({ ...confirmPassword.errors, passwordMismatch: true });
    return { passwordMismatch: true };
  }
  
  return null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-layout">
      <div class="card auth-card">
        <div class="auth-header text-center">
          <h2 class="auth-title">Créer un compte</h2>
          <p class="auth-subtitle">Rejoignez TaskBoard aujourd'hui</p>
        </div>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="auth-form">
          
          <div class="form-group">
            <label class="form-label" for="name">Nom complet</label>
            <input 
              id="name" 
              type="text" 
              class="form-control" 
              formControlName="name" 
              placeholder="John Doe"
              [class.is-invalid]="registerForm.get('name')?.invalid && registerForm.get('name')?.touched"
            >
            @if (registerForm.get('name')?.invalid && registerForm.get('name')?.touched) {
              <div class="text-danger mt-1 text-sm">Name is required</div>
            }
          </div>

          <div class="form-group">
            <label class="form-label" for="email">Adresse Email</label>
            <input 
              id="email" 
              type="email" 
              class="form-control" 
              formControlName="email" 
              placeholder="votre@email.com"
              [class.is-invalid]="registerForm.get('email')?.invalid && registerForm.get('email')?.touched"
            >
            @if (registerForm.get('email')?.invalid && registerForm.get('email')?.touched) {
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
              [class.is-invalid]="registerForm.get('password')?.invalid && registerForm.get('password')?.touched"
            >
            @if (registerForm.get('password')?.invalid && registerForm.get('password')?.touched) {
              <div class="text-danger mt-1 text-sm">Password must be at least 6 characters</div>
            }
          </div>
          
          <div class="form-group">
            <label class="form-label" for="confirmPassword">Confirmer mot de passe</label>
            <input 
              id="confirmPassword" 
              type="password" 
              class="form-control" 
              formControlName="confirmPassword" 
              placeholder="••••••••"
              [class.is-invalid]="registerForm.get('confirmPassword')?.invalid && registerForm.get('confirmPassword')?.touched"
            >
            @if (registerForm.get('confirmPassword')?.hasError('passwordMismatch') && registerForm.get('confirmPassword')?.touched) {
              <div class="text-danger mt-1 text-sm">Passwords do not match</div>
            }
          </div>

          <button 
            type="submit" 
            class="btn btn-primary w-100 mt-4 auth-btn" 
            [disabled]="registerForm.invalid || isLoading()"
          >
            @if (isLoading()) {
              Création en cours...
            } @else {
              S'inscrire
            }
          </button>
        </form>

        <div class="auth-footer text-center mt-4">
          <span class="text-muted text-sm">Déjà un compte ?</span>
          <a routerLink="/login" class="font-medium text-primary ms-1 text-sm">Se connecter</a>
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
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  isLoading = signal(false);

  registerForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]]
  }, { validators: passwordMatchValidator });

  onSubmit() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    const { name, email, password } = this.registerForm.getRawValue();
    
    this.authService.register(name, email, password).subscribe({
      next: (user) => {
        this.isLoading.set(false);
        this.toast.success(`Compte créé avec succès, ${user.name}!`);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.toast.error('Erreur lors de l\'enregistrement');
      }
    });
  }
}
