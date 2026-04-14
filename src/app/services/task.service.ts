import { Injectable, inject, signal, computed } from '@angular/core';
import { Observable, of, throwError, delay, tap } from 'rxjs';
import { Task, TaskStatus } from '../models/task.interface';
import { AuthService } from './auth.service';

// Données initiales (seed) - chargées uniquement si localStorage est vide
const SEED_TASKS: Task[] = [
  {
    id: 1,
    title: 'Configurer le projet Angular',
    description: 'Installer Angular CLI et creer le projet task-board',
    status: 'done',
    priority: 'high',
    dueDate: '2026-04-01',
    userId: 1,
    createdAt: '2026-03-25'
  },
  {
    id: 2,
    title: "Implementer le service d'authentification",
    description: 'Creer AuthService avec login, register et logout',
    status: 'in-progress',
    priority: 'high',
    dueDate: '2026-04-05',
    userId: 1,
    createdAt: '2026-03-26'
  },
  {
    id: 3,
    title: 'Creer les composants du dashboard',
    description: 'Dashboard avec statistiques et graphiques',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-04-10',
    userId: 1,
    createdAt: '2026-03-27'
  },
  {
    id: 4,
    title: 'Ecrire les tests unitaires',
    description: 'Tester TaskService et AuthService avec Jasmine',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-04-15',
    userId: 2,
    createdAt: '2026-03-28'
  },
  {
    id: 5,
    title: 'Deployer sur Vercel',
    description: 'Build de production et deploiement',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-04-20',
    userId: 2,
    createdAt: '2026-03-29'
  }
];

@Injectable({ providedIn: 'root' })
export class TaskService {
  private authService = inject(AuthService);
  private readonly TASKS_KEY = 'taskboard_tasks';

  private _tasks = signal<Task[]>([]);
  private _loaded = signal(false);
  loading = signal(false);
  error = signal<string | null>(null);

  readonly tasks = this._tasks.asReadonly();

  readonly todoCount = computed(() =>
    this._tasks().filter(t => t.status === 'todo').length
  );

  readonly inProgressCount = computed(() =>
    this._tasks().filter(t => t.status === 'in-progress').length
  );

  readonly doneCount = computed(() =>
    this._tasks().filter(t => t.status === 'done').length
  );

  readonly totalCount = computed(() => this._tasks().length);

  readonly completionRate = computed(() => {
    const total = this.totalCount();
    return total === 0 ? 0 : Math.round((this.doneCount() / total) * 100);
  });

  constructor() {
    this.initSeedTasks();
  }

  /** Initialise les tâches par défaut si localStorage est vide */
  private initSeedTasks(): void {
    const existing = localStorage.getItem(this.TASKS_KEY);
    if (!existing) {
      localStorage.setItem(this.TASKS_KEY, JSON.stringify(SEED_TASKS));
    }
  }

  /** Récupère toutes les tâches depuis localStorage */
  private getAllTasks(): Task[] {
    try {
      const data = localStorage.getItem(this.TASKS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /** Sauvegarde toutes les tâches dans localStorage */
  private saveTasks(tasks: Task[]): void {
    localStorage.setItem(this.TASKS_KEY, JSON.stringify(tasks));
  }

  /** Génère le prochain ID disponible */
  private nextId(): number {
    const tasks = this.getAllTasks();
    const maxId = tasks.reduce((max, t) => {
      const numId = typeof t.id === 'number' ? t.id : parseInt(String(t.id), 10) || 0;
      return numId > max ? numId : max;
    }, 0);
    return maxId + 1;
  }

  loadTasks(): void {
    if (this._loaded()) return;

    this.loading.set(true);
    this.error.set(null);

    try {
      const allTasks = this.getAllTasks();
      const userId = this.authService.currentUser()?.id;

      // Filtrer par userId si connecté
      const tasks = userId
        ? allTasks.filter(t => t.userId == userId)
        : allTasks;

      this._tasks.set(tasks);
      this.loading.set(false);
      this._loaded.set(true);
    } catch {
      this.loading.set(false);
      this.error.set('Impossible de charger les tâches');
    }
  }

  getById(id: number): Observable<Task> {
    const allTasks = this.getAllTasks();
    const task = allTasks.find(t => t.id == id);

    if (!task) {
      return throwError(() => new Error('Tâche introuvable'));
    }
    return of(task).pipe(delay(100));
  }

  create(task: Omit<Task, 'id' | 'createdAt' | 'userId'>): Observable<Task> {
    const newTask: Task = {
      ...task,
      id: this.nextId(),
      userId: this.authService.currentUser()?.id ?? 0,
      createdAt: new Date().toISOString().split('T')[0]
    };

    const allTasks = this.getAllTasks();
    allTasks.push(newTask);
    this.saveTasks(allTasks);

    // Mettre à jour le signal local
    this._tasks.update(list => [newTask, ...list]);

    return of(newTask).pipe(delay(200));
  }

  update(id: number, changes: Partial<Task>): Observable<Task> {
    const allTasks = this.getAllTasks();
    const index = allTasks.findIndex(t => t.id == id);

    if (index === -1) {
      return throwError(() => new Error('Tâche introuvable'));
    }

    const updated = { ...allTasks[index], ...changes };
    allTasks[index] = updated;
    this.saveTasks(allTasks);

    // Mettre à jour le signal local
    this._tasks.update(list =>
      list.map(t => t.id == id ? { ...t, ...changes } : t)
    );

    return of(updated).pipe(delay(200));
  }

  delete(id: number): Observable<void> {
    const allTasks = this.getAllTasks();
    const filtered = allTasks.filter(t => t.id != id);
    this.saveTasks(filtered);

    // Mettre à jour le signal local
    this._tasks.update(list => list.filter(t => t.id != id));

    return of(undefined).pipe(delay(200));
  }

  updateStatus(id: number, status: TaskStatus): Observable<Task> {
    return this.update(id, { status });
  }

  reload(): void {
    this._loaded.set(false);
    this.loadTasks();
  }
}
