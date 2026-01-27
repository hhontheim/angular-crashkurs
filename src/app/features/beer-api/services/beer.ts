import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { Beer, Brewery } from '../models/beer.model';
import { BeerFilter } from '../models/beer-filter.model';

/**
 * Beer Service
 *
 * Verwaltet alle API-Calls für Beer-Daten
 * Verwendet die RapidAPI Beer-Live API
 * Host: beer-live.p.rapidapi.com
 */
@Injectable({
  providedIn: 'root',
})
export class BeerService {
  private readonly apiUrl = 'https://beer-live.p.rapidapi.com';
  private readonly apiKey = '1ca30e091cmsh6f30fa0642e799cp12927cjsnbc00034335e5';
  private readonly apiHost = 'beer-live.p.rapidapi.com';

  // Signals für State Management
  beers = signal<Beer[]>([]);
  breweries = signal<Brewery[]>([]);
  selectedBeer = signal<Beer | null>(null);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);

  // Mock Data Mode (wenn kein API-Key vorhanden)
  private readonly useMockData = false; // API-Key ist jetzt konfiguriert

  constructor(private http: HttpClient) {
    if (this.useMockData) {
      console.warn('⚠️ DEMO MODE: Kein RapidAPI-Key konfiguriert. Es werden Mock-Daten verwendet.');
      console.info('📝 So konfigurierst du deinen API-Key:');
      console.info('1. Gehe zu https://rapidapi.com/ChristianGitter/api/beer-live');
      console.info('2. Registriere dich und kopiere deinen API-Key');
      console.info('3. Füge den Key in src/app/features/beer-api/services/beer.ts ein');
    }
  }

  /**
   * Erstellt HTTP Headers mit RapidAPI Key
   */
  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'x-rapidapi-host': this.apiHost,
      'x-rapidapi-key': this.apiKey
    });
  }

  /**
   * Holt TOP 10 Biere
   */
  getTop10Beers(): Observable<Beer[]> {
    this.loading.set(true);
    this.error.set(null);

    // Mock Data Fallback
    if (this.useMockData) {
      return this.getMockBeers(10);
    }

    return this.http.get<Beer[]>(`${this.apiUrl}/top10`, {
      headers: this.getHeaders()
    }).pipe(
      tap(beers => {
        this.beers.set(beers);
        this.loading.set(false);
      }),
      catchError(error => {
        this.handleError('Fehler beim Laden der TOP 10 Biere', error);
        // Fallback zu Mock-Daten bei Fehler
        return this.getMockBeers(10);
      })
    );
  }

  /**
   * Holt TOP 5 Biere
   */
  getTop5Beers(): Observable<Beer[]> {
    this.loading.set(true);
    this.error.set(null);

    // Mock Data Fallback
    if (this.useMockData) {
      return this.getMockBeers(5);
    }

    return this.http.get<Beer[]>(`${this.apiUrl}/top5`, {
      headers: this.getHeaders()
    }).pipe(
      tap(beers => {
        this.beers.set(beers);
        this.loading.set(false);
      }),
      catchError(error => {
        this.handleError('Fehler beim Laden der TOP 5 Biere', error);
        return this.getMockBeers(5);
      })
    );
  }

  /**
   * Holt Brauereien nach Region/Location
   * Beispiel-Regionen: 'hessen', 'bayern', 'baden-wuerttemberg', etc.
   */
  getBreweriesByLocation(location: string): Observable<Brewery[]> {
    this.loading.set(true);
    this.error.set(null);

    // Mock Data Fallback
    if (this.useMockData) {
      return this.getMockBreweries(location);
    }

    return this.http.get<Brewery[]>(`${this.apiUrl}/brews/${location.toLowerCase()}`, {
      headers: this.getHeaders()
    }).pipe(
      tap(breweries => {
        this.breweries.set(breweries);
        this.loading.set(false);
      }),
      catchError(error => {
        this.handleError(`Fehler beim Laden der Brauereien in ${location}`, error);
        return this.getMockBreweries(location);
      })
    );
  }

  /**
   * Holt alle Biere aus Deutschland
   */
  getGermanBeers(): Observable<Beer[]> {
    this.loading.set(true);
    this.error.set(null);

    // Mock Data Fallback
    if (this.useMockData) {
      return this.getMockGermanBeers();
    }

    return this.http.get<Beer[]>(`${this.apiUrl}/beers/germany`, {
      headers: this.getHeaders()
    }).pipe(
      tap(beers => {
        this.beers.set(beers);
        this.loading.set(false);
      }),
      catchError(error => {
        this.handleError('Fehler beim Laden deutscher Biere', error);
        return this.getMockGermanBeers();
      })
    );
  }

  /**
   * Holt alle Brauereien in Deutschland
   */
  getGermanBreweries(): Observable<Brewery[]> {
    this.loading.set(true);
    this.error.set(null);

    // Mock Data Fallback
    if (this.useMockData) {
      return this.getMockGermanBreweries();
    }

    return this.http.get<Brewery[]>(`${this.apiUrl}/breweries/germany`, {
      headers: this.getHeaders()
    }).pipe(
      tap(breweries => {
        this.breweries.set(breweries);
        this.loading.set(false);
      }),
      catchError(error => {
        this.handleError('Fehler beim Laden deutscher Brauereien', error);
        return this.getMockGermanBreweries();
      })
    );
  }

  /**
   * Filtert Biere basierend auf Filter-Kriterien (Client-seitig)
   */
  filterBeers(filter: BeerFilter): void {
    const allBeers = this.beers();

    let filtered = allBeers.filter(beer => {
      let matches = true;

      if (filter.name) {
        matches = matches && beer.name.toLowerCase().includes(filter.name.toLowerCase());
      }

      if (filter.brewery) {
        matches = matches && (beer.brewery?.toLowerCase().includes(filter.brewery.toLowerCase()) ?? false);
      }

      if (filter.style) {
        matches = matches && (beer.style?.toLowerCase().includes(filter.style.toLowerCase()) ?? false);
      }

      if (filter.region) {
        matches = matches && (beer.region?.toLowerCase().includes(filter.region.toLowerCase()) ?? false);
      }

      if (filter.minAbv !== undefined && beer.abv !== undefined) {
        matches = matches && beer.abv >= filter.minAbv;
      }

      if (filter.maxAbv !== undefined && beer.abv !== undefined) {
        matches = matches && beer.abv <= filter.maxAbv;
      }

      if (filter.minIbu !== undefined && beer.ibu !== undefined) {
        matches = matches && beer.ibu >= filter.minIbu;
      }

      if (filter.maxIbu !== undefined && beer.ibu !== undefined) {
        matches = matches && beer.ibu <= filter.maxIbu;
      }

      return matches;
    });

    this.beers.set(filtered);
  }

  /**
   * Wählt ein Bier für die Detail-Ansicht aus
   */
  selectBeer(beer: Beer): void {
    this.selectedBeer.set(beer);
  }

  /**
   * Löscht die Auswahl
   */
  clearSelection(): void {
    this.selectedBeer.set(null);
  }

  /**
   * Zentrale Error-Handling-Methode
   */
  private handleError(message: string, error: any): void {
    console.error(message, error);

    let errorMessage = message;

    if (error.status === 0) {
      errorMessage = 'Keine Verbindung zur API möglich. Bitte prüfe deine Internetverbindung.';
    } else if (error.status === 401 || error.status === 403) {
      errorMessage = 'API-Key ist ungültig oder fehlt. Bitte konfiguriere deinen RapidAPI-Key.';
    } else if (error.status === 429) {
      errorMessage = 'API-Rate-Limit erreicht. Bitte warte einen Moment.';
    } else if (error.error?.message) {
      errorMessage = `${message}: ${error.error.message}`;
    }

    this.error.set(errorMessage);
    this.loading.set(false);
  }

  /**
   * State zurücksetzen
   */
  resetState(): void {
    this.beers.set([]);
    this.breweries.set([]);
    this.selectedBeer.set(null);
    this.loading.set(false);
    this.error.set(null);
  }

  /**
   * ====================================
   * MOCK DATA für Demo-Zwecke
   * ====================================
   */

  private getMockBeers(count: number): Observable<Beer[]> {
    const mockBeers: Beer[] = [
      {
        id: '1',
        name: 'Bavarian Pilsner',
        brewery: 'Paulaner Brauerei',
        style: 'Pilsner',
        abv: 4.9,
        ibu: 35,
        description: 'Ein klassisches bayrisches Pilsner mit hopfiger Note und goldenem Glanz.',
        image_url: 'https://images.punkapi.com/v2/keg.png',
        country: 'Germany',
        region: 'Bavaria',
        city: 'Munich',
        rating: 4.5,
        tagline: 'Das Original aus München',
        first_brewed: '1634'
      },
      {
        id: '2',
        name: 'Weizen Gold',
        brewery: 'Erdinger Weißbräu',
        style: 'Weißbier',
        abv: 5.3,
        ibu: 12,
        description: 'Traditionelles Weißbier mit fruchtigen Aromen von Banane und Nelke.',
        image_url: 'https://images.punkapi.com/v2/keg.png',
        country: 'Germany',
        region: 'Bavaria',
        city: 'Erding',
        rating: 4.7,
        tagline: 'Erfrischend natürlich',
        first_brewed: '1886'
      },
      {
        id: '3',
        name: 'Dark Lager Supreme',
        brewery: 'Augustiner Bräu',
        style: 'Dunkel',
        abv: 5.6,
        ibu: 20,
        description: 'Malzbetontes dunkles Lagerbier mit Röstaromen und samtigem Abgang.',
        image_url: 'https://images.punkapi.com/v2/keg.png',
        country: 'Germany',
        region: 'Bavaria',
        city: 'Munich',
        rating: 4.8,
        tagline: 'Münchner Dunkel',
        first_brewed: '1328'
      },
      {
        id: '4',
        name: 'Helles Spezial',
        brewery: 'Hofbräu München',
        style: 'Helles',
        abv: 5.1,
        ibu: 18,
        description: 'Mild-malziges Lagerbier mit feiner Hopfennote.',
        image_url: 'https://images.punkapi.com/v2/keg.png',
        country: 'Germany',
        region: 'Bavaria',
        city: 'Munich',
        rating: 4.4,
        tagline: 'Original Münchner Hell',
        first_brewed: '1589'
      },
      {
        id: '5',
        name: 'Bock Strong',
        brewery: 'Spaten Brauerei',
        style: 'Bock',
        abv: 6.7,
        ibu: 27,
        description: 'Kräftiges Starkbier mit malziger Süße und warmem Alkoholgehalt.',
        image_url: 'https://images.punkapi.com/v2/keg.png',
        country: 'Germany',
        region: 'Bavaria',
        city: 'Munich',
        rating: 4.6,
        tagline: 'Stark und charaktervoll',
        first_brewed: '1397'
      },
      {
        id: '6',
        name: 'IPA Craft',
        brewery: 'Stone Brewing',
        style: 'IPA',
        abv: 6.9,
        ibu: 70,
        description: 'Hopfenintensives India Pale Ale mit Zitrus- und Piniennoten.',
        image_url: 'https://images.punkapi.com/v2/keg.png',
        country: 'Germany',
        region: 'Berlin',
        city: 'Berlin',
        rating: 4.3,
        tagline: 'Hoppy & Bold'
      },
      {
        id: '7',
        name: 'Schwarzbier',
        brewery: 'Köstritzer Brauerei',
        style: 'Schwarzbier',
        abv: 4.8,
        ibu: 23,
        description: 'Tiefschwarzes Bier mit Kaffee- und Schokoladennoten.',
        image_url: 'https://images.punkapi.com/v2/keg.png',
        country: 'Germany',
        region: 'Thuringia',
        city: 'Bad Köstritz',
        rating: 4.5,
        tagline: 'Dunkel und mild'
      },
      {
        id: '8',
        name: 'Export Premium',
        brewery: 'Dortmunder Actien Brauerei',
        style: 'Export',
        abv: 5.2,
        ibu: 24,
        description: 'Vollmundiges Export mit ausgewogenem Malz-Hopfen-Verhältnis.',
        image_url: 'https://images.punkapi.com/v2/keg.png',
        country: 'Germany',
        region: 'North Rhine-Westphalia',
        city: 'Dortmund',
        rating: 4.2,
        tagline: 'Dortmunder Klassiker'
      },
      {
        id: '9',
        name: 'Pale Ale',
        brewery: 'Crew Republic',
        style: 'Pale Ale',
        abv: 5.4,
        ibu: 42,
        description: 'Modernes Craft Beer mit fruchtigen Hopfenaromen.',
        image_url: 'https://images.punkapi.com/v2/keg.png',
        country: 'Germany',
        region: 'Bavaria',
        city: 'Munich',
        rating: 4.4,
        tagline: 'Craft Beer Revolution'
      },
      {
        id: '10',
        name: 'Hefeweizen',
        brewery: 'Schneider Weisse',
        style: 'Hefeweizen',
        abv: 5.4,
        ibu: 15,
        description: 'Naturtrübes Weißbier mit typischer Hefenote.',
        image_url: 'https://images.punkapi.com/v2/keg.png',
        country: 'Germany',
        region: 'Bavaria',
        city: 'Kelheim',
        rating: 4.7,
        tagline: 'Die älteste Weißbierbrauerei',
        first_brewed: '1872'
      }
    ];

    const result = mockBeers.slice(0, count);

    // Simulate API delay
    return of(result).pipe(
      tap(beers => {
        setTimeout(() => {
          this.beers.set(beers);
          this.loading.set(false);
        }, 500);
      })
    );
  }

  private getMockGermanBeers(): Observable<Beer[]> {
    return this.getMockBeers(10);
  }

  private getMockBreweries(location: string): Observable<Brewery[]> {
    const mockBreweries: Brewery[] = [
      {
        id: '1',
        name: 'Paulaner Brauerei',
        country: 'Germany',
        region: 'Bavaria',
        city: 'Munich',
        address: 'Hochstraße 75',
        type: 'Traditional Brewery',
        website_url: 'https://www.paulaner.com',
        established: '1634',
        description: 'Eine der bekanntesten Münchner Brauereien'
      },
      {
        id: '2',
        name: 'Erdinger Weißbräu',
        country: 'Germany',
        region: 'Bavaria',
        city: 'Erding',
        address: 'Franz-Brombach-Straße 11',
        type: 'Weißbier Brewery',
        website_url: 'https://www.erdinger.de',
        established: '1886',
        description: 'Weltgrößte Weißbierbrauerei'
      },
      {
        id: '3',
        name: 'Binding Brauerei',
        country: 'Germany',
        region: 'Hessen',
        city: 'Frankfurt',
        address: 'Darmstädter Landstraße 185',
        type: 'Regional Brewery',
        website_url: 'https://www.binding.de',
        established: '1870',
        description: 'Traditionelle Frankfurter Brauerei'
      }
    ];

    const filtered = mockBreweries.filter(b =>
      b.region?.toLowerCase().includes(location.toLowerCase()) ||
      b.city?.toLowerCase().includes(location.toLowerCase())
    );

    return of(filtered.length > 0 ? filtered : mockBreweries).pipe(
      tap(breweries => {
        setTimeout(() => {
          this.breweries.set(breweries);
          this.loading.set(false);
        }, 500);
      })
    );
  }

  private getMockGermanBreweries(): Observable<Brewery[]> {
    const mockBreweries: Brewery[] = [
      {
        id: '1',
        name: 'Paulaner Brauerei',
        country: 'Germany',
        region: 'Bavaria',
        city: 'Munich',
        address: 'Hochstraße 75',
        type: 'Traditional Brewery',
        website_url: 'https://www.paulaner.com',
        established: '1634'
      },
      {
        id: '2',
        name: 'Erdinger Weißbräu',
        country: 'Germany',
        region: 'Bavaria',
        city: 'Erding',
        address: 'Franz-Brombach-Straße 11',
        type: 'Weißbier Brewery',
        website_url: 'https://www.erdinger.de',
        established: '1886'
      },
      {
        id: '3',
        name: 'Krombacher Brauerei',
        country: 'Germany',
        region: 'North Rhine-Westphalia',
        city: 'Krombach',
        address: 'Hagener Str. 261',
        type: 'Pilsner Brewery',
        website_url: 'https://www.krombacher.de',
        established: '1803'
      },
      {
        id: '4',
        name: 'Augustiner Bräu',
        country: 'Germany',
        region: 'Bavaria',
        city: 'Munich',
        address: 'Landsberger Str. 31-35',
        type: 'Traditional Brewery',
        website_url: 'https://www.augustiner-braeu.de',
        established: '1328'
      },
      {
        id: '5',
        name: 'Bitburger Brauerei',
        country: 'Germany',
        region: 'Rhineland-Palatinate',
        city: 'Bitburg',
        address: 'Römermauer 3',
        type: 'Pilsner Brewery',
        website_url: 'https://www.bitburger.de',
        established: '1817'
      }
    ];

    return of(mockBreweries).pipe(
      tap(breweries => {
        setTimeout(() => {
          this.breweries.set(breweries);
          this.loading.set(false);
        }, 500);
      })
    );
  }
}
