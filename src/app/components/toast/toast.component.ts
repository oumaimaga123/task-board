import { Component, inject } from '@angular/core';
import { ToastService, ToastMessage } from '../../services/toast.service';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [NgClass],
  template: `
    <div class="toast-container">
      @for (toast of toastService.toasts(); track toast.id) {
        <div 
          class="toast-item slide-in" 
          [ngClass]="{
            'toast-success': toast.type === 'success',
            'toast-error': toast.type === 'error',
            'toast-info': toast.type === 'info'
          }">
          
          <div class="toast-icon">
            @if (toast.type === 'success') {
              <span>✓</span>
            } @else if (toast.type === 'error') {
              <span>✕</span>
            } @else {
              <span>ℹ</span>
            }
          </div>
          
          <div class="toast-content">{{ toast.message }}</div>
          
          <button class="toast-close" (click)="toastService.remove(toast.id)">×</button>
        </div>
      }
    </div>
  `,
  styles: `
    .toast-container {
      position: fixed;
      bottom: 1.5rem;
      right: 1.5rem;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      pointer-events: none;
    }
    
    .toast-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem 1.25rem;
      border-radius: var(--radius-md);
      background-color: var(--surface);
      color: var(--text-main);
      box-shadow: var(--shadow-lg);
      border-left: 4px solid transparent;
      min-width: 300px;
      max-width: 450px;
      pointer-events: auto;
    }
    
    .toast-success { border-left-color: var(--success); }
    .toast-error { border-left-color: var(--danger); }
    .toast-info { border-left-color: var(--info); }
    
    .toast-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      font-weight: bold;
    }
    
    .toast-success .toast-icon { color: var(--success); }
    .toast-error .toast-icon { color: var(--danger); }
    .toast-info .toast-icon { color: var(--info); }
    
    .toast-content {
      flex: 1;
      font-size: 0.9rem;
      font-weight: 500;
    }
    
    .toast-close {
      background: none;
      border: none;
      color: var(--text-muted);
      font-size: 1.25rem;
      cursor: pointer;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: color 0.2s;
    }
    
    .toast-close:hover {
      color: var(--text-main);
    }
    
    .slide-in {
      animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `
})
export class ToastComponent {
  toastService = inject(ToastService);
}
