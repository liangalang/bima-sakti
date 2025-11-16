# Link Tracking Website

A full-stack web application that allows you to create tracking links and monitor the geographic location of visitors who click on them.

## Features

- 🔗 Create custom tracking links
- 📍 Capture visitor geolocation (country, city, coordinates)
- 📊 View detailed analytics with charts and graphs
- 🗺️ Visual representation of visitor locations
- 📋 Copy tracking links to clipboard
- 💾 SQLite database for data persistence

## Tech Stack

### Backend
- Node.js with Express
- SQLite3 for database
- Axios for geolocation API calls
- ipapi.co for IP-based geolocation

### Frontend
- React
- Tailwind CSS for styling
- Recharts for data visualization
- Axios for API calls

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm

### Backend Setup

1. Navigate to the backend directory:
```bash
cd tracking-links/backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the backend server:
```bash
npm start
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd tracking-links/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Usage

1. **Create a Tracking Link**
   - Click "Create New Tracking Link"
   - Enter the destination URL
   - Optionally add a title
   - Click "Create Link"

2. **Share Your Link**
   - Copy the generated tracking URL
   - Share it with your audience

3. **View Analytics**
   - Click "View Details" on any link
   - See total clicks, countries, and cities
   - View charts showing geographic distribution
   - Check detailed visit history with timestamps and locations

## API Endpoints

- `POST /api/links` - Create a new tracking link
- `GET /api/links` - Get all tracking links with statistics
- `GET /api/links/:id` - Get specific link details
- `GET /api/links/:id/visits` - Get visit history for a link
- `GET /t/:shortId` - Redirect endpoint that captures visitor data

## Database Schema

### Links Table
- id (INTEGER PRIMARY KEY)
- shortId (TEXT UNIQUE)
- originalUrl (TEXT)
- title (TEXT)
- createdAt (DATETIME)

### Visits Table
- id (INTEGER PRIMARY KEY)
- linkId (INTEGER FOREIGN KEY)
- ip (TEXT)
- country (TEXT)
- city (TEXT)
- region (TEXT)
- latitude (REAL)
- longitude (REAL)
- userAgent (TEXT)
- timestamp (DATETIME)

## Notes

- The application uses ipapi.co's free API for geolocation (no API key required)
- Localhost visits are detected and labeled as "Local/Development"
- All data is stored locally in SQLite database
- The tracking link format is: `http://localhost:5000/t/{shortId}`

## License

MIT
