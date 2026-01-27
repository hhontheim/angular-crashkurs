/**
 * Beer Filter Model - Parameter für API-Abfragen
 */
export interface BeerFilter {
  name?: string;
  brewery?: string;
  style?: string;
  region?: string;
  minAbv?: number;
  maxAbv?: number;
  minIbu?: number;
  maxIbu?: number;
}

/**
 * Query Type - verschiedene Abfragemöglichkeiten
 */
export type QueryType = 'top10' | 'top5' | 'location' | 'germany-beers' | 'germany-breweries' | 'search';
