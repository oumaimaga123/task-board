import { Injectable, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, throwError, delay } from 'rxjs';
import { User, LoginRequest, AuthState } from '../models/user.interface';

// Données initiales (seed) - chargées uniquement si localStorage est vide
const SEED_USERS: (User & { password: string })[] = [
  { id: 1, name: 'Ahmed Bennani', email: 'ahmed@mail.com', password: '123456' },
  { id: 2, name: 'Sara Alaoui', email: 'sara@mail.com', password: '123456' }
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private router = inject(Router);
  private readonly USERS_KEY = 'taskboard_users';
  private readonly AUTH_KEY = 'auth';

  private _authState = signal<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false
  });

  readonly authState = this._authState.asReadonly();
  readonly currentUser = computed(() => this._authState().user);
  readonly isAuthenticated = computed(() => this._authState().isAuthenticated);
  readonly userName = computed(() => this._authState().user?.name ?? '');

  constructor() {
    this.initSeedUsers();
    this.loadFromStorage();
  }

  /** Initialise les utilisateurs par défaut si localStorage est vide */
  private initSeedUsers(): void {
    const existing = localStorage.getItem(this.USERS_KEY);
    if (!existing) {
      localStorage.setItem(this.USERS_KEY, JSON.stringify(SEED_USERS));
    }
  }

  /** Récupère tous les utilisateurs depuis localStorage */
  private getUsers(): (User & { password: string })[] {
    try {
      const data = localStorage.getItem(this.USERS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /** Sauvegarde les utilisateurs dans localStorage */
  private saveUsers(users: (User & { password: string })[]): void {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  }

  login(credentials: LoginRequest): Observable<User> {
    const users = this.getUsers();
    const found = users.find(
      u => u.email === credentials.email && u.password === credentials.password
    );

    if (!found) {
      return throwError(() => new Error('Email ou mot de passe incorrect'));
    }

    const user: User = { id: found.id, name: found.name, email: found.email };
    const token = 'fake-jwt-' + btoa(user.email + ':' + Date.now());

    this._authState.set({ user, token, isAuthenticated: true });
    localStorage.setItem(this.AUTH_KEY, JSON.stringify(this._authState()));

    return of(user).pipe(delay(300)); // Petit délai pour simuler un appel réseau
  }

  register(name: string, email: string, password: string): Observable<User> {
    const users = this.getUsers();

    // Vérifier si l'email existe déjà
    if (users.some(u => u.email === email)) {
      return throwError(() => new Error('Cet email est déjà utilisé'));
    }

    // Générer un nouvel ID
    const maxId = users.reduce((max, u) => {
      const numId = typeof u.id === 'number' ? u.id : parseInt(String(u.id), 10) || 0;
      return numId > max ? numId : max;
    }, 0);
    const newId = maxId + 1;

    const newUser = { id: newId, name, email, password };
    users.push(newUser);
    this.saveUsers(users);

    const user: User = { id: newId, name, email };
    const token = 'fake-jwt-' + btoa(user.email + ':' + Date.now());

    this._authState.set({ user, token, isAuthenticated: true });
    localStorage.setItem(this.AUTH_KEY, JSON.stringify(this._authState()));

    return of(user).pipe(delay(300));
  }

  logout(): void {
    this._authState.set({ user: null, token: null, isAuthenticated: false });
    localStorage.removeItem(this.AUTH_KEY);
    this.router.navigate(['/login']);
  }

  private loadFromStorage(): void {
    try {
      const data = localStorage.getItem(this.AUTH_KEY);
      if (data) {
        this._authState.set(JSON.parse(data));
      }
    } catch {
      this.logout();
    }
  }
}
