# Oikid Booking Rush Desktop App

A standalone, cross-platform (Mac + Windows) Electron desktop application for automated competitive booking on Oikid.com every Monday at 12:00 PM.

## Features

- ✅ **Fully Standalone** - No Chrome Extension needed
- ✅ **Built-in Teacher/Timeslot Selection** - Easy UI for configuration
- ✅ **Competitive Rush Mode** - Precision timing with NTP sync and pre-warming
- ✅ **Auto-Login** - Session management with credential storage
- ✅ **Zero External Dependencies** - Everything bundled for end users
- ✅ **Cross-Platform** - Single codebase for Mac and Windows
- ✅ **Auto-Scheduler** - Set and forget, runs every Monday at 11:50 AM

## Installation

### For End Users

1. Download the installer for your platform:
   - **Mac**: `oikid-booking-rush-1.0.0.dmg`
   - **Windows**: `oikid-booking-rush-1.0.0.exe`

2. Run the installer and follow the instructions

3. Launch the app

### For Developers

1. Clone the repository
2. Install dependencies:
   ```bash
   cd oikid-desktop-app
   npm install
   ```

3. Run the app in development mode:
   ```bash
   npm start
   ```

## Usage

### 1. Authentication

- **Manual Login**: Opens a browser window for you to login manually
- **Auto Login**: Save your credentials for automatic login

### 2. Configure Teachers

1. Click "Fetch Teachers" to load available teachers
2. Check the teachers you want to book
3. Selected teachers will be saved to your configuration

### 3. Configure Time Slots

1. Select a weekday and time
2. Click "Add Timeslot" to add it to your preferences
3. The app will try to book classes matching these slots

### 4. Start Booking Rush

**Option A: Manual Rush**
- Click "Start Rush Now" to execute immediately
- The app will prepare, sync time, and execute the booking

**Option B: Auto-Schedule**
- Click "Enable Auto-Schedule"
- The app will automatically run every Monday at 11:50 AM
- At 12:00 PM, it will execute the booking rush

## How It Works

### Rush Execution Flow

1. **Preparation Phase (11:50 AM)**
   - Validates session
   - Pre-warms the booking page
   - Syncs time with NTP server
   - Calculates target week

2. **Wait Phase (11:50-12:00 AM)**
   - Precision wait using busy loop
   - Fires at exactly 12:00:00 PM

3. **Execution Phase (12:00 PM)**
   - **Phase 1**: Fetch all teacher schedules in parallel
   - **Phase 2**: Find slots matching your preferences
   - **Phase 3**: Shuffle to avoid conflicts
   - **Phase 4**: Book slots in batches with retry logic

### Performance

- Total execution time: **< 3 seconds**
- Timing precision: **< 10ms** from target time
- Parallel requests: **3 concurrent** (configurable)
- Retry logic: **2 retries** per booking (configurable)

## Configuration

All configuration is stored in:
- **Mac**: `~/Library/Application Support/oikid-booking-rush/config.json`
- **Windows**: `%APPDATA%/oikid-booking-rush/config.json`

### Config Structure

```json
{
  "version": "1.0.0",
  "favoriteTeachers": ["2500", "3401", "5602"],
  "favoriteTimeSlots": ["mon|18:30", "wed|19:00"],
  "rushSettings": {
    "enabled": true,
    "maxClassesToBook": 3,
    "parallelRequests": 3,
    "retryAttempts": 2,
    "requestDelay": 150
  },
  "authentication": {
    "method": "credentials",
    "autoLogin": true
  },
  "schedule": {
    "checkTimes": ["11:50"],
    "rushTime": "12:00",
    "timezone": "Asia/Taipei"
  }
}
```

## Building

### Build for Current Platform

```bash
npm run build:mac     # On Mac
npm run build:win     # On Windows
```

### Build for All Platforms

```bash
npm run build:all
```

Output files will be in the `dist/` directory.

## Technical Architecture

### Core Modules

- **ConfigManager**: Configuration persistence
- **SessionManager**: Cookie and session management
- **AuthManager**: Login handling (manual and auto)
- **BrowserManager**: Puppeteer browser automation
- **BookingEngine**: API calls for booking
- **TeacherFetcher**: Teacher discovery
- **BookingRushManager**: High-performance rush coordination
- **Scheduler**: Cron-based auto-scheduling
- **HTMLParser**: Parse HTML schedule responses
- **TimeSync**: NTP time synchronization

### Tech Stack

- **Electron**: Desktop app framework
- **React**: UI framework
- **Puppeteer**: Browser automation
- **Keytar**: Secure credential storage
- **node-cron**: Task scheduling
- **ntp-client**: Time synchronization
- **jsdom**: HTML parsing

## Security

- Credentials are stored securely using the OS keychain (via Keytar)
- Session cookies are stored locally and validated before use
- No credentials or cookies are transmitted except to oikid.com

## Troubleshooting

### "Session invalid" error
- Click "Manual Login" or "Auto Login" to refresh your session

### "No teachers or timeslots configured" error
- Make sure you've selected at least one teacher and one timeslot
- Click "Save Configuration" after making changes

### App won't start
- Check that no other instance is running
- Try deleting the config file and starting fresh

### Rush timing is off
- The app uses NTP sync for precision timing
- Check your internet connection
- Ensure your system clock is roughly correct

## Development

### Project Structure

```
oikid-desktop-app/
├── electron/
│   ├── main.js           # Electron main process
│   └── preload.js        # IPC bridge
├── src/
│   ├── core/             # Core business logic
│   ├── utils/            # Utility modules
│   └── renderer/         # React UI
├── build/                # Build resources (icons)
├── package.json
└── README.md
```

### Adding Features

1. Add core logic to `src/core/`
2. Add IPC handler in `electron/main.js`
3. Add IPC call in `electron/preload.js`
4. Add UI in `src/renderer/App.jsx`

## License

MIT

## Support

For issues or questions, please open an issue on the repository.


