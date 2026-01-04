import styles from '@components/EmptyState.module.scss';
import * as React from 'react';

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  onUploadClick: () => void;
}

export default function EmptyState(props: EmptyStateProps) {
  const { onUploadClick, className = '', ...restProps } = props;

  const classes = [styles.container, className].filter(Boolean).join(' ');

  return (
    <div className={classes} {...restProps}>
      <h1 className={styles.title}>Import your first highlights</h1>
      <p className={styles.subtitle}>
        Upload <span className={styles.mono}>My Clippings.txt</span> from your Kindle, or print a page from{' '}
        <a href="https://read.amazon.com/notebook" target="_blank" rel="noopener noreferrer">read.amazon.com/notebook</a> to PDF.
      </p>
      <button className={styles.button} onClick={onUploadClick}>
        Import
      </button>
    </div>
  );
}
