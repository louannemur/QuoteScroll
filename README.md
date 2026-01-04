# QuoteScroll

A Twitter/X-style feed for your Kindle book highlights. Import your highlights, browse them in a familiar social media format, and save your favorites.

## Features

- **Import Kindle Highlights** - Upload `My Clippings.txt` from your Kindle device or print to PDF from [read.amazon.com/notebook](https://read.amazon.com/notebook)
- **Twitter-like Feed** - Browse your highlights in a familiar, scrollable format
- **Like & Save** - Heart your favorite quotes to find them later
- **Copy & Share** - Easily copy quotes or share them with others
- **Dark Mode** - Easy on the eyes with X.com-style dark theme
- **Local Storage** - All data stays on your device, no account required
- **Responsive Design** - Works on desktop, tablet, and mobile

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/quotescroll.git
cd quotescroll
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Importing Your Highlights

### Method 1: Kindle Device (My Clippings.txt)

1. Connect your Kindle to your computer via USB
2. Navigate to the Kindle's root directory
3. Find the `My Clippings.txt` file
4. Upload it to QuoteScroll

### Method 2: Amazon Kindle Notebook (PDF)

1. Go to [read.amazon.com/notebook](https://read.amazon.com/notebook)
2. Select a book
3. Print the page to PDF (Cmd/Ctrl + P, then "Save as PDF")
4. Upload the PDF to QuoteScroll

## Tech Stack

- [Next.js 16](https://nextjs.org/) - React framework with App Router
- [React 19](https://react.dev/) - UI library
- [SCSS Modules](https://sass-lang.com/) - Styling
- [pdf.js](https://mozilla.github.io/pdf.js/) - PDF parsing
- [localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) - Data persistence

## Project Structure

```
quotescroll/
├── app/                  # Next.js App Router
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Main page
│   └── page.module.scss  # Page styles
├── common/               # Shared utilities
│   ├── parsers.ts        # Kindle file parsers
│   ├── types.ts          # TypeScript types
│   └── useQuoteStorage.ts # Storage hook
├── components/           # React components
│   ├── QuoteCard.tsx     # Individual quote display
│   ├── QuoteFeed.tsx     # Quote list
│   ├── Sidebar.tsx       # Navigation sidebar
│   ├── UploadPanel.tsx   # File upload
│   └── EmptyState.tsx    # Empty state message
├── public/               # Static assets
│   └── pdf.worker.min.mjs # PDF.js worker
└── styles/               # Global styles
    └── global.scss       # CSS reset and base styles
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.

## Acknowledgments

- Design inspired by [X.com](https://x.com) (Twitter)
- Built with the [Next.js](https://nextjs.org/) framework
