import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { Task, TaskStatus } from '../../models/task.interface';
import { PriorityLabelPipe } from '../../pipes/priority-label.pipe';
import { DatePipe, NgClass } from '@angular/common';

@Component({
  selector: 'app-task-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PriorityLabelPipe, DatePipe, NgClass],
  template: `
    <div class="card task-card">
      <div class="task-header">
        <span class="badge" [ngClass]="'badge-' + task().status">
          {{ formatStatus(task().status) }}
        </span>
        <span class="badge" [ngClass]="'badge-' + task().priority">
          {{ task().priority | priorityLabel }}
        </span>
      </div>
      
      <h4 class="task-title">{{ task().title }}</h4>
      <p class="task-desc line-clamp">{{ task().description }}</p>
      
      <div class="task-meta">
        <div class="meta-item">
          <span class="meta-icon">📅</span>
          {{ task().dueDate | date:'dd MMM yyyy' }}
        </div>
      </div>
      
      <div class="task-actions">
        <select 
          class="status-select form-control" 
          [value]="task().status"
          (change)="onStatusChange($event)">
          <option value="todo">À faire</option>
          <option value="in-progress">En cours</option>
          <option value="done">Terminée</option>
        </select>
        
        <div class="action-buttons">
          <button class="btn btn-outline btn-sm" (click)="edit.emit(task().id)">Éditer</button>
          <button class="btn btn-danger btn-sm" (click)="delete.emit(task().id)">Supprimer</button>
        </div>
      </div>
    </div>
  `,
  styles: `
    .task-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .task-card:hover {
      box-shadow: var(--shadow-lg);
    }
    .task-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 1rem;
    }
    .task-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--text-main);
      margin-bottom: 0.5rem;
    }
    .task-desc {
      color: var(--text-muted);
      font-size: 0.875rem;
      margin-bottom: 1.5rem;
      flex-grow: 1;
    }
    .line-clamp {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      -webkit-box-orient: vertical;  
      overflow: hidden;
    }
    .task-meta {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
      font-size: 0.8rem;
      color: var(--text-muted);
    }
    .meta-item {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }
    .task-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid var(--border);
      padding-top: 1rem;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .action-buttons {
      display: flex;
      gap: 0.5rem;
    }
    .status-select {
      width: auo;
      padding: 0.25rem 0.5rem;
      font-size: 0.8rem;
    }
    .btn-sm {
      padding: 0.25rem 0.5rem;
      font-size: 0.8rem;
    }
  `
})
export class TaskCardComponent {
  task = input.required<Task>();
  
  statusChange = output<{id: number, status: TaskStatus}>();
  delete = output<number>();
  edit = output<number>();

  formatStatus(status: string): string {
    const labels: Record<string, string> = {
      'todo': 'À faire',
      'in-progress': 'En cours',
      'done': 'Terminée'
    };
    return labels[status] || status;
  }

  onStatusChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.statusChange.emit({
      id: this.task().id,
      status: select.value as TaskStatus
    });
  }
}
