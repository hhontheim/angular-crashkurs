import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, tap, delay } from 'rxjs/operators';

/**
 * Text to Image Service
 *
 * Verwaltet API-Calls für Text-to-Image Generierung
 * Verwendet die RapidAPI AI Text to Image Generator (Flux Free API)
 * Host: ai-text-to-image-generator-flux-free-api.p.rapidapi.com
 */

export interface ImageGenerationRequest {
  prompt: string;
  width?: number; // für evtl. andere Endpunkte
  height?: number; // für evtl. andere Endpunkte
  guidance_scale?: number; // für evtl. andere Endpunkte
  num_inference_steps?: number; // für evtl. andere Endpunkte
  style_id?: number; // RapidAPI quick.php
  size?: string; // RapidAPI quick.php (z.B. '1-1', '16-9')
}

export interface ImageGenerationResponse {
  image_url?: string;
  base64_image?: string;
  error?: string;
  success: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class TextToImageService {
  private readonly apiUrl = 'https://ai-text-to-image-generator-flux-free-api.p.rapidapi.com';
  private readonly quickPath = '/aaaaaaaaaaaaaaaaaiimagegenerator/quick.php';
  private readonly apiKey = '1ca30e091cmsh6f30fa0642e799cp12927cjsnbc00034335e5';
  private readonly apiHost = 'ai-text-to-image-generator-flux-free-api.p.rapidapi.com';

  // Signals für State Management
  generatedImageUrl = signal<string | null>(null);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  currentPrompt = signal<string>('');

  // Mock Data Mode für Demo
  private readonly useMockData = false; // API-Key ist konfiguriert

  constructor(private http: HttpClient) {
    if (this.useMockData) {
      console.warn('⚠️ DEMO MODE: TextToImage API - Es werden Mock-Daten verwendet.');
    }
  }

  /**
   * Erstellt HTTP Headers mit RapidAPI Key
   */
  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      // RapidAPI akzeptiert Header case-insensitive, wir nutzen übliche Schreibweise
      'X-RapidAPI-Host': this.apiHost,
      'X-RapidAPI-Key': this.apiKey,
      'Content-Type': 'application/json'
    });
  }

  /**
   * Generiert ein Bild aus einem Text-Prompt
   */
  generateImage(prompt: string): Observable<ImageGenerationResponse> {
    this.loading.set(true);
    this.error.set(null);
    this.currentPrompt.set(prompt);

    // Mock Data Fallback
    if (this.useMockData) {
      return this.getMockImage(prompt);
    }

    // Standard: nutze quick Endpoint mit default style/size
    const body: ImageGenerationRequest = {
      prompt,
      style_id: 4,
      size: '1-1'
    };

    return this.http.post<any>(`${this.apiUrl}${this.quickPath}`, body, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => this.handleSuccessResponse(response)),
      catchError(error => {
        this.handleError('Fehler bei der Bildgenerierung', error);
        return this.getMockImage(prompt);
      })
    );
  }

  /**
   * Generiert ein Ghibli-Style Bild
   */
  generateGhibliImage(prompt: string): Observable<ImageGenerationResponse> {
    const ghibliPrompt = `${prompt}, Studio Ghibli style, anime, hand-drawn, beautiful landscapes`;
    return this.generateImage(ghibliPrompt);
  }

  /**
   * Quick Image Generation (schnellere Einstellungen)
   */
  generateImageQuick(prompt: string): Observable<ImageGenerationResponse> {
    this.loading.set(true);
    this.error.set(null);
    this.currentPrompt.set(prompt);

    if (this.useMockData) {
      return this.getMockImage(prompt);
    }

    const body: ImageGenerationRequest = {
      prompt,
      style_id: 4,
      size: '1-1'
    };

    return this.http.post<any>(`${this.apiUrl}${this.quickPath}`, body, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => this.handleSuccessResponse(response)),
      catchError(error => {
        this.handleError('Fehler bei der schnellen Bildgenerierung', error);
        return this.getMockImage(prompt);
      })
    );
  }

  /**
   * Pro Image Generation (höhere Qualität)
   */
  generateImagePro(prompt: string): Observable<ImageGenerationResponse> {
    this.loading.set(true);
    this.error.set(null);
    this.currentPrompt.set(prompt);

    if (this.useMockData) {
      return this.getMockImage(prompt);
    }

    // Pro: nutze selben Endpoint, evtl. anderer Style
    const body: ImageGenerationRequest = {
      prompt,
      style_id: 6,
      size: '1-1'
    };

    return this.http.post<any>(`${this.apiUrl}${this.quickPath}`, body, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => this.handleSuccessResponse(response)),
      catchError(error => {
        this.handleError('Fehler bei der Pro-Bildgenerierung', error);
        return this.getMockImage(prompt);
      })
    );
  }

  /**
   * Benutzerdefinierte Generierung (über UI-Advanced)
   */
  generateImageCustom(prompt: string, opts: { width: number; height: number; num_inference_steps: number; guidance_scale: number; size?: string }): Observable<ImageGenerationResponse> {
    this.loading.set(true);
    this.error.set(null);
    this.currentPrompt.set(prompt);

    if (this.useMockData) {
      return this.getMockImage(prompt);
    }

    // Map Größe falls übergeben, sonst aus Breite/Höhe approximieren
    const size = opts.size ?? this.mapDimensionsToSize(opts.width, opts.height);

    const body: ImageGenerationRequest = {
      prompt,
      style_id: 4,
      size
    };

    return this.http.post<any>(`${this.apiUrl}${this.quickPath}`, body, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => this.handleSuccessResponse(response)),
      catchError(error => {
        this.handleError('Fehler bei der benutzerdefinierten Bildgenerierung', error);
        return this.getMockImage(prompt);
      })
    );
  }

  /**
   * Erfolgsantwort flexibel verarbeiten
   */
  private handleSuccessResponse(response: any) {
    const imageUrl = this.extractImageUrl(response);
    if (imageUrl) {
      this.generatedImageUrl.set(imageUrl);
      this.loading.set(false);
      return;
    }
    this.handleError('Bildgenerierung fehlgeschlagen', response?.error || 'Unbekannter Fehler');
  }

  /**
   * Versucht verschiedene Antwortfelder zu mappen
   */
  private extractImageUrl(response: any): string | null {
    if (!response) return null;
    // häufige Felder
    if (response.image_url) return response.image_url;
    if (response.url) return response.url;
    if (response.data?.url) return response.data.url;
    if (response.base64_image) return `data:image/png;base64,${response.base64_image}`;
    return null;
  }

  /**
   * Hilfsfunktion: Dimensionen zu RapidAPI size String
   */
  private mapDimensionsToSize(width: number, height: number): string {
    const ratio = width / height;
    if (Math.abs(ratio - 1) < 0.05) return '1-1';
    if (Math.abs(ratio - 16 / 9) < 0.05) return '16-9';
    if (Math.abs(ratio - 4 / 3) < 0.05) return '4-3';
    if (Math.abs(ratio - 9 / 16) < 0.05) return '9-16';
    return '1-1';
  }

  

  /**
   * Zentrale Error-Handling-Methode
   */
  private handleError(message: string, error: any): void {
    console.error(message, error);

    let errorMessage = message;

    if (error?.status === 0) {
      errorMessage = 'Keine Verbindung zur API möglich. Bitte prüfe deine Internetverbindung.';
    } else if (error?.status === 401 || error?.status === 403) {
      errorMessage = 'API-Key ist ungültig oder fehlt. Bitte konfiguriere deinen RapidAPI-Key.';
    } else if (error?.status === 429) {
      errorMessage = 'API-Rate-Limit erreicht. Bitte warte einen Moment.';
    } else if (typeof error === 'string') {
      errorMessage = `${message}: ${error}`;
    } else if (error?.error?.message) {
      errorMessage = `${message}: ${error.error.message}`;
    } else if (error?.message) {
      errorMessage = `${message}: ${error.message}`;
    }

    this.error.set(errorMessage);
    this.loading.set(false);
  }

  /**
   * State zurücksetzen
   */
  resetState(): void {
    this.generatedImageUrl.set(null);
    this.loading.set(false);
    this.error.set(null);
    this.currentPrompt.set('');
  }

  /**
   * Mock Image für Demo-Zwecke
   */
  private getMockImage(prompt: string): Observable<ImageGenerationResponse> {
    // Placeholder image service (kostenlos)
    const mockImageUrl = `https://picsum.photos/seed/${encodeURIComponent(prompt)}/512/512`;

    return of({
      success: true,
      image_url: mockImageUrl
    }).pipe(
      delay(2000), // Simuliere API-Delay
      tap(response => {
        this.generatedImageUrl.set(response.image_url!);
        this.loading.set(false);
        console.info('ℹ️ Mock-Bild generiert für Prompt:', prompt);
      })
    );
  }
}
