const keytar = require('keytar');
const SESSION_SERVICE = 'oikid-desktop-app';

class AuthManager {
  constructor(browserManager, sessionManager) {
    this.browser = browserManager;
    this.session = sessionManager;
  }

  // Method 1: Manual Login (popup browser)
  async performManualLogin() {
    await this.browser.launch({ headless: false });
    const page = await this.browser.getPage();
    
    try {
      await page.goto('https://www.oikid.com/login.php', {
        waitUntil: 'domcontentloaded',
        timeout: 15000
      });
      
      console.log('Waiting for user to complete login...');
      
      // Wait for navigation away from login page
      await page.waitForFunction(() => {
        return !window.location.href.includes('login');
      }, { timeout: 300000 }); // 5 minutes
      
      // Wait for cookies to be set
      await page.waitForTimeout(2000);
      
      // Save cookies
      const cookies = await page.cookies();
      this.session.saveCookies(cookies);
      
      await this.browser.close();
      return { success: true };
    } catch (error) {
      await this.browser.close();
      throw error;
    }
  }

  // Method 2: Auto-login with stored credentials
  async autoLogin() {
    let email = await this.getStoredEmail();
    let password = await keytar.getPassword(SESSION_SERVICE, email);
    
    // If no stored credentials, this might be first login - check if credentials were passed
    if (!email || !password) {
      throw new Error('No credentials stored. Please enter email and password.');
    }

    await this.browser.launch({ headless: false });
    const page = await this.browser.getPage();
    
    try {
      console.log('Navigating to login page...');
      await page.goto('https://www.oikid.com/login.php', { 
        waitUntil: 'domcontentloaded',
        timeout: 15000 
      });
      
      // Wait for page to fully load
      await page.waitForTimeout(3000);
      
      console.log('Looking for login form...');
      
      // Try multiple possible selectors for email/username field
      const usernameSelectors = [
        'input[name="Username"]',
        'input[name="username"]', 
        'input[type="email"]',
        'input[id="Username"]',
        'input[id="username"]',
        'input[placeholder*="mail"]',
        'input[placeholder*="帳號"]'
      ];
      
      let usernameField = null;
      for (const selector of usernameSelectors) {
        try {
          usernameField = await page.$(selector);
          if (usernameField) {
            console.log(`Found username field with selector: ${selector}`);
            break;
          }
        } catch (e) {
          continue;
        }
      }
      
      if (!usernameField) {
        throw new Error('Could not find username field on login page');
      }
      
      // Clear and type email
      await usernameField.click({ clickCount: 3 });
      await page.keyboard.press('Backspace');
      await usernameField.type(email, { delay: 100 });
      console.log('Email entered');
      
      // Now find password field
      const passwordSelectors = [
        'input[name="Password"]',
        'input[name="password"]',
        'input[type="password"]',
        'input[id="Password"]',
        'input[id="password"]'
      ];
      
      let passwordField = null;
      for (const selector of passwordSelectors) {
        try {
          passwordField = await page.$(selector);
          if (passwordField) {
            console.log(`Found password field with selector: ${selector}`);
            break;
          }
        } catch (e) {
          continue;
        }
      }
      
      if (!passwordField) {
        throw new Error('Could not find password field on login page');
      }
      
      // Clear and type password
      await passwordField.click({ clickCount: 3 });
      await page.keyboard.press('Backspace');
      await passwordField.type(password, { delay: 100 });
      console.log('Password entered');
      
      // Try to check "remember me" if it exists
      try {
        const rememberMe = await page.$('input[name="AutoLogin"]');
        if (rememberMe) {
          await rememberMe.click();
          console.log('Remember me checked');
        }
      } catch (e) {
        console.log('AutoLogin checkbox not found, continuing...');
      }
      
      // Wait a moment before submitting
      await page.waitForTimeout(1000);
      
      console.log('Submitting login form...');
      
      // Use Promise.all to wait for navigation while clicking
      try {
        await Promise.all([
          page.waitForNavigation({ 
            waitUntil: 'domcontentloaded',
            timeout: 10000 
          }),
          // Click the submit button INSIDE the login form
          page.evaluate(() => {
            const form = document.querySelector('form#idForm');
            if (form) {
              const submitBtn = form.querySelector('button[type="submit"]');
              if (submitBtn) {
                submitBtn.click();
                return true;
              }
            }
            // Fallback: try any submit button
            const anySubmit = document.querySelector('button[type="submit"]');
            if (anySubmit) {
              anySubmit.click();
              return true;
            }
            return false;
          })
        ]);
        console.log('Navigation completed after form submission');
      } catch (e) {
        console.log('Navigation timeout or form submission failed:', e.message);
        
        // Try pressing Enter as backup
        try {
          await Promise.all([
            page.waitForNavigation({ 
              waitUntil: 'domcontentloaded',
              timeout: 5000 
            }),
            passwordField.press('Enter')
          ]);
          console.log('Navigation completed after pressing Enter');
        } catch (err) {
          console.log('Enter method also failed, checking page status...');
        }
      }
      
      // Wait for cookies to be set
      await page.waitForTimeout(2000);
      
      // Verify login success
      const url = page.url();
      console.log('Current URL:', url);
      
      // Check if still on login page
      if (url.includes('login.php') || url.includes('login')) {
        // Take a screenshot for debugging
        try {
          const screenshot = await page.screenshot({ encoding: 'base64' });
          console.log('Still on login page. Screenshot taken (not saved).');
        } catch (e) {
          // Ignore screenshot errors
        }
        
        // Check if there's any visible error message
        const pageContent = await page.content();
        if (pageContent.includes('密碼錯誤') || pageContent.includes('帳號錯誤') || 
            pageContent.includes('incorrect') || pageContent.includes('invalid')) {
          throw new Error('Login failed - incorrect username or password');
        }
        
        throw new Error('Login failed - still on login page. The submit button may not be working correctly.');
      }
      
      // Save cookies
      const cookies = await page.cookies();
      console.log(`Saving ${cookies.length} cookies`);
      this.session.saveCookies(cookies);
      
      await this.browser.close();
      return { success: true };
    } catch (error) {
      console.error('Auto-login error:', error.message);
      await this.browser.close();
      throw error;
    }
  }

  async saveCredentials(email, password) {
    await keytar.setPassword(SESSION_SERVICE, email, password);
    // Store email separately for retrieval
    await keytar.setPassword(SESSION_SERVICE, 'stored_email', email);
  }

  async getStoredEmail() {
    return await keytar.getPassword(SESSION_SERVICE, 'stored_email');
  }

  async clearCredentials() {
    const email = await this.getStoredEmail();
    if (email) {
      await keytar.deletePassword(SESSION_SERVICE, email);
      await keytar.deletePassword(SESSION_SERVICE, 'stored_email');
    }
  }
}

module.exports = AuthManager;


