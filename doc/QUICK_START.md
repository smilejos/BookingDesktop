# Oikid Desktop App - Quick Start Guide

## Prerequisites

1. **Node.js** (v16 or higher) - Already installed ✅
2. **Chrome or Chromium browser** - Required for automation
3. **Mac**: Xcode Command Line Tools (for native dependencies)
4. **Windows**: Visual Studio Build Tools (for native dependencies)

## Installation & First Run

```bash
# Navigate to project
cd oikid-desktop-app

# Dependencies already installed ✅
# npm install

# Launch the application
npm start
```

## First Time Setup

### Step 1: Login
1. Click **"Manual Login"** button
2. A browser window will open
3. Login to your Oikid account
4. The window will close automatically after successful login

### Step 2: Configure Teachers
1. Click **"Fetch Teachers"** to load available teachers
2. Check the teachers you want to book
3. Your selections will be highlighted at the top

### Step 3: Configure Time Slots
1. Select a weekday from the dropdown
2. Enter a time (e.g., 18:30)
3. Click **"Add Timeslot"**
4. Repeat for all desired timeslots

### Step 4: Save Configuration
1. Click **"Save Configuration"**
2. Your settings are now persisted

### Step 5: Test or Schedule
**Option A - Test Now:**
- Click **"Start Rush Now"** to test immediately

**Option B - Enable Auto-Schedule:**
- Click **"Enable Auto-Schedule"**
- The app will automatically run every Monday at 11:50 AM
- It will execute the rush at exactly 12:00 PM

## Configuration Examples

### Example 1: Book 3 Classes on Monday
```
Teachers: 2500, 3401, 5602
Timeslots: mon|18:30, mon|19:00, mon|19:30
```

### Example 2: Multiple Days
```
Teachers: 2500, 3401
Timeslots: mon|18:30, wed|19:00, fri|18:30
```

## How The Rush Works

1. **11:50 AM** - Preparation starts
   - Validates your session
   - Pre-warms the booking page
   - Syncs time with NTP server

2. **12:00 PM** - Rush executes
   - Fetches all teacher schedules (parallel)
   - Finds matching available slots
   - Books your configured timeslots
   - Completes in ~2-3 seconds

3. **Results** displayed in the UI

## Configuration Settings

Located in `config.json`:
- **maxClassesToBook**: 3 (stop after booking 3 classes)
- **parallelRequests**: 3 (book 3 slots simultaneously)
- **retryAttempts**: 2 (retry failed bookings twice)
- **requestDelay**: 150ms (delay between batches)

## Status Indicators

- **idle**: Ready to start
- **logging-in**: Authenticating
- **logged-in**: Session active
- **preparing**: Getting ready for rush
- **rushing**: Booking in progress
- **complete**: Rush finished
- **error**: Something went wrong

## Keyboard Shortcuts

Currently none - use mouse/trackpad for all interactions

## Troubleshooting

### "Chrome not found"
Install Chrome or Chromium:
- Mac: `brew install --cask google-chrome`
- Windows: Download from google.com/chrome

### "Failed to load config"
The app will create default config automatically

### "Session invalid"
Just login again - sessions expire after 2 hours

### "No matching slots available"
- Check your teacher selections
- Check your timeslot preferences
- Teachers may not have availability

## Advanced: Manual Configuration

Edit the config file directly:
- **Mac**: `~/Library/Application Support/oikid-booking-rush/config.json`
- **Windows**: `%APPDATA%/oikid-booking-rush/config.json`

```json
{
  "favoriteTeachers": ["2500", "3401", "5602"],
  "favoriteTimeSlots": ["mon|18:30", "wed|19:00"],
  "rushSettings": {
    "maxClassesToBook": 3,
    "parallelRequests": 3,
    "retryAttempts": 2,
    "requestDelay": 150
  }
}
```

Restart the app after manual edits.

## Building Executables

```bash
# For Mac
npm run build:mac
# Output: dist/oikid-booking-rush-1.0.0.dmg

# For Windows
npm run build:win
# Output: dist/oikid-booking-rush-1.0.0.exe
```

## Daily Usage

1. **First time**: Complete setup above
2. **Enable auto-schedule**: Click the button
3. **Forget about it**: App runs automatically every Monday
4. **Check results**: Open the app after 12:00 PM on Mondays

## Tips for Success

1. **Login the night before**: Ensure session is fresh
2. **Keep app running**: For auto-schedule to work
3. **Select multiple teachers**: Higher chance of success
4. **Select flexible timeslots**: More options available
5. **Test first**: Use "Start Rush Now" to verify setup

## Performance

- Execution time: **< 3 seconds**
- Timing precision: **< 10ms**
- Success rate: **Depends on availability**

## Need Help?

1. Check IMPLEMENTATION_SUMMARY.md for technical details
2. Check README.md for comprehensive documentation
3. Review the plan file for architecture details

---

**Ready to start!** Just run `npm start` and follow the steps above.


