const fs = require('fs');
const path = require('path');
const { app } = require('electron');

class SessionManager {
  constructor() {
    this.sessionPath = path.join(app.getPath('userData'), 'session.json');
  }

  saveCookies(cookies) {
    const sessionData = {
      cookies: cookies,
      timestamp: Date.now(),
      expiresAt: this.calculateExpiry(cookies)
    };
    fs.writeFileSync(this.sessionPath, JSON.stringify(sessionData, null, 2));
  }

  loadCookies() {
    try {
      if (fs.existsSync(this.sessionPath)) {
        const data = JSON.parse(fs.readFileSync(this.sessionPath, 'utf8'));
        
        // Check if session expired
        if (data.expiresAt && data.expiresAt < Date.now()) {
          console.warn('Session expired');
          return null;
        }
        
        return data.cookies;
      }
    } catch (error) {
      console.error('Failed to load session:', error);
    }
    return null;
  }

  calculateExpiry(cookies) {
    // Find PHPSESSID cookie expiry
    const phpSession = cookies.find(c => c.name === 'PHPSESSID');
    if (phpSession && phpSession.expires > 0) {
      return phpSession.expires * 1000;
    }
    // Default: 2 hours from now
    return Date.now() + (2 * 60 * 60 * 1000);
  }

  clearSession() {
    if (fs.existsSync(this.sessionPath)) {
      fs.unlinkSync(this.sessionPath);
    }
  }

  async validateSession(page) {
    try {
      const cookies = this.loadCookies();
      if (!cookies) return false;

      await page.setCookie(...cookies);
      await page.goto('https://www.oikid.com/?a=Student/AccountInformation', {
        waitUntil: 'networkidle2',
        timeout: 10000
      });

      // Check if redirected to login
      const url = page.url();
      return !url.includes('login');
    } catch (error) {
      console.error('Session validation failed:', error);
      return false;
    }
  }
}

module.exports = SessionManager;


