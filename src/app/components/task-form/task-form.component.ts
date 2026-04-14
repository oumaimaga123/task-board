import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TaskService } from '../../services/task.service';
import { ToastService } from '../../services/toast.service';
import { TaskStatus, TaskPriority } from '../../models/task.interface';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="container pb-4">
      <div class="form-header">
        <a routerLink="/tasks" class="back-link">← Retour aux tâches</a>
        <h1 class="page-title">{{ isEditMode() ? 'Éditer la tâche' : 'Nouvelle Tâche' }}</h1>
      </div>

      <div class="card form-card">
        @if (isLoadingData()) {
          <div class="text-center p-4">Chargement des données de la tâche...</div>
        } @else {
          <form [formGroup]="taskForm" (ngSubmit)="onSubmit()">
            
            <div class="form-group">
              <label class="form-label" for="title">Titre <span class="text-danger">*</span></label>
              <input 
                id="title" 
                type="text" 
                class="form-control" 
                formControlName="title" 
                placeholder="Ex: Refonte de la page d'accueil"
                [class.is-invalid]="taskForm.get('title')?.invalid && taskForm.get('title')?.touched"
              >
              @if (taskForm.get('title')?.invalid && taskForm.get('title')?.touched) {
                <div class="text-danger mt-1 text-sm">Le titre est requis</div>
              }
            </div>

            <div class="form-group">
              <label class="form-label" for="description">Description</label>
              <textarea 
                id="description" 
                class="form-control" 
                formControlName="description" 
                rows="4"
                placeholder="Détails de la tâche..."
              ></textarea>
            </div>
            
            <div class="form-row">
              <div class="form-group col">
                <label class="form-label" for="status">Statut</label>
                <select id="status" class="form-control" formControlName="status">
                  <option value="todo">À faire</option>
                  <option value="in-progress">En cours</option>
                  <option value="done">Terminée</option>
                </select>
              </div>

              <div class="form-group col">
                <label class="form-label" for="priority">Priorité</label>
                <select id="priority" class="form-control" formControlName="priority">
                  <option value="low">Basse</option>
                  <option value="medium">Moyenne</option>
                  <option value="high">Haute</option>
                </select>
              </div>

              <div class="form-group col">
                <label class="form-label" for="dueDate">Date d'échéance <span class="text-danger">*</span></label>
                <input 
                  id="dueDate" 
                  type="date" 
                  class="form-control" 
                  formControlName="dueDate"
                  [class.is-invalid]="taskForm.get('dueDate')?.invalid && taskForm.get('dueDate')?.touched"
                >
                @if (taskForm.get('dueDate')?.invalid && taskForm.get('dueDate')?.touched) {
                  <div class="text-danger mt-1 text-sm">Une date est requise</div>
                }
              </div>
            </div>

            <div class="form-actions mt-4">
              <a routerLink="/tasks" class="btn btn-outline">Annuler</a>
              <button 
                type="submit" 
                class="btn btn-primary" 
                [disabled]="taskForm.invalid || isSaving()"
              >
                @if (isSaving()) {
                  Enregistrement...
                } @else {
                  {{ isEditMode() ? 'Mettre à jour' : 'Créer la tâche' }}
                }
              </button>
            </div>
          </form>
        }
      </div>
    </div>
  `,
  styles: `
    .form-header {
      margin-bottom: 2rem;
    }
    .back-link {
      display: inline-block;
      margin-bottom: 1rem;
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    .back-link:hover { color: var(--primary); }
    .page-title {
      font-size: 1.875rem;
      font-weight: 700;
    }
    .pb-4 { padding-bottom: 2rem; }
    
    .form-card {
      max-width: 800px;
    }
    
    .form-row {
      display: flex;
      gap: 1.5rem;
      flex-wrap: wrap;
    }
    .col {
      flex: 1;
      min-width: 200px;
    }
    
    .text-danger { color: var(--danger); }
    .mt-1 { margin-top: 0.25rem; }
    .mt-4 { margin-top: 2rem; }
    .text-sm { font-size: 0.875rem; }
    
    .is-invalid { border-color: var(--danger); }
    .is-invalid:focus { box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.2); }
    
    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--border);
    }
  `
})
export class TaskFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private taskService = inject(TaskService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);

  isEditMode = signal(false);
  taskId = signal<number | null>(null);
  isLoadingData = signal(false);
  isSaving = signal(false);
  
  hasUnsavedChanges = false;

  taskForm = this.fb.nonNullable.group({
    title: ['', Validators.required],
    description: [''],
    status: ['todo' as TaskStatus],
    priority: ['medium' as TaskPriority],
    dueDate: ['', Validators.required]
  });

  ngOnInit() {
    this.taskForm.valueChanges.subscribe(() => {
      if (this.taskForm.dirty) {
        this.hasUnsavedChanges = true;
      }
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.taskId.set(Number(id));
      this.loadTaskData(Number(id));
    }
  }

  loadTaskData(id: number) {
    this.isLoadingData.set(true);
    this.taskService.getById(id).subscribe({
      next: (task) => {
        this.taskForm.patchValue({
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          dueDate: task.dueDate
        });
        this.isLoadingData.set(false);
        this.hasUnsavedChanges = false; // Reset after patching
      },
      error: () => {
        this.toast.error('Tâche introuvable');
        this.router.navigate(['/tasks']);
      }
    });
  }

  onSubmit() {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    const formValue = this.taskForm.getRawValue();

    let request$: Observable<any>;

    if (this.isEditMode() && this.taskId()) {
      request$ = this.taskService.update(this.taskId()!, formValue);
    } else {
      request$ = this.taskService.create(formValue);
    }

    request$.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.hasUnsavedChanges = false;
        this.toast.success(this.isEditMode() ? 'Tâche mise à jour' : 'Tâche créée avec succès');
        this.router.navigate(['/tasks']);
      },
      error: () => {
        this.isSaving.set(false);
        this.toast.error('Une erreur est survenue');
      }
    });
  }

  // Utilisé par un potentiel guard CanDeactivate
  canDeactivate(): boolean {
    if (this.hasUnsavedChanges) {
      return confirm('Vous avez des modifications non enregistrées. Êtes-vous sûr de vouloir quitter ?');
    }
    return true;
  }
}
