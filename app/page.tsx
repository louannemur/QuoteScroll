'use client';

import styles from '@root/app/page.module.scss';
import * as React from 'react';

import { useQuoteStorage } from '@common/useQuoteStorage';
import type { ImportResult } from '@common/types';
import QuoteFeed from '@components/QuoteFeed';
import UploadPanel from '@components/UploadPanel';
import Sidebar from '@components/Sidebar';

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M10.25 3.75c-3.59 0-6.5 2.91-6.5 6.5s2.91 6.5 6.5 6.5c1.795 0 3.419-.726 4.596-1.904 1.178-1.177 1.904-2.801 1.904-4.596 0-3.59-2.91-6.5-6.5-6.5zm-8.5 6.5c0-4.694 3.806-8.5 8.5-8.5s8.5 3.806 8.5 8.5c0 1.986-.682 3.815-1.824 5.262l4.781 4.781-1.414 1.414-4.781-4.781c-1.447 1.142-3.276 1.824-5.262 1.824-4.694 0-8.5-3.806-8.5-8.5z" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
      <path d="M10.59 12L4.54 5.96l1.42-1.42L12 10.59l6.04-6.05 1.42 1.42L13.41 12l6.05 6.04-1.42 1.42L12 13.41l-6.04 6.05-1.42-1.42L10.59 12z" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="40" height="40">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

export default function QuoteScrollPage() {
  const {
    quotes,
    isLoading,
    filter,
    setFilter,
    importQuotes,
    toggleLike,
    filteredQuotes,
    likedCount,
    bookCount,
  } = useQuoteStorage();

  const [showUpload, setShowUpload] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<'home' | 'liked'>('home');
  const [showLibraryCard, setShowLibraryCard] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState('');

  // Filter quotes by search query
  const displayedQuotes = React.useMemo(() => {
    if (!searchQuery.trim()) return filteredQuotes;
    const query = searchQuery.toLowerCase();
    return filteredQuotes.filter(
      (q) =>
        q.text.toLowerCase().includes(query) ||
        q.bookTitle.toLowerCase().includes(query) ||
        q.author.toLowerCase().includes(query)
    );
  }, [filteredQuotes, searchQuery]);

  const handleImport = (result: ImportResult) => {
    importQuotes(result.quotes, result.books);
    setShowUpload(false);
  };

  const handleTabChange = (tab: 'home' | 'liked') => {
    setActiveTab(tab);
    setFilter(tab === 'liked' ? 'liked' : 'all');
  };

  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner} />
      </div>
    );
  }

  const hasQuotes = quotes.length > 0;

  return (
    <div className={styles.layout}>
      <Sidebar activeTab={activeTab} onTabChange={handleTabChange} onImportClick={() => setShowUpload(true)} />

      <main className={styles.main}>
        <header className={styles.header}>
          <h1 className={styles.headerTitle}>{activeTab === 'home' ? 'Home' : 'Liked'}</h1>
        </header>

        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === 'home' ? styles.activeTab : ''}`}
            onClick={() => handleTabChange('home')}
          >
            <span>For you</span>
            <div className={styles.tabIndicator} />
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'liked' ? styles.activeTab : ''}`}
            onClick={() => handleTabChange('liked')}
          >
            <span>Liked</span>
            <div className={styles.tabIndicator} />
          </button>
        </div>

        {/* Composer-style import prompt */}
        <div className={styles.composer} onClick={() => setShowUpload(true)}>
          <div className={styles.composerAvatar}>
            <BookIcon />
          </div>
          <span className={styles.composerText}>Import highlights...</span>
        </div>

        {showUpload && (
          <div className={styles.uploadWrapper}>
            <UploadPanel onImport={handleImport} onClose={() => setShowUpload(false)} />
          </div>
        )}

        <div className={styles.feed}>
          {!hasQuotes ? (
            <div className={styles.emptyMessage}>
              <h2>Welcome to QuoteScroll</h2>
              <p>Import your Kindle highlights to get started. Upload My Clippings.txt from your device, or print to PDF from read.amazon.com/notebook.</p>
            </div>
          ) : displayedQuotes.length === 0 && searchQuery ? (
            <div className={styles.emptyMessage}>
              <h2>No results found</h2>
              <p>Try searching for a different term, book title, or author.</p>
            </div>
          ) : filteredQuotes.length === 0 ? (
            <div className={styles.emptyMessage}>
              <h2>No liked highlights yet</h2>
              <p>Tap the heart on any highlight to save it here.</p>
            </div>
          ) : (
            <QuoteFeed quotes={displayedQuotes} onLike={toggleLike} />
          )}
        </div>
      </main>

      <aside className={styles.rightSidebar}>
        <div className={styles.searchBox}>
          <SearchIcon />
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />
          {searchQuery && (
            <button
              className={styles.clearSearch}
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <CloseIcon />
            </button>
          )}
        </div>

        {showLibraryCard && (
          <div className={styles.sidebarCard}>
            <div className={styles.sidebarCardHeader}>
              <h2 className={styles.sidebarCardTitle}>Your library</h2>
              <button className={styles.dismissButton} onClick={() => setShowLibraryCard(false)}>
                <CloseIcon />
              </button>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statValue}>{quotes.length}</span>
              <span className={styles.statLabel}> highlights</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statValue}>{bookCount}</span>
              <span className={styles.statLabel}> books</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statValue}>{likedCount}</span>
              <span className={styles.statLabel}> liked</span>
            </div>
          </div>
        )}

      </aside>

      <nav className={styles.mobileNav}>
        <button
          className={`${styles.mobileNavItem} ${activeTab === 'home' ? styles.active : ''}`}
          onClick={() => handleTabChange('home')}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill={activeTab === 'home' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </button>
        <button
          className={`${styles.mobileNavItem} ${activeTab === 'liked' ? styles.active : ''}`}
          onClick={() => handleTabChange('liked')}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill={activeTab === 'liked' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
        <button className={styles.mobileNavItem} onClick={() => setShowUpload(true)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </nav>
    </div>
  );
}
