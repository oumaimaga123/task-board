import { Component, input } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-stats-card',
  standalone: true,
  imports: [NgClass],
  template: `
    <div class="card stat-card" [ngClass]="colorClass()">
      <div class="stat-content">
        <h3 class="stat-label">{{ label() }}</h3>
        <div class="stat-value">{{ count() }}{{ suffix() }}</div>
      </div>
      <div class="stat-icon">
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styles: `
    .stat-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-lg);
    }
    .stat-label {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--text-muted);
      margin-bottom: 0.5rem;
    }
    .stat-value {
      font-size: 2rem;
      font-weight: 700;
      color: var(--text-main);
    }
    .stat-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 3rem;
      height: 3rem;
      border-radius: var(--radius-md);
      font-size: 1.5rem;
    }
    
    .color-primary .stat-icon { background-color: rgba(99, 102, 241, 0.1); color: var(--primary); }
    .color-success .stat-icon { background-color: rgba(16, 185, 129, 0.1); color: var(--success); }
    .color-warning .stat-icon { background-color: rgba(245, 158, 11, 0.1); color: var(--warning); }
    .color-info .stat-icon { background-color: rgba(59, 130, 246, 0.1); color: var(--info); }
  `
})
export class StatsCardComponent {
  count = input.required<number>();
  label = input.required<string>();
  colorClass = input<string>('color-primary');
  suffix = input<string>('');
}
