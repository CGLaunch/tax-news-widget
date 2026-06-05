# Tax News Widget Suite

A comprehensive widget system for CPA websites featuring smart-ranked tax news, federal tax bill tracking, and Arkansas tax bill tracking.

## Features

### 1. **Smart Tax News Widget** (`<tax-news-widget>`)
- Pulls current tax news from CNBC
- **Smart Ranking Algorithm**: Prioritizes headlines by importance
  - Critical keywords (corporate tax rate, tax reform): 100 points
  - High importance (federal tax, tax bill, deadline): 50 points
  - Medium importance (proposals, congress): 25 points
  - Low importance (tips, local tax): 5 points
- **Freshness Decay**: Newer stories get a boost, but important ones stay at top
- **Arkansas-Specific Content**: Separately tagged and can be included/excluded
- **Breaking News Badges**: Highlights within 2 hours with high importance
- Auto-updates on configurable interval (default: 1 hour)

### 2. **Federal Tax Bill Tracker** (`<federal-bill-tracker>`)
- Tracks current federal tax bill in Congress
- Displays bill number, status, and summary
- Links to Congress.gov
- Updates daily

### 3. **Arkansas Tax Bill Tracker** (`<arkansas-bill-tracker>`)
- Tracks current Arkansas state tax bill
- State-specific styling and branding
- Displays bill details and latest action
- Links to Arkansas Legislature website
- Updates daily

## Installation

### Server Setup

```bash
# Clone the repository
git clone https://github.com/CGLaunch/tax-news-widget.git
cd tax-news-widget

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your API keys (optional)

# Start the server
npm start
```

The server will run on `http://localhost:3000`

## Usage

### Basic HTML Integration

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tax News for CPAs</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      padding: 20px;
      background: #f3f4f6;
    }
    
    .container {
      max-width: 1200px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 20px;
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Tax News Widget -->
    <tax-news-widget 
      api-url="http://localhost:3000" 
      include-arkansas="true"
      update-interval="3600000">
    </tax-news-widget>
    
    <!-- Federal Bill Tracker -->
    <federal-bill-tracker 
      api-url="http://localhost:3000"
      update-interval="86400000">
    </federal-bill-tracker>
    
    <!-- Arkansas Bill Tracker -->
    <arkansas-bill-tracker 
      api-url="http://localhost:3000"
      update-interval="86400000">
    </arkansas-bill-tracker>
  </div>

  <!-- Load widgets -->
  <script src="http://localhost:3000/widgets/tax-news.js"></script>
  <script src="http://localhost:3000/widgets/bill-tracker-federal.js"></script>
  <script src="http://localhost:3000/widgets/bill-tracker-arkansas.js"></script>
</body>
</html>
```

## Widget Attributes

### `<tax-news-widget>`
- `api-url`: Base URL of the server (default: `http://localhost:3000`)
- `include-arkansas`: Include Arkansas tax news (default: `false`)
- `update-interval`: Refresh interval in milliseconds (default: `3600000` = 1 hour)

### `<federal-bill-tracker>`
- `api-url`: Base URL of the server (default: `http://localhost:3000`)
- `update-interval`: Refresh interval in milliseconds (default: `86400000` = 24 hours)

### `<arkansas-bill-tracker>`
- `api-url`: Base URL of the server (default: `http://localhost:3000`)
- `update-interval`: Refresh interval in milliseconds (default: `86400000` = 24 hours)

## Smart Ranking Algorithm

The tax news widget uses a multi-factor ranking system:

1. **Importance Scoring**: Keywords determine baseline importance
2. **Freshness Bonus**: Newer stories get a +2 points per hour (up to 48 hours)
3. **Final Score**: `importanceScore + (max(0, 48 - ageHours) * 2)`
4. **Top 15 Articles**: Only the highest-scoring articles are displayed
5. **Breaking News Detection**: Stories < 2 hours old with importance > 50 get flagged

### Example Scoring

- "Corporate Tax Rate Increases 50%" (1 hour old): 
  - Importance: 100 (critical keyword)
  - Freshness: +46
  - **Final: 146** ✅ Top priority

- "IRS Announces King Cobra Tax Deduction in Kentucky" (30 min old):
  - Importance: 5 (low keyword)
  - Freshness: +47
  - **Final: 52** ❌ Likely filtered out

## Development

### Project Structure

```
tax-news-widget/
├── server.js              # Express server
├── services/
│   ├── newsService.js     # News fetching & ranking
│   └── billService.js     # Bill tracking
├── public/
│   ├── index.html
│   └── widgets/
│       ├── tax-news-widget.js
│       ├── bill-tracker-federal.js
│       ├── bill-tracker-arkansas.js
├── package.json
├── .env.example
└── README.md
```

## Performance

- **Caching**: News cached for 1 hour, bills for 24 hours
- **Widget Size**: ~15KB for all three widgets combined
- **API Calls**: Minimal - one call per widget refresh
- **CPU**: Lightweight ranking algorithm (<1ms)

## Customization

### Changing Keywords

Edit `services/newsService.js` to modify importance keywords:

```javascript
const IMPORTANCE_KEYWORDS = {
  critical: ['your', 'keywords', 'here'],
  high: [...],
  // etc
};
```

### Styling Widgets

Each widget uses Shadow DOM for style isolation. Customize by modifying the `style.textContent` in each widget file.

## License

MIT
