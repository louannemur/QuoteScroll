import * as React from 'react';
import type { Quote, Book, QuoteScrollData, FeedFilter, FeedSort } from '@common/types';

const STORAGE_KEY = 'quotescroll_data';
const CURRENT_VERSION = 1;

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export interface UseQuoteStorageReturn {
  quotes: Quote[];
  books: Book[];
  isLoading: boolean;
  filter: FeedFilter;
  sort: FeedSort;
  setFilter: (filter: FeedFilter) => void;
  setSort: (sort: FeedSort) => void;
  importQuotes: (newQuotes: Quote[], newBooks: Book[]) => number;
  toggleLike: (quoteId: string) => void;
  deleteQuote: (quoteId: string) => void;
  clearAllData: () => void;
  shuffle: () => void;
  filteredQuotes: Quote[];
  likedCount: number;
  bookCount: number;
}

export function useQuoteStorage(): UseQuoteStorageReturn {
  const [data, setData] = React.useState<QuoteScrollData>({
    version: CURRENT_VERSION,
    quotes: [],
    books: [],
  });
  const [isLoading, setIsLoading] = React.useState(true);
  const [filter, setFilter] = React.useState<FeedFilter>('all');
  const [sort, setSort] = React.useState<FeedSort>('random');
  const [shuffleSeed, setShuffleSeed] = React.useState(0);

  // Load from localStorage on mount
  React.useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as QuoteScrollData;
        setData(parsed);
      }
    } catch (error) {
      console.error('Failed to load quotes from storage:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Persist to localStorage
  const persist = React.useCallback((newData: QuoteScrollData) => {
    setData(newData);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
    } catch (error) {
      console.error('Failed to save quotes to storage:', error);
    }
  }, []);

  // Import new quotes with deduplication
  const importQuotes = React.useCallback(
    (newQuotes: Quote[], newBooks: Book[]): number => {
      const existingTexts = new Set(data.quotes.map((q) => q.text.toLowerCase().trim()));
      const uniqueQuotes = newQuotes.filter((q) => !existingTexts.has(q.text.toLowerCase().trim()));

      // Merge books
      const bookMap = new Map(data.books.map((b) => [`${b.title.toLowerCase()}-${b.author.toLowerCase()}`, b]));
      for (const book of newBooks) {
        const key = `${book.title.toLowerCase()}-${book.author.toLowerCase()}`;
        if (!bookMap.has(key)) {
          bookMap.set(key, book);
        } else {
          const existing = bookMap.get(key)!;
          existing.highlightCount += book.highlightCount;
          existing.updatedAt = new Date().toISOString();
        }
      }

      persist({
        ...data,
        quotes: [...data.quotes, ...uniqueQuotes],
        books: Array.from(bookMap.values()),
        lastImportAt: new Date().toISOString(),
      });

      return uniqueQuotes.length;
    },
    [data, persist]
  );

  // Toggle like status
  const toggleLike = React.useCallback(
    (quoteId: string) => {
      const updatedQuotes = data.quotes.map((q) => {
        if (q.id === quoteId) {
          return {
            ...q,
            isLiked: !q.isLiked,
            likedAt: !q.isLiked ? new Date().toISOString() : undefined,
          };
        }
        return q;
      });

      persist({ ...data, quotes: updatedQuotes });
    },
    [data, persist]
  );

  // Delete a quote
  const deleteQuote = React.useCallback(
    (quoteId: string) => {
      const updatedQuotes = data.quotes.filter((q) => q.id !== quoteId);
      persist({ ...data, quotes: updatedQuotes });
    },
    [data, persist]
  );

  // Clear all data
  const clearAllData = React.useCallback(() => {
    persist({ version: CURRENT_VERSION, quotes: [], books: [] });
  }, [persist]);

  // Trigger a new shuffle
  const shuffle = React.useCallback(() => {
    setShuffleSeed((s) => s + 1);
  }, []);

  // Store shuffled order of quote IDs - only regenerate on explicit shuffle or new quotes
  const shuffledOrder = React.useMemo(() => {
    const ids = data.quotes.map((q) => q.id);
    return shuffleArray(ids);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shuffleSeed, data.quotes.length]);

  // Compute filtered and sorted quotes
  const filteredQuotes = React.useMemo(() => {
    let result = [...data.quotes];

    // Apply sort
    switch (sort) {
      case 'random':
        // Use stable shuffled order
        const orderMap = new Map(shuffledOrder.map((id, index) => [id, index]));
        result.sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0));
        break;
      case 'newest':
        result.sort((a, b) => new Date(b.highlightedAt).getTime() - new Date(a.highlightedAt).getTime());
        break;
      case 'oldest':
        result.sort((a, b) => new Date(a.highlightedAt).getTime() - new Date(b.highlightedAt).getTime());
        break;
      case 'book':
        result.sort((a, b) => a.bookTitle.localeCompare(b.bookTitle));
        break;
    }

    // Apply filter after sorting to maintain order
    if (filter === 'liked') {
      result = result.filter((q) => q.isLiked);
    }

    return result;
  }, [data.quotes, filter, sort, shuffledOrder]);

  return {
    quotes: data.quotes,
    books: data.books,
    isLoading,
    filter,
    sort,
    setFilter,
    setSort,
    importQuotes,
    toggleLike,
    deleteQuote,
    clearAllData,
    shuffle,
    filteredQuotes,
    likedCount: data.quotes.filter((q) => q.isLiked).length,
    bookCount: data.books.length,
  };
}
