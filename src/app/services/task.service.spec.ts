import { TestBed } from '@angular/core/testing';
import { TaskService } from './task.service';
import { Task } from '../models/task.interface';

describe('TaskService', () => {
  let service: TaskService;

  beforeEach(() => {
    // Nettoyer le localStorage avant chaque test
    localStorage.removeItem('taskboard_tasks');
    localStorage.removeItem('taskboard_users');
    localStorage.removeItem('auth');

    TestBed.configureTestingModule({});
    service = TestBed.inject(TaskService);
  });

  afterEach(() => {
    localStorage.removeItem('taskboard_tasks');
    localStorage.removeItem('taskboard_users');
    localStorage.removeItem('auth');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load tasks from localStorage', () => {
    service.loadTasks();
    // Les seed tasks sont chargées par défaut
    expect(service.tasks().length).toBeGreaterThan(0);
  });

  it('should delete a task', () => {
    // Injecter une tâche directement dans le signal
    service['_tasks'].set([{
      id: 999,
      title: 'To Delete',
      description: '',
      status: 'todo',
      priority: 'low',
      dueDate: '2026-04-01',
      userId: 1,
      createdAt: '2026-03-25'
    }]);

    // Ajouter aussi dans localStorage
    localStorage.setItem('taskboard_tasks', JSON.stringify(service.tasks()));

    service.delete(999).subscribe();

    expect(service.tasks().length).toBe(0);
  });

  it('should compute completion rate', () => {
    service['_tasks'].set([
      { id: 1, title: 'A', description: '', status: 'done', priority: 'low', dueDate: '', userId: 1, createdAt: '' },
      { id: 2, title: 'B', description: '', status: 'todo', priority: 'low', dueDate: '', userId: 1, createdAt: '' },
      { id: 3, title: 'C', description: '', status: 'done', priority: 'low', dueDate: '', userId: 1, createdAt: '' }
    ]);

    expect(service.completionRate()).toBe(67);
    expect(service.doneCount()).toBe(2);
    expect(service.todoCount()).toBe(1);
    expect(service.totalCount()).toBe(3);
  });
});
