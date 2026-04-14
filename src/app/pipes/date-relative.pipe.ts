import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'dateRelative', standalone: true })
export class DateRelativePipe implements PipeTransform {
  transform(value: string | Date): string {
    if (!value) return '';
    
    const date = new Date(value);
    const now = new Date();
    
    // Reset time for both dates to only compare days
    now.setHours(0, 0, 0, 0);
    const dateCopy = new Date(date);
    dateCopy.setHours(0, 0, 0, 0);
    
    const diffTime = dateCopy.getTime() - now.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Aujourd'hui";
    if (diffDays === 1) return "Demain";
    if (diffDays === -1) return "Hier";
    
    if (diffDays > 1) return `Dans ${diffDays} jours`;
    return `En retard de ${Math.abs(diffDays)} jours`;
  }
}
