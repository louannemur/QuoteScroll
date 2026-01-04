export interface Book {
  id: string;
  title: string;
  author: string;
  highlightCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Quote {
  id: string;
  bookId: string;
  bookTitle: string;
  author: string;
  text: string;
  location?: string;
  page?: number;
  highlightedAt: string;
  importedAt: string;
  isLiked: boolean;
  likedAt?: string;
}

export interface ImportResult {
  quotes: Quote[];
  books: Book[];
  duplicatesSkipped: number;
  newQuotesAdded: number;
}

export interface QuoteScrollData {
  version: number;
  quotes: Quote[];
  books: Book[];
  lastImportAt?: string;
}

export type FeedFilter = 'all' | 'liked';
export type FeedSort = 'random' | 'newest' | 'oldest' | 'book';
