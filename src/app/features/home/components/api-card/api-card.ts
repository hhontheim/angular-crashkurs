import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-api-card',
  imports: [RouterLink],
  templateUrl: './api-card.html',
  styleUrl: './api-card.css',
})
export class ApiCard {
  title = input.required<string>();
  description = input.required<string>();
  route = input.required<string>();
  features = input.required<string[]>();
  icon = input<string>('🔗');
}
