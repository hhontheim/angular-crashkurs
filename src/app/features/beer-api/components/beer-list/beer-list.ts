import { Component, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BeerService } from '../../services/beer';
import { Beer, Brewery } from '../../models/beer.model';
import { BeerFilter, QueryType } from '../../models/beer-filter.model';
import { BeerSearch } from '../beer-search/beer-search';
import { BeerDetail } from '../beer-detail/beer-detail';

/**
 * Beer List Component
 *
 * Hauptseite für das Beer API Feature
 * Koordiniert die Interaction zwischen:
 * - BeerSearch (Such- und Filterkomponente)
 * - BeerDetail (Detailansicht)
 * - BeerService (API-Kommunikation)
 *
 * Features:
 * - TOP 10 / TOP 5 Biere anzeigen
 * - Brauereien nach Location
 * - Deutsche Biere & Brauereien
 * - Filtern mit BeerSearch Component
 * - Detail-Ansicht mit BeerDetail Component
 *
 * Demonstriert:
 * - Component Composition
 * - Event Handling zwischen Parent-Child Components
 * - Service Integration
 * - Reactive State mit Signals
 * - One-Way und Two-Way Data Binding
 * - Pipes (DecimalPipe)
 */
@Component({
  selector: 'app-beer-list',
  imports: [CommonModule, DecimalPipe, FormsModule, BeerSearch, BeerDetail],
  templateUrl: './beer-list.html',
  styleUrl: './beer-list.css',
})
export class BeerList {
  // Active Query State
  activeQuery = signal<QueryType>('top10');

  // Location Input (Two-Way Binding)
  locationInput = signal<string>('');

  // View State
  showBreweries = signal<boolean>(false);
  isDetailOpen = signal<boolean>(false);

  // Original Data (für Client-Side Filtering)
  private originalBeers = signal<Beer[]>([]);

  constructor(public beerService: BeerService) {
    // Initial load
    this.loadTop10Beers();
  }

  /**
   * Lädt TOP 10 Biere
   */
  loadTop10Beers(): void {
    this.activeQuery.set('top10');
    this.showBreweries.set(false);
    this.beerService.getTop10Beers().subscribe(beers => {
      this.originalBeers.set(beers);
    });
  }

  /**
   * Lädt TOP 5 Biere
   */
  loadTop5Beers(): void {
    this.activeQuery.set('top5');
    this.showBreweries.set(false);
    this.beerService.getTop5Beers().subscribe(beers => {
      this.originalBeers.set(beers);
    });
  }

  /**
   * Lädt Brauereien nach Location
   */
  loadBreweriesByLocation(): void {
    const location = this.locationInput();
    if (!location || location.trim() === '') {
      return;
    }

    this.activeQuery.set('location');
    this.showBreweries.set(true);
    this.beerService.getBreweriesByLocation(location).subscribe();
  }

  /**
   * Lädt alle deutschen Biere
   */
  loadGermanBeers(): void {
    this.activeQuery.set('germany-beers');
    this.showBreweries.set(false);
    this.beerService.getGermanBeers().subscribe(beers => {
      this.originalBeers.set(beers);
    });
  }

  /**
   * Lädt alle deutschen Brauereien
   */
  loadGermanBreweries(): void {
    this.activeQuery.set('germany-breweries');
    this.showBreweries.set(true);
    this.beerService.getGermanBreweries().subscribe();
  }

  /**
   * Handler für Filter-Änderungen von BeerSearch Component
   */
  onFilterChange(filter: BeerFilter): void {
    this.activeQuery.set('search');
    // Restore original beers before filtering
    this.beerService.beers.set([...this.originalBeers()]);
    // Apply client-side filtering
    this.beerService.filterBeers(filter);
  }

  /**
   * Handler für Filter-Reset von BeerSearch Component
   */
  onResetFilters(): void {
    this.beerService.beers.set([...this.originalBeers()]);
    this.loadTop10Beers();
  }

  /**
   * Wählt ein Bier für die Detail-Ansicht
   */
  selectBeer(beer: Beer): void {
    this.beerService.selectBeer(beer);
    this.isDetailOpen.set(true);
  }

  /**
   * Schließt die Detail-Ansicht
   */
  closeDetail(): void {
    this.isDetailOpen.set(false);
    this.beerService.clearSelection();
  }

  /**
   * Wählt eine Brauerei aus (optional für spätere Erweiterung)
   */
  selectBrewery(brewery: Brewery): void {
    console.log('Brauerei ausgewählt:', brewery);
    // Kann später für Brauerei-Details erweitert werden
  }

  /**
   * Hilfsmethode: Prüft ob ein Wert vorhanden ist
   */
  hasValue(value: any): boolean {
    return value !== null && value !== undefined && value !== '';
  }
}
