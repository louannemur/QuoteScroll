import styles from '@components/UploadPanel.module.scss';
import * as React from 'react';
import type { ImportResult } from '@common/types';
import { parseHighlightsFile, parseAmazonPDF } from '@common/parsers';
import UploadIcon from '@components/UploadIcon';

export interface UploadPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  onImport: (result: ImportResult) => void;
  onClose: () => void;
}

export default function UploadPanel(props: UploadPanelProps) {
  const { onImport, onClose, className = '', ...restProps } = props;

  const [isDragging, setIsDragging] = React.useState(false);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<ImportResult | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const classes = [styles.panel, className].filter(Boolean).join(' ');

  const processFile = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    setResult(null);

    try {
      let importResult: ImportResult;

      const ext = file.name.toLowerCase().split('.').pop();

      if (ext === 'pdf') {
        // Handle PDF files
        const arrayBuffer = await file.arrayBuffer();
        importResult = await parseAmazonPDF(arrayBuffer);
      } else {
        // Handle text and HTML files
        const content = await file.text();
        importResult = parseHighlightsFile(content, file.name);
      }

      if (importResult.quotes.length === 0) {
        setError('No highlights found in this file. Please check the file format.');
        return;
      }

      setResult(importResult);
      onImport(importResult);
    } catch (err) {
      setError('Failed to parse file. Please ensure it is a valid Kindle export.');
      console.error('Parse error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={classes} {...restProps}>
      <div className={styles.header}>
        <h3 className={styles.title}>Import Highlights</h3>
        <button className={styles.closeButton} onClick={onClose} aria-label="Close">
          &times;
        </button>
      </div>

      <div
        className={`${styles.dropzone} ${isDragging ? styles.dragging : ''} ${isProcessing ? styles.processing : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.html,.htm,.pdf"
          onChange={handleFileChange}
          className={styles.fileInput}
        />

        {isProcessing ? (
          <div className={styles.dropzoneContent}>
            <div className={styles.spinner} />
            <p>Processing file...</p>
          </div>
        ) : (
          <div className={styles.dropzoneContent}>
            <UploadIcon size={32} className={styles.uploadIcon} />
            <p className={styles.dropzoneText}>
              Drop your file here or <span className={styles.link}>browse</span>
            </p>
            <p className={styles.dropzoneHint}>My Clippings.txt or PDF from read.amazon.com/notebook</p>
          </div>
        )}
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {result && (
        <div className={styles.success}>
          Imported {result.newQuotesAdded} highlights from {result.books.length} book
          {result.books.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
}
