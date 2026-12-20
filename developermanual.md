# Developer Manual

## Installation

Install Node.js and clone the repository.

Run:

```
npm install
```

Create a .env file containing:

```
SUPABASE_URL=your_url
SUPABASE_KEY=your_server_key
AIRNOW_API_KEY=your_key
```

Create a searches table in Supabase with the required columns and grant the server role permission to select and insert records.

## Running the Application

Run:

```
node index.js
```

Open http://localhost:3000 in your browser.

## Testing

Test the application by searching for ZIP codes, comparing locations, and checking if searches appear in the database.


## API Endpoints

- GET /airquality - Gets air quality data from AirNow using a ZIP code.
- GET /searches - Retrieves recent searches from Supabase.
- POST /searches - Saves search information to Supabase.

## Known Bugs and Limitations

- Some ZIP codes may not return data.
- The website relies on the AirNow API being available.
- Only United States ZIP codes are supported.

## Future Development

- Add air quality forecasts.
- Add historical air quality data.
- Improve mobile compatibility.
- Add more comparison options.
