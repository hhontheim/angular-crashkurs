import { Component, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BeerFilter } from '../../models/beer-filter.model';

/**
 * Beer Search Component
 *
 * Stellt Such- und Filterfunktionen für Biere bereit
 *
 * Features:
 * - Suche nach Name, Brauerei, Stil
 * - Filter nach ABV und IBU
 * - Region-Filter
 * - Events für Filter-Änderungen
 *
 * Demonstriert:
 * - Two-Way Data Binding mit [(ngModel)]
 * - Event Emitter mit output()
 * - Reactive Signals
 */
@Component({
  selector: 'app-beer-search',
  imports: [FormsModule, CommonModule],
  templateUrl: './beer-search.html',
  styleUrl: './beer-search.css',
})
export class BeerSearch {
  // Output Events
  filterChange = output<BeerFilter>();
  resetFilters = output<void>();

  // Filter Signals (Two-Way Data Binding)
  name = signal<string>('');
  brewery = signal<string>('');
  style = signal<string>('');
  region = signal<string>('');
  minAbv = signal<number | undefined>(undefined);
  maxAbv = signal<number | undefined>(undefined);
  minIbu = signal<number | undefined>(undefined);
  maxIbu = signal<number | undefined>(undefined);

  // UI State
  isExpanded = signal<boolean>(true);

  /**
   * Erstellt Filter-Objekt aus aktuellen Werten
   */
  private buildFilter(): BeerFilter {
    return {
      name: this.name() || undefined,
      brewery: this.brewery() || undefined,
      style: this.style() || undefined,
      region: this.region() || undefined,
      minAbv: this.minAbv(),
      maxAbv: this.maxAbv(),
      minIbu: this.minIbu(),
      maxIbu: this.maxIbu(),
    };
  }

  /**
   * Wendet aktuelle Filter an
   */
  applyFilters(): void {
    const filter = this.buildFilter();
    this.filterChange.emit(filter);
  }

  /**
   * Setzt alle Filter zurück
   */
  reset(): void {
    this.name.set('');
    this.brewery.set('');
    this.style.set('');
    this.region.set('');
    this.minAbv.set(undefined);
    this.maxAbv.set(undefined);
    this.minIbu.set(undefined);
    this.maxIbu.set(undefined);

    this.resetFilters.emit();
  }

  /**
   * Toggle Expand/Collapse
   */
  toggleExpanded(): void {
    this.isExpanded.set(!this.isExpanded());
  }

  /**
   * Prüft ob Filter aktiv sind
   */
  hasActiveFilters(): boolean {
    return !!(
      this.name() ||
      this.brewery() ||
      this.style() ||
      this.region() ||
      this.minAbv() !== undefined ||
      this.maxAbv() !== undefined ||
      this.minIbu() !== undefined ||
      this.maxIbu() !== undefined
    );
  }
}
