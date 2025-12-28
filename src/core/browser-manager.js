const puppeteer = require('puppeteer-core');
const path = require('path');

class BrowserManager {
  constructor(sessionManager) {
    this.session = sessionManager;
    this.browser = null;
    this.page = null;
  }

  getChromiumPath() {
    // Get the path to Electron's bundled Chromium
    const electron = require('electron');
    const app = electron.app || electron.remote.app;
    
    // Use system Chrome/Chromium if available
    const { execSync } = require('child_process');
    const os = require('os');
    
    if (os.platform() === 'darwin') {
      try {
        return execSync('which chromium').toString().trim() || 
               execSync('which google-chrome').toString().trim() ||
               '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
      } catch (e) {
        return '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
      }
    } else if (os.platform() === 'win32') {
      return 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
    } else {
      return 'google-chrome';
    }
  }

  async launch(options = {}) {
    const defaultOptions = {
      headless: options.headless !== false ? true : false,
      args: [
        '--disable-gpu',
        '--disable-dev-shm-usage',
        '--disable-setuid-sandbox',
        '--no-sandbox',
        '--disable-web-security',
        '--disable-features=IsolateOrigins,site-per-process'
      ],
      executablePath: this.getChromiumPath(),
      ...options
    };

    this.browser = await puppeteer.launch(defaultOptions);
    this.page = await this.browser.newPage();

    // Enable request/response logging for debugging
    this.page.on('request', request => {
      console.log('→ REQUEST:', request.method(), request.url().substring(0, 100));
    });
    
    this.page.on('response', async response => {
      const url = response.url();
      if (url.includes('Student/Booking2') || url.includes('TeacherList') || url.includes('CreateClassroom')) {
        console.log('← RESPONSE:', response.status(), url);
        try {
          const text = await response.text();
          console.log('  Body preview:', text.substring(0, 200));
        } catch (e) {
          // Ignore errors reading response body
        }
      }
    });
    
    this.page.on('console', msg => {
      console.log('🖥️ Browser Console:', msg.text());
    });

    // Load session cookies if available
    const cookies = this.session.loadCookies();
    if (cookies) {
      await this.page.setCookie(...cookies);
    }

    // Optimize: block unnecessary resources
    await this.page.setRequestInterception(true);
    this.page.on('request', (req) => {
      const resourceType = req.resourceType();
      if (['image', 'font', 'media'].includes(resourceType)) {
        req.abort();
      } else {
        req.continue();
      }
    });

    return this.browser;
  }

  async navigate(url) {
    if (!this.page) {
      throw new Error('Browser not launched');
    }
    await this.page.goto(url, { waitUntil: 'networkidle2' });
  }

  getPage() {
    return this.page;
  }

  async close() {
    try {
      if (this.page) {
        await this.page.close().catch(() => {});
        this.page = null;
      }
      if (this.browser) {
        await this.browser.close().catch(() => {});
        this.browser = null;
      }
    } catch (error) {
      // Ignore close errors
      this.browser = null;
      this.page = null;
    }
  }
}

module.exports = BrowserManager;

