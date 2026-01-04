import styles from '@components/QuoteCard.module.scss';
import * as React from 'react';
import type { Quote } from '@common/types';
import HeartIcon from '@components/HeartIcon';
import ShareIcon from '@components/ShareIcon';
import CopyIcon from '@components/CopyIcon';

export interface QuoteCardProps extends React.HTMLAttributes<HTMLElement> {
  quote: Quote;
  onLike: (quoteId: string) => void;
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return `${diffSecs}s`;
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function BookAvatar({ title }: { title: string }) {
  const initial = title.charAt(0).toUpperCase();
  const colors = [
    '#1d9bf0',
    '#8b5cf6',
    '#f97316',
    '#10b981',
    '#ef4444',
    '#ec4899',
    '#6366f1',
    '#14b8a6',
  ];
  const colorIndex = title.length % colors.length;

  return (
    <div className={styles.avatar} style={{ backgroundColor: colors[colorIndex] }}>
      {initial}
    </div>
  );
}

export default function QuoteCard(props: QuoteCardProps) {
  const { quote, onLike, className = '', ...restProps } = props;
  const [copied, setCopied] = React.useState(false);

  const classes = [styles.tweet, className].filter(Boolean).join(' ');

  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onLike(quote.id);
  };

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(`"${quote.text}" — ${quote.author}, ${quote.bookTitle}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      try {
        await navigator.share({
          text: `"${quote.text}" — ${quote.author}, ${quote.bookTitle}`,
        });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.error('Failed to share:', err);
        }
      }
    }
  };

  return (
    <article className={classes} {...restProps}>
      <BookAvatar title={quote.bookTitle} />

      <div className={styles.content}>
        <div className={styles.header}>
          <div className={styles.names}>
            <span className={styles.displayName}>{quote.bookTitle}</span>
            <span className={styles.username}>@{quote.author}</span>
            <span className={styles.separator}>·</span>
            <span className={styles.time}>{formatTimeAgo(quote.highlightedAt)}</span>
          </div>
        </div>

        <div className={styles.text}>{quote.text}</div>

        <div className={styles.actions}>
          <button className={styles.actionButton} onClick={handleCopy} title={copied ? 'Copied!' : 'Copy quote'}>
            <div className={styles.actionIcon}>
              <CopyIcon size={18} />
            </div>
            {copied && <span className={styles.actionCount}>Copied</span>}
          </button>

          <button
            className={`${styles.actionButton} ${styles.likeButton} ${quote.isLiked ? styles.liked : ''}`}
            onClick={handleLikeClick}
            title={quote.isLiked ? 'Unlike' : 'Like'}
          >
            <div className={styles.actionIcon}>
              <HeartIcon size={18} filled={quote.isLiked} />
            </div>
          </button>

          <button className={styles.actionButton} onClick={handleShare} title="Share">
            <div className={styles.actionIcon}>
              <ShareIcon size={18} />
            </div>
          </button>
        </div>
      </div>
    </article>
  );
}
