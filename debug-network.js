// Debug Mode - Run this to see network requests

const puppeteer = require('puppeteer-core');
const { execSync } = require('child_process');
const os = require('os');

function getChromePath() {
  if (os.platform() === 'darwin') {
    try {
      return execSync('which chromium').toString().trim() || 
             execSync('which google-chrome').toString().trim() ||
             '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    } catch (e) {
      return '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    }
  }
  return 'google-chrome';
}

(async () => {
  console.log('🔍 Starting debug browser with DevTools...\n');
  
  const browser = await puppeteer.launch({
    headless: false,  // Show browser
    devtools: true,   // Open DevTools automatically
    executablePath: getChromePath(),
    args: ['--auto-open-devtools-for-tabs']
  });
  
  const page = await browser.newPage();
  
  // Log all network requests
  page.on('request', request => {
    console.log('→', request.method(), request.url());
  });
  
  page.on('response', response => {
    console.log('←', response.status(), response.url());
  });
  
  // Navigate to login page
  console.log('📍 Navigating to Oikid login...\n');
  await page.goto('https://www.oikid.com/login.php');
  
  console.log('✅ Browser opened with DevTools!');
  console.log('💡 You can now:');
  console.log('   - See Network tab in DevTools');
  console.log('   - Login manually');
  console.log('   - Test API calls');
  console.log('   - Inspect responses\n');
  console.log('⏰ Browser will stay open until you close it manually\n');
  
  // Keep browser open
  await new Promise(() => {});
})();

