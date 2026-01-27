import { Routes } from '@angular/router';
import { Home } from './features/home/components/home/home';
import { BeerList } from './features/beer-api/components/beer-list/beer-list';
import { ImageGenerator } from './features/text-to-image/components/image-generator/image-generator';

/**
 * Routing-Konfiguration für das Angular-Lernprojekt
 *
 * Routen:
 * - '' (root) -> Startseite mit API-Übersicht
 * - 'beer-api' -> Beer API Feature
 * - 'text-to-image' -> Text-to-Image API Feature
 *
 * Alle Routes nutzen Standalone Components (Angular 20+)
 */
export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'Home - Angular Learning'
  },
  {
    path: 'beer-api',
    component: BeerList,
    title: 'Beer API - Angular Learning'
  },
  {
    path: 'text-to-image',
    component: ImageGenerator,
    title: 'Text to Image - Angular Learning'
  },
  {
    path: '**',
    redirectTo: '',
    pathMatch: 'full'
  }
];
