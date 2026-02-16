
export interface StoryRecommendation {
  title: string;
  creator: string; // Author for books, Director/Studio for dramas
  description: string;
  reason: string;
  genre: string[];
  mood: string[];
  matchScore: number;
}

export interface RecommendationResponse {
  books: StoryRecommendation[];
  dramas: StoryRecommendation[];
}

export interface UserPreferences {
  genres: string[];
  moods: string[];
  favorites: string;
  format: 'both' | 'books' | 'dramas';
}

export enum RecommendationType {
  BOOK = 'BOOK',
  DRAMA = 'DRAMA'
}
