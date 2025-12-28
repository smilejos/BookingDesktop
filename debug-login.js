// Debug script to inspect login page
// Run this separately to see the actual HTML structure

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
  const browser = await puppeteer.launch({
    headless: false,
    executablePath: getChromePath()
  });
  
  const page = await browser.newPage();
  
  await page.goto('https://www.oikid.com/login.php');
  
  console.log('\n=== Login Form Analysis ===\n');
  
  // Find all input fields
  const inputs = await page.evaluate(() => {
    const allInputs = Array.from(document.querySelectorAll('input'));
    return allInputs.map(input => ({
      type: input.type,
      name: input.name,
      id: input.id,
      placeholder: input.placeholder,
      className: input.className
    }));
  });
  
  console.log('Input Fields Found:');
  inputs.forEach((input, i) => {
    console.log(`${i + 1}. Type: ${input.type}, Name: ${input.name}, ID: ${input.id}, Class: ${input.className}`);
  });
  
  // Find all buttons
  const buttons = await page.evaluate(() => {
    const allButtons = Array.from(document.querySelectorAll('button'));
    return allButtons.map(btn => ({
      type: btn.type,
      name: btn.name,
      id: btn.id,
      text: btn.textContent.trim(),
      className: btn.className
    }));
  });
  
  console.log('\nButtons Found:');
  buttons.forEach((btn, i) => {
    console.log(`${i + 1}. Type: ${btn.type}, Name: ${btn.name}, ID: ${btn.id}, Text: "${btn.text}", Class: ${btn.className}`);
  });
  
  // Find form
  const formInfo = await page.evaluate(() => {
    const form = document.querySelector('form');
    if (form) {
      return {
        action: form.action,
        method: form.method,
        id: form.id,
        className: form.className
      };
    }
    return null;
  });
  
  if (formInfo) {
    console.log('\nForm Info:');
    console.log(`Action: ${formInfo.action}`);
    console.log(`Method: ${formInfo.method}`);
    console.log(`ID: ${formInfo.id}`);
    console.log(`Class: ${formInfo.className}`);
  }
  
  console.log('\n=== Keep browser open for 60 seconds ===');
  console.log('Inspect the page yourself, then the browser will close automatically.\n');
  
  await new Promise(resolve => setTimeout(resolve, 60000));
  await browser.close();
})();

