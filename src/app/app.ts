import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

/**
 * Root Component der Angular-Anwendung
 *
 * Diese Component dient als Container für die gesamte Anwendung
 * und beinhaltet die Hauptnavigation sowie das RouterOutlet
 * für die dynamische Anzeige der Feature-Components
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('Angular Learning');
}
