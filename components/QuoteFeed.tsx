import styles from '@components/QuoteFeed.module.scss';
import * as React from 'react';
import type { Quote } from '@common/types';
import QuoteCard from '@components/QuoteCard';

export interface QuoteFeedProps extends React.HTMLAttributes<HTMLDivElement> {
  quotes: Quote[];
  onLike: (quoteId: string) => void;
}

export default function QuoteFeed(props: QuoteFeedProps) {
  const { quotes, onLike, className = '', ...restProps } = props;

  const classes = [styles.feed, className].filter(Boolean).join(' ');

  return (
    <div className={classes} {...restProps}>
      {quotes.map((quote) => (
        <QuoteCard key={quote.id} quote={quote} onLike={onLike} />
      ))}
    </div>
  );
}
