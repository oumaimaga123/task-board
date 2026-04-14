import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="header">
      <div class="container header-content">
        <a routerLink="/" class="logo">
          <span class="icon">✨</span> TaskBoard
        </a>

        <nav class="nav-links">
          @if (auth.isAuthenticated()) {
            <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">Dashboard</a>
            <a routerLink="/tasks" routerLinkActive="active" class="nav-link">Tâches</a>
            
            <div class="user-menu">
              <span class="user-greeting">Salut, <strong>{{ auth.userName() }}</strong></span>
              <button class="btn btn-outline btn-sm logout-btn" (click)="logout()">Déconnexion</button>
            </div>
          } @else {
            <a routerLink="/login" routerLinkActive="active" class="nav-link">Connexion</a>
            <a routerLink="/register" class="btn btn-primary btn-sm">S'inscrire</a>
          }
        </nav>
      </div>
    </header>
  `,
  styles: `
    .header {
      background-color: var(--surface);
      border-bottom: 1px solid var(--border);
      height: 64px;
      display: flex;
      align-items: center;
      position: sticky;
      top: 0;
      z-index: 50;
      box-shadow: var(--shadow-sm);
    }
    .header-content {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .logo {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .logo:hover {
      color: var(--primary);
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }
    .nav-link {
      color: var(--text-muted);
      font-weight: 500;
      font-size: 0.95rem;
    }
    .nav-link:hover, .nav-link.active {
      color: var(--primary);
    }
    .user-menu {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding-left: 1rem;
      border-left: 1px solid var(--border);
    }
    .user-greeting {
      font-size: 0.9rem;
      color: var(--text-main);
    }
    .btn-sm {
      padding: 0.35rem 0.75rem;
      font-size: 0.8rem;
    }
    .logout-btn:hover {
      border-color: var(--danger);
      color: var(--danger);
      background-color: rgba(239, 68, 68, 0.1);
    }
  `
})
export class HeaderComponent {
  auth = inject(AuthService);

  logout() {
    this.auth.logout();
  }
}
