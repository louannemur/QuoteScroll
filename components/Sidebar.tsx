import styles from '@components/Sidebar.module.scss';
import * as React from 'react';
import BookIcon from '@components/BookIcon';
import HeartIcon from '@components/HeartIcon';

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  activeTab: 'home' | 'liked';
  onTabChange: (tab: 'home' | 'liked') => void;
  onImportClick: () => void;
}

function HomeIcon({ size = 24, filled = false }: { size?: number; filled?: boolean }) {
  if (filled) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 1.696L.622 8.807l1.06 1.696L3 9.679V19.5C3 20.881 4.119 22 5.5 22h13c1.381 0 2.5-1.119 2.5-2.5V9.679l1.318.824 1.06-1.696L12 1.696zM12 16.5c-1.933 0-3.5-1.567-3.5-3.5s1.567-3.5 3.5-3.5 3.5 1.567 3.5 3.5-1.567 3.5-3.5 3.5z" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function QuoteIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M4.583 17.321C3.553 16.227 3 15 3 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 01-3.5 3.5c-1.073 0-2.099-.49-2.748-1.179zm10 0C13.553 16.227 13 15 13 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 01-3.5 3.5c-1.073 0-2.099-.49-2.748-1.179z" />
    </svg>
  );
}

export default function Sidebar(props: SidebarProps) {
  const { activeTab, onTabChange, onImportClick, className = '', ...restProps } = props;

  const classes = [styles.sidebar, className].filter(Boolean).join(' ');

  return (
    <nav className={classes} {...restProps}>
      <div className={styles.nav}>
        <div className={styles.logo}>
          <QuoteIcon size={26} />
          <span className={styles.logoText}>QuoteScroll</span>
        </div>

        <button
          className={`${styles.navItem} ${activeTab === 'home' ? styles.active : ''}`}
          onClick={() => onTabChange('home')}
        >
          <HomeIcon size={26} filled={activeTab === 'home'} />
          <span>Home</span>
        </button>

        <button
          className={`${styles.navItem} ${activeTab === 'liked' ? styles.active : ''}`}
          onClick={() => onTabChange('liked')}
        >
          <HeartIcon size={26} filled={activeTab === 'liked'} />
          <span>Liked</span>
        </button>

        <button className={styles.navItem} onClick={onImportClick}>
          <BookIcon size={26} />
          <span>Import</span>
        </button>
      </div>
    </nav>
  );
}
