import { Component } from '@angular/core';
import { ApiCard } from '../api-card/api-card';

/**
 * Home Component - Startseite der Anwendung
 *
 * Zeigt zwei Kacheln für die verfügbaren APIs:
 * - Beer API
 * - Text-to-Image API
 *
 * Navigation erfolgt über RouterLink
 */
@Component({
  selector: 'app-home',
  imports: [ApiCard],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {}
