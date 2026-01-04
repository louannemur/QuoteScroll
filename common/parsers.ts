import type { Quote, Book, ImportResult } from '@common/types';

function generateUUID(): string {
  return crypto.randomUUID();
}

function parseKindleDate(dateStr: string): string {
  try {
    const date = new Date(dateStr.trim());
    if (isNaN(date.getTime())) {
      return new Date().toISOString();
    }
    return date.toISOString();
  } catch {
    return new Date().toISOString();
  }
}

/**
 * Parse Kindle My Clippings.txt format
 */
export function parseMyClippings(content: string): ImportResult {
  const entries = content.split('==========').filter((e) => e.trim());
  const quotes: Quote[] = [];
  const booksMap = new Map<string, Book>();

  for (const entry of entries) {
    const lines = entry.trim().split('\n');
    if (lines.length < 2) continue;

    const titleLine = lines[0].trim();
    let bookTitle: string;
    let author: string;

    const titleMatch = titleLine.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
    if (titleMatch) {
      bookTitle = titleMatch[1].trim();
      author = titleMatch[2].trim();
    } else {
      bookTitle = titleLine;
      author = 'Unknown Author';
    }

    const metaLine = lines[1];

    if (!metaLine.toLowerCase().includes('highlight')) {
      continue;
    }

    const pageMatch = metaLine.match(/page\s+(\d+)/i);
    const locationMatch = metaLine.match(/location\s+([\d-]+)/i);
    const dateMatch = metaLine.match(/added on\s+(.+)$/i);

    const textLines = lines.slice(2).filter((l) => l.trim());
    const text = textLines.join('\n').trim();

    if (!text) continue;

    const bookKey = `${bookTitle.toLowerCase()}-${author.toLowerCase()}`;
    if (!booksMap.has(bookKey)) {
      booksMap.set(bookKey, {
        id: generateUUID(),
        title: bookTitle,
        author: author,
        highlightCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    const book = booksMap.get(bookKey)!;
    book.highlightCount++;
    book.updatedAt = new Date().toISOString();

    quotes.push({
      id: generateUUID(),
      bookId: book.id,
      bookTitle: book.title,
      author: book.author,
      text,
      page: pageMatch ? parseInt(pageMatch[1], 10) : undefined,
      location: locationMatch ? `Location ${locationMatch[1]}` : undefined,
      highlightedAt: dateMatch ? parseKindleDate(dateMatch[1]) : new Date().toISOString(),
      importedAt: new Date().toISOString(),
      isLiked: false,
    });
  }

  return {
    quotes,
    books: Array.from(booksMap.values()),
    duplicatesSkipped: 0,
    newQuotesAdded: quotes.length,
  };
}

/**
 * Parse Amazon Kindle notebook PDF (print to PDF from read.amazon.com/notebook)
 * This function dynamically imports pdf.js to avoid SSR issues
 */
export async function parseAmazonPDF(arrayBuffer: ArrayBuffer): Promise<ImportResult> {
  const quotes: Quote[] = [];
  const booksMap = new Map<string, Book>();

  try {
    // Dynamically import pdfjs-dist to avoid SSR issues
    const pdfjsLib = await import('pdfjs-dist');

    // Set up worker from local public folder
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';

    // Extract text from all pages
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ');
      fullText += pageText + '\n';
    }

    // Parse the extracted text
    let bookTitle = 'Unknown Book';
    let author = 'Unknown Author';

    const titleMatch = fullText.match(/YOUR KINDLE NOTES FOR:\s*([\s\S]+?)(?=Last accessed|Highlight\(s\)|\d+\s*Highlight)/i);
    if (titleMatch) {
      let titleBlock = titleMatch[1].trim();
      // Clean up extra whitespace but preserve single spaces
      titleBlock = titleBlock.replace(/\s+/g, ' ').trim();

      // Try to find author name pattern - usually the last part after the book title
      // Common patterns: "Book Title Author Name" or "Book Title (Series) Author Name"
      // Look for a name pattern at the end (typically 2-4 words, may have initials like "L.J.")
      const authorPattern = /\s+([A-Z][a-z]*\.?\s*[A-Z]?\.?\s*[A-Z][a-z]+)$/;
      const authorMatch = titleBlock.match(authorPattern);

      if (authorMatch) {
        author = authorMatch[1].trim();
        bookTitle = titleBlock.slice(0, titleBlock.lastIndexOf(author)).trim();
      } else {
        // Fallback: if there's content in parentheses at the end followed by text, that text is likely the author
        const fallbackMatch = titleBlock.match(/^(.+?\)?)\s+([A-Z][\w.]+\s+[\w.]+)$/);
        if (fallbackMatch) {
          bookTitle = fallbackMatch[1].trim();
          author = fallbackMatch[2].trim();
        } else {
          bookTitle = titleBlock;
        }
      }
    }

    // Create book entry
    const book: Book = {
      id: generateUUID(),
      title: bookTitle,
      author: author,
      highlightCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    booksMap.set(bookTitle.toLowerCase(), book);

    // Extract highlights using "Yellow highlight | Page: X" or "Yellow highlight | Location: X" pattern
    const highlightPattern = /Yellow highlight\s*\|\s*(?:Page|Location):\s*([\d,]+)\s*([\s\S]*?)(?=Yellow highlight\s*\||Note:|$)/gi;
    let match;

    while ((match = highlightPattern.exec(fullText)) !== null) {
      const locationNum = parseInt(match[1].replace(/,/g, ''), 10);
      let text = match[2].trim();

      text = text.replace(/Note:\s*$/i, '').trim();
      // Clean up PDF artifacts - page headers/footers, URLs, dates
      text = text.replace(/\d{1,2}\/\d{1,2}\/\d{2,4},?\s*\d{1,2}\s*:\s*\d{2}\s*(AM|PM)?\s*/gi, '');
      text = text.replace(/Page\s*\d+\s*of\s*\d+/gi, '');
      text = text.replace(/https?:\/\/[^\s]+/gi, '');
      // Fix common PDF ligature issues
      text = text.replace(/fi\s+/g, 'fi');
      text = text.replace(/fl\s+/g, 'fl');
      text = text.replace(/\s+/g, ' ').trim();

      if (text.length < 5) continue;
      if (text.toLowerCase().includes('options')) continue;

      book.highlightCount++;

      quotes.push({
        id: generateUUID(),
        bookId: book.id,
        bookTitle: book.title,
        author: book.author,
        text,
        location: `Location ${locationNum}`,
        highlightedAt: new Date().toISOString(),
        importedAt: new Date().toISOString(),
        isLiked: false,
      });
    }

    // If regex didn't work, try a simpler split approach
    if (quotes.length === 0) {
      const sections = fullText.split(/Yellow highlight\s*\|\s*(?:Page|Location):\s*/i);

      for (let i = 1; i < sections.length; i++) {
        const section = sections[i];
        const locMatch = section.match(/^([\d,]+)/);
        const locationNum = locMatch ? parseInt(locMatch[1].replace(/,/g, ''), 10) : undefined;

        let text = section.replace(/^[\d,]+\s*/, '').trim();
        text = text.split(/Note:/i)[0].trim();
        text = text.split(/Yellow highlight/i)[0].trim();
        // Clean up PDF artifacts
        text = text.replace(/\d{1,2}\/\d{1,2}\/\d{2,4},?\s*\d{1,2}\s*:\s*\d{2}\s*(AM|PM)?\s*/gi, '');
        text = text.replace(/Page\s*\d+\s*of\s*\d+/gi, '');
        text = text.replace(/https?:\/\/[^\s]+/gi, '');
        text = text.replace(/fi\s+/g, 'fi');
        text = text.replace(/fl\s+/g, 'fl');
        text = text.replace(/\s+/g, ' ').trim();

        if (text.length < 5) continue;

        book.highlightCount++;

        quotes.push({
          id: generateUUID(),
          bookId: book.id,
          bookTitle: book.title,
          author: book.author,
          text,
          location: locationNum ? `Location ${locationNum}` : undefined,
          highlightedAt: new Date().toISOString(),
          importedAt: new Date().toISOString(),
          isLiked: false,
        });
      }
    }
  } catch (error) {
    console.error('Error parsing PDF:', error);
  }

  return {
    quotes,
    books: quotes.length > 0 ? Array.from(booksMap.values()) : [],
    duplicatesSkipped: 0,
    newQuotesAdded: quotes.length,
  };
}

/**
 * Parse Amazon read.amazon.com/notebook HTML export
 */
export function parseAmazonHTML(htmlContent: string): ImportResult {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlContent, 'text/html');

  const quotes: Quote[] = [];
  const booksMap = new Map<string, Book>();

  let bookTitle = 'Unknown Book';
  let author = 'Unknown Author';

  const titleSelectors = [
    'h3.kp-notebook-metadata',
    '.kp-notebook-metadata h3',
    '[class*="bookTitle"]',
    'h1',
    'h2',
  ];

  for (const selector of titleSelectors) {
    const el = doc.querySelector(selector);
    if (el?.textContent?.trim() && el.textContent.trim().length > 0 && el.textContent.trim() !== 'YOUR KINDLE NOTES FOR:') {
      bookTitle = el.textContent.trim();
      break;
    }
  }

  const authorSelectors = [
    '.kp-notebook-metadata .authors',
    '[class*="author"]',
    '.a-size-base.a-color-secondary',
  ];

  for (const selector of authorSelectors) {
    const el = doc.querySelector(selector);
    if (el?.textContent?.trim()) {
      author = el.textContent.trim().replace(/^By:\s*/i, '');
      break;
    }
  }

  const bookKey = `${bookTitle.toLowerCase()}-${author.toLowerCase()}`;
  const book: Book = {
    id: generateUUID(),
    title: bookTitle,
    author: author,
    highlightCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  booksMap.set(bookKey, book);

  const highlightSelectors = [
    '#highlight',
    '[id^="highlight"]',
    '.kp-notebook-highlight',
    '.a-row.kp-notebook-highlight',
    '[class*="highlight"]',
  ];

  let highlightElements: NodeListOf<Element> | Element[] = doc.querySelectorAll(highlightSelectors[0]);

  for (const selector of highlightSelectors) {
    const elements = doc.querySelectorAll(selector);
    if (elements.length > 0) {
      highlightElements = elements;
      break;
    }
  }

  highlightElements.forEach((el) => {
    const text = el.textContent?.trim();
    if (!text || text.length < 5) return;

    if (text.toLowerCase().includes('yellow highlight') && text.length < 50) return;
    if (text.toLowerCase().includes('options')) return;

    let page: number | undefined;
    const pageMatch = el.parentElement?.textContent?.match(/page[:\s]+(\d+)/i) ||
                      el.previousElementSibling?.textContent?.match(/page[:\s]+(\d+)/i);
    if (pageMatch) {
      page = parseInt(pageMatch[1], 10);
    }

    book.highlightCount++;

    quotes.push({
      id: generateUUID(),
      bookId: book.id,
      bookTitle: book.title,
      author: book.author,
      text,
      page,
      highlightedAt: new Date().toISOString(),
      importedAt: new Date().toISOString(),
      isLiked: false,
    });
  });

  // Fallback: Try to extract highlights from text content using patterns
  if (quotes.length === 0) {
    const bodyText = doc.body?.textContent || '';
    const sections = bodyText.split(/Yellow highlight\s*\|\s*Page:\s*\d+/i);

    sections.forEach((section, index) => {
      if (index === 0) return;

      let text = section.trim();
      text = text.replace(/^Options\s*/i, '').trim();
      text = text.split(/Note:/i)[0].trim();
      text = text.split(/Yellow highlight/i)[0].trim();

      if (text.length < 10) return;

      const pageMatch = bodyText.slice(0, bodyText.indexOf(section)).match(/Page:\s*(\d+)/g);
      const page = pageMatch ? parseInt(pageMatch[pageMatch.length - 1].replace(/Page:\s*/i, ''), 10) : undefined;

      book.highlightCount++;

      quotes.push({
        id: generateUUID(),
        bookId: book.id,
        bookTitle: book.title,
        author: book.author,
        text,
        page,
        highlightedAt: new Date().toISOString(),
        importedAt: new Date().toISOString(),
        isLiked: false,
      });
    });
  }

  return {
    quotes,
    books: quotes.length > 0 ? Array.from(booksMap.values()) : [],
    duplicatesSkipped: 0,
    newQuotesAdded: quotes.length,
  };
}

/**
 * Detect file type and parse accordingly
 */
export function parseHighlightsFile(content: string, filename: string): ImportResult {
  const ext = filename.toLowerCase().split('.').pop();

  if (ext === 'html' || ext === 'htm') {
    return parseAmazonHTML(content);
  }

  return parseMyClippings(content);
}
