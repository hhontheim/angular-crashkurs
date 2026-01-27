/**
 * Beer Model - Datenmodell für Bier-Objekte (Beer-Live API)
 *
 * Repräsentiert ein Bier mit allen relevanten Eigenschaften
 */
export interface Beer {
  id?: string;
  name: string;
  brewery?: string;
  style?: string;
  abv?: number; // Alcohol by Volume
  ibu?: number; // International Bitterness Units
  description?: string;
  image_url?: string;
  country?: string;
  region?: string;
  city?: string;
  rating?: number;
  first_brewed?: string;
  tagline?: string;
}

/**
 * Brewery Model - Datenmodell für Brauereien (Beer-Live API)
 */
export interface Brewery {
  id?: string;
  name: string;
  country?: string;
  region?: string;
  city?: string;
  address?: string;
  type?: string;
  website_url?: string;
  established?: string;
  description?: string;
  phone?: string;
  email?: string;
}

/**
 * API Response Wrapper
 */
export interface BeerApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
