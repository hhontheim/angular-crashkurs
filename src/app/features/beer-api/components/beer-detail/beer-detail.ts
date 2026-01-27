import { Component, input, output } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { Beer } from '../../models/beer.model';

/**
 * Beer Detail Component
 *
 * Zeigt detaillierte Informationen zu einem ausgewählten Bier
 *
 * Features:
 * - Modal-Ansicht mit allen Beer-Details
 * - Statistiken (ABV, IBU, etc.)
 * - Beschreibung und zusätzliche Infos
 * - Schließen-Button
 *
 * Demonstriert:
 * - Input Signals mit input()
 * - Output Events mit output()
 * - Pipes (DecimalPipe)
 * - Conditional Rendering mit @if
 */
@Component({
  selector: 'app-beer-detail',
  imports: [CommonModule, DecimalPipe],
  templateUrl: './beer-detail.html',
  styleUrl: './beer-detail.css',
})
export class BeerDetail {
  // Input Properties
  beer = input.required<Beer>();
  isOpen = input<boolean>(false);

  // Output Events
  close = output<void>();

  /**
   * Schließt das Modal
   */
  onClose(): void {
    this.close.emit();
  }

  /**
   * Verhindert Event-Propagation beim Klick auf Modal-Content
   */
  onContentClick(event: MouseEvent): void {
    event.stopPropagation();
  }

  /**
   * Prüft ob ein Wert vorhanden ist
   */
  hasValue(value: any): boolean {
    return value !== null && value !== undefined && value !== '';
  }

  /**
   * Formatiert ein Datum (falls vorhanden)
   */
  formatDate(date: string | undefined): string {
    if (!date) return 'Unbekannt';
    return date;
  }
}
