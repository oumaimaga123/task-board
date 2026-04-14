import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { TaskService } from '../../services/task.service';
import { ToastService } from '../../services/toast.service';
import { Task } from '../../models/task.interface';
import { PriorityLabelPipe } from '../../pipes/priority-label.pipe';
import { DateRelativePipe } from '../../pipes/date-relative.pipe';
import { DatePipe, NgClass } from '@angular/common';

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [RouterLink, PriorityLabelPipe, DateRelativePipe, DatePipe, NgClass],
  template: `
    <div class="container pb-4">
      <div class="detail-header">
        <a routerLink="/tasks" class="back-link">← Retour aux tâches</a>
      </div>

      @if (isLoading()) {
        <div class="state-container">Chargement des détails...</div>
      } @else if (task()) {
        <div class="card detail-card">
          <div class="detail-top-bar">
            <div class="badges">
              <span class="badge" [ngClass]="'badge-' + task()!.status">
                {{ formatStatus(task()!.status) }}
              </span>
              <span class="badge" [ngClass]="'badge-' + task()!.priority">
                {{ task()!.priority | priorityLabel }}
              </span>
            </div>
            
            <div class="action-buttons">
              <a [routerLink]="['/tasks', task()!.id, 'edit']" class="btn btn-outline btn-sm">Éditer</a>
              <button class="btn btn-danger btn-sm" (click)="onDelete()">Supprimer</button>
            </div>
          </div>
          
          <h1 class="task-title mt-4">{{ task()!.title }}</h1>
          
          <div class="meta-info mt-4">
            <div class="meta-box">
              <span class="meta-label">Date d'échéance</span>
              <span class="meta-value">{{ task()!.dueDate | date:'dd MMMM yyyy' }}</span>
              <span class="meta-sub">{{ task()!.dueDate | dateRelative }}</span>
            </div>
            <div class="meta-box">
              <span class="meta-label">Créée le</span>
              <span class="meta-value">{{ task()!.createdAt | date:'dd MMMM yyyy' }}</span>
            </div>
          </div>
          
          <div class="description-box mt-4">
            <h3 class="section-title">Description</h3>
            <p class="description-text">{{ task()!.description || 'Aucune description fournie.' }}</p>
          </div>
        </div>
      } @else {
        <div class="state-container error">
          <div class="empty-icon">⚠️</div>
          <h3>Tâche introuvable</h3>
          <p class="text-muted">La tâche demandée n'existe pas ou a été supprimée.</p>
        </div>
      }
    </div>
  `,
  styles: `
    .detail-header {
      margin-bottom: 2rem;
    }
    .back-link {
      display: inline-block;
      margin-bottom: 1rem;
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    .back-link:hover { color: var(--primary); }
    .pb-4 { padding-bottom: 2rem; }
    .mt-4 { margin-top: 1.5rem; }
    
    .detail-card {
      max-width: 800px;
      padding: 2.5rem;
    }
    
    .detail-top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }
    
    .badges {
      display: flex;
      gap: 0.5rem;
    }
    
    .action-buttons {
      display: flex;
      gap: 0.5rem;
    }
    
    .task-title {
      font-size: 2rem;
      font-weight: 700;
      color: var(--text-main);
      line-height: 1.2;
    }
    
    .meta-info {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
      padding: 1.5rem;
      background: rgba(15, 23, 42, 0.4);
      border-radius: var(--radius-md);
      border: 1px solid var(--border);
    }
    
    .meta-box {
      display: flex;
      flex-direction: column;
    }
    
    .meta-label {
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      margin-bottom: 0.25rem;
    }
    
    .meta-value {
      font-weight: 600;
      font-size: 1.1rem;
    }
    
    .meta-sub {
      font-size: 0.8rem;
      color: var(--warning);
      margin-top: 0.25rem;
    }
    
    .section-title {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid var(--border);
    }
    
    .description-text {
      color: var(--text-muted);
      white-space: pre-line;
      line-height: 1.6;
    }
    
    .state-container {
      padding: 4rem 2rem;
      text-align: center;
      background: var(--surface);
      border-radius: var(--radius-lg);
      border: 1px dashed var(--border);
      max-width: 800px;
    }
    
    .state-container.error { color: var(--danger); border-color: rgba(239, 68, 68, 0.3); }
    
    .empty-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }
    
    .text-muted { color: var(--text-muted); }
  `
})
export class TaskDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private taskService = inject(TaskService);
  private toast = inject(ToastService);

  task = signal<Task | null>(null);
  isLoading = signal(true);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.taskService.getById(Number(id)).subscribe({
        next: (data) => {
          this.task.set(data);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
        }
      });
    } else {
      this.isLoading.set(false);
    }
  }

  formatStatus(status: string): string {
    const labels: Record<string, string> = {
      'todo': 'À faire',
      'in-progress': 'En cours',
      'done': 'Terminée'
    };
    return labels[status] || status;
  }

  onDelete() {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?') && this.task()) {
      this.taskService.delete(this.task()!.id).subscribe(() => {
        this.toast.success('Tâche supprimée');
        this.router.navigate(['/tasks']);
      });
    }
  }
}
