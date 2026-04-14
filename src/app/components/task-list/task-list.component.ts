import { Component, inject, OnInit, signal } from '@angular/core';
import { TaskService } from '../../services/task.service';
import { TaskCardComponent } from '../task-card/task-card.component';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TaskStatus, TaskPriority } from '../../models/task.interface';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [TaskCardComponent, RouterLink, FormsModule],
  template: `
    <div class="container pb-4">
      <div class="list-header">
        <h1 class="page-title">Mes Tâches</h1>
        <a routerLink="/tasks/new" class="btn btn-primary">+ Nouvelle Tâche</a>
      </div>

      <div class="filters-bar">
        <div class="search-box">
          <input 
            type="text" 
            class="form-control" 
            placeholder="Rechercher une tâche..." 
            [(ngModel)]="searchTerm"
          >
        </div>
        
        <div class="filter-group">
          <select class="form-control filter-select" [(ngModel)]="statusFilter">
            <option value="all">Tous les statuts</option>
            <option value="todo">À faire</option>
            <option value="in-progress">En cours</option>
            <option value="done">Terminée</option>
          </select>
          
          <select class="form-control filter-select" [(ngModel)]="priorityFilter">
            <option value="all">Toutes priorités</option>
            <option value="high">Haute</option>
            <option value="medium">Moyenne</option>
            <option value="low">Basse</option>
          </select>

          <div class="view-toggle">
            <button class="btn btn-outline btn-icon" [class.active]="viewMode() === 'grid'" (click)="viewMode.set('grid')">
              grid
            </button>
            <button class="btn btn-outline btn-icon" [class.active]="viewMode() === 'list'" (click)="viewMode.set('list')">
              list
            </button>
          </div>
        </div>
      </div>

      @if (taskService.loading()) {
        <div class="state-container">Chargement de vos tâches...</div>
      } @else if (taskService.error()) {
        <div class="state-container error">{{ taskService.error() }}</div>
      } @else if (filteredTasks.length === 0) {
        <div class="state-container empty">
          <div class="empty-icon">📝</div>
          <h3>Aucune tâche trouvée</h3>
          <p class="text-muted">Créez une nouvelle tâche ou modifiez vos filtres.</p>
        </div>
      } @else {
        <div [class]="viewMode() === 'grid' ? 'tasks-grid' : 'tasks-list'">
          @for (task of filteredTasks; track task.id) {
            <app-task-card 
              [task]="task"
              (statusChange)="onStatusChange($event.id, $event.status)"
              (delete)="onDelete($event)"
              (edit)="onEdit($event)"
            />
          }
        </div>
      }
    </div>
  `,
  styles: `
    .list-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }
    .page-title {
      font-size: 1.875rem;
      font-weight: 700;
    }
    .pb-4 { padding-bottom: 2rem; }
    
    .filters-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      gap: 1rem;
      flex-wrap: wrap;
      background: var(--surface);
      padding: 1rem;
      border-radius: var(--radius-lg);
      border: 1px solid var(--border);
    }
    
    .search-box {
      flex: 1;
      min-width: 250px;
    }
    
    .filter-group {
      display: flex;
      gap: 1rem;
      align-items: center;
      flex-wrap: wrap;
    }
    
    .filter-select {
      width: auto;
      min-width: 150px;
    }
    
    .view-toggle {
      display: flex;
      gap: 0.25rem;
      background: rgba(0, 0, 0, 0.2);
      padding: 0.25rem;
      border-radius: var(--radius-md);
    }
    
    .btn-icon {
      padding: 0.25rem 0.5rem;
      font-size: 0.8rem;
    }
    
    .btn-icon.active {
      background-color: var(--primary);
      color: white;
      border-color: var(--primary);
    }
    
    .tasks-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }
    
    .tasks-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    
    .state-container {
      padding: 4rem 2rem;
      text-align: center;
      background: var(--surface);
      border-radius: var(--radius-lg);
      border: 1px dashed var(--border);
    }
    
    .state-container.error { color: var(--danger); }
    
    .empty-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
      opacity: 0.5;
    }
    
    .text-muted { color: var(--text-muted); }
  `
})
export class TaskListComponent implements OnInit {
  taskService = inject(TaskService);
  router = inject(Router);

  searchTerm = '';
  statusFilter: TaskStatus | 'all' = 'all';
  priorityFilter: TaskPriority | 'all' = 'all';
  
  viewMode = signal<'grid' | 'list'>('grid');

  get filteredTasks(): any[] {
    let tasks = this.taskService.tasks();
    const search = this.searchTerm.toLowerCase();
    const status = this.statusFilter;
    const priority = this.priorityFilter;

    if (search) {
      tasks = tasks.filter(t => 
        t.title.toLowerCase().includes(search) || 
        t.description.toLowerCase().includes(search)
      );
    }

    if (status !== 'all') {
      tasks = tasks.filter(t => t.status === status);
    }

    if (priority !== 'all') {
      tasks = tasks.filter(t => t.priority === priority);
    }

    return tasks;
  }

  ngOnInit() {
    this.taskService.loadTasks();
  }

  onStatusChange(id: number, status: TaskStatus) {
    this.taskService.updateStatus(id, status).subscribe();
  }

  onDelete(id: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
      this.taskService.delete(id).subscribe();
    }
  }

  onEdit(id: number) {
    this.router.navigate(['/tasks', id, 'edit']);
  }
}
