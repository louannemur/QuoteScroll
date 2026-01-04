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

function GitHubIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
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

        <a
          href="https://github.com/louannemur/QuoteScroll"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.navItem}
        >
          <GitHubIcon size={26} />
          <span>GitHub</span>
        </a>
      </div>
    </nav>
  );
}
