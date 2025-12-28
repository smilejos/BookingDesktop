const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

// Import core modules
const ConfigManager = require('../src/core/config-manager');
const SessionManager = require('../src/core/session-manager');
const BrowserManager = require('../src/core/browser-manager');
const AuthManager = require('../src/core/auth-manager');
const BookingEngine = require('../src/core/booking-engine');
const TeacherFetcher = require('../src/core/teacher-fetcher');
const BookingRushManager = require('../src/core/booking-rush-manager');
const Scheduler = require('../src/core/scheduler');

let mainWindow;
let managers = {};

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, '../src/renderer/index.html'));
}

async function initializeManagers() {
  managers.config = new ConfigManager();
  managers.session = new SessionManager();
  managers.browser = new BrowserManager(managers.session);
  managers.auth = new AuthManager(managers.browser, managers.session);
  managers.bookingEngine = new BookingEngine(managers.browser, managers.config);
  managers.teacherFetcher = new TeacherFetcher(managers.bookingEngine);
  managers.rushManager = new BookingRushManager(
    managers.bookingEngine,
    managers.browser,
    managers.session,
    managers.config
  );
  managers.scheduler = new Scheduler(managers.rushManager, managers.config);
}

// IPC Handlers
ipcMain.handle('get-config', () => {
  return managers.config.config;
});

ipcMain.handle('save-config', (event, newConfig) => {
  return managers.config.saveConfig(newConfig);
});

ipcMain.handle('get-saved-email', async () => {
  return await managers.auth.getStoredEmail();
});

ipcMain.handle('clear-credentials', async () => {
  await managers.auth.clearCredentials();
  return { success: true };
});

ipcMain.handle('login-manual', async () => {
  try {
    // Close any existing browser first
    await managers.browser.close();
    await managers.browser.launch({ headless: false });
    return await managers.auth.performManualLogin();
  } catch (error) {
    await managers.browser.close();
    throw error;
  }
});

ipcMain.handle('login-auto', async (event, { email, password }) => {
  try {
    // Close any existing browser first
    await managers.browser.close();
    await managers.auth.saveCredentials(email, password);
    await managers.browser.launch({ headless: false });
    return await managers.auth.autoLogin();
  } catch (error) {
    await managers.browser.close();
    throw error;
  }
});

ipcMain.handle('fetch-teachers', async () => {
  try {
    // Close any existing browser first
    await managers.browser.close();
    await managers.browser.launch({ headless: true });
    const result = await managers.teacherFetcher.fetchAllTeachers();
    await managers.browser.close();
    return result;
  } catch (error) {
    await managers.browser.close();
    throw error;
  }
});

ipcMain.handle('start-rush', async (event, selectedWeek) => {
  try {
    // Close any existing browser first
    await managers.browser.close();
    await managers.browser.launch({ headless: true });
    
    // Set the week offset based on selection
    // 'current' = week 0, 'next' = week +1, 'nextNext' = week +2
    const weekOffset = selectedWeek === 'next' ? '+1' : 
                       selectedWeek === 'nextNext' ? '+2' : 
                       '0';
    managers.rushManager.weekOffset = weekOffset;
    
    await managers.rushManager.prepareForRush();
    
    // Execute immediately for manual rush (no waiting!)
    const result = await managers.rushManager.executeBookingRush();
    await managers.browser.close();
    return result;
  } catch (error) {
    await managers.browser.close();
    throw error;
  }
});

ipcMain.handle('enable-auto-schedule', () => {
  managers.scheduler.startAutoSchedule();
  return { success: true };
});

ipcMain.handle('disable-auto-schedule', () => {
  managers.scheduler.stopAutoSchedule();
  return { success: true };
});

app.whenReady().then(async () => {
  await initializeManagers();
  createWindow();
});

app.on('window-all-closed', () => {
  // Close browser if still open
  if (managers.browser) {
    managers.browser.close().catch(() => {});
  }
  
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', async () => {
  // Cleanup on quit
  if (managers.browser) {
    await managers.browser.close().catch(() => {});
  }
});


