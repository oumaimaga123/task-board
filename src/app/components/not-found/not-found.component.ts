import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="not-found-container">
      <div class="card error-card">
        <h1 class="error-code">404</h1>
        <h2 class="error-title">Page non trouvée</h2>
        <p class="error-desc text-muted">
          La page que vous recherchez n'existe pas ou a été déplacée.
        </p>
        <a routerLink="/" class="btn btn-primary mt-4">Retour à l'accueil</a>
      </div>
    </div>
  `,
  styles: `
    .not-found-container {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
    }
    
    .error-card {
      text-align: center;
      max-width: 500px;
      padding: 4rem 2rem;
    }
    
    .error-code {
      font-size: 6rem;
      font-weight: 800;
      color: var(--primary);
      line-height: 1;
      margin-bottom: 1rem;
      text-shadow: 0 4px 20px rgba(99, 102, 241, 0.4);
    }
    
    .error-title {
      font-size: 2rem;
      font-weight: 700;
      margin-bottom: 1rem;
      color: var(--text-main);
    }
    
    .error-desc {
      font-size: 1.1rem;
    }
    
    .text-muted { color: var(--text-muted); }
    .mt-4 { margin-top: 2rem; }
  `
})
export class NotFoundComponent {}
