import { Component, inject, OnInit } from '@angular/core';
import { TaskService } from '../../services/task.service';
import { StatsCardComponent } from '../stats-card/stats-card.component';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [StatsCardComponent, RouterLink],
  template: `
    <div class="container pb-4">
      <div class="dashboard-header">
        <div>
          <h1 class="page-title">Tableau de bord</h1>
          <p class="text-muted">Voici l'état de vos tâches aujourd'hui.</p>
        </div>
        <a routerLink="/tasks/new" class="btn btn-primary">+ Nouvelle Tâche</a>
      </div>

      @if (taskService.loading()) {
        <div class="loading-state">Chargement de vos statistiques...</div>
      } @else if (taskService.error()) {
        <div class="error-state">{{ taskService.error() }}</div>
      } @else {
        <div class="stats-grid">
          <app-stats-card 
            [count]="taskService.totalCount()" 
            label="Total des tâches" 
            colorClass="color-primary">
            📋
          </app-stats-card>
          
          <app-stats-card 
            [count]="taskService.todoCount()" 
            label="À faire" 
            colorClass="color-warning">
            ⏳
          </app-stats-card>
          
          <app-stats-card 
            [count]="taskService.inProgressCount()" 
            label="En cours" 
            colorClass="color-info">
            🚀
          </app-stats-card>
          
          <app-stats-card 
            [count]="taskService.doneCount()" 
            label="Terminées" 
            colorClass="color-success">
            ✅
          </app-stats-card>
        </div>

        <div class="mt-4">
          <app-stats-card 
            [count]="taskService.completionRate()" 
            label="Taux de complétion" 
            suffix="%"
            colorClass="color-success">
            🎯
          </app-stats-card>
        </div>

        <div class="dashboard-section mt-4">
          <div class="card">
            <h3 class="section-title">Activité récente</h3>
            @defer (on viewport) {
              <!-- Fake chart representation to simulate defer -->
              <div class="chart-container">
                <div class="progress-bar-bg">
                  <div class="progress-bar-fill" [style.width.%]="taskService.completionRate()"></div>
                </div>
                <p class="text-center mt-2 text-muted text-sm">{{ taskService.completionRate() }}% complété</p>
              </div>
            } @loading {
              <div class="loading-chart p-4 text-center">Chargement des données...</div>
            } @placeholder {
              <div class="placeholder-chart p-4 text-center text-muted">Données d'activité</div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }
    .page-title {
      font-size: 1.875rem;
      font-weight: 700;
      color: var(--text-main);
      margin-bottom: 0.25rem;
    }
    .text-muted { color: var(--text-muted); }
    .pb-4 { padding-bottom: 2rem; }
    .mt-4 { margin-top: 2rem; }
    .mt-2 { margin-top: 0.5rem; }
    .p-4 { padding: 1.5rem; }
    .text-center { text-align: center; }
    .text-sm { font-size: 0.875rem; }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1.5rem;
    }
    
    .section-title {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 1.5rem;
    }
    
    .chart-container {
      padding: 1rem;
    }
    
    .progress-bar-bg {
      height: 12px;
      background-color: var(--border);
      border-radius: 999px;
      overflow: hidden;
    }
    
    .progress-bar-fill {
      height: 100%;
      background-color: var(--success);
      transition: width 1s ease-in-out;
    }
    
    .loading-state, .error-state {
      padding: 3rem;
      text-align: center;
      background: var(--surface);
      border-radius: var(--radius-lg);
    }
    .error-state { color: var(--danger); }
  `
})
export class DashboardComponent implements OnInit {
  taskService = inject(TaskService);

  ngOnInit() {
    this.taskService.loadTasks();
  }
}
