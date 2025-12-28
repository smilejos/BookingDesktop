const fs = require('fs');
const path = require('path');
const { app } = require('electron');

class ConfigManager {
  constructor() {
    this.configDir = app.getPath('userData');
    this.configPath = path.join(this.configDir, 'config.json');
    this.config = this.loadConfig();
  }

  getDefaultConfig() {
    return {
      version: "1.0.0",
      favoriteTeachers: [],        // ["2500", "3401", "5602"]
      favoriteTimeSlots: [],        // ["mon|18:30", "wed|19:00"]
      rushSettings: {
        enabled: true,
        maxClassesToBook: 3,
        retryAttempts: 2,
        requestDelay: 150           // ms between booking requests (sequential)
      },
      authentication: {
        method: "credentials",       // "credentials" | "manual" | "cookies"
        autoLogin: true
      },
      schedule: {
        checkTimes: ["11:50"],      // Monday 11:50 AM - start preparation
        rushTime: "12:00",          // Monday 12:00 PM - execute rush
        timezone: "Asia/Taipei"
      }
    };
  }

  loadConfig() {
    try {
      if (fs.existsSync(this.configPath)) {
        const data = fs.readFileSync(this.configPath, 'utf8');
        return { ...this.getDefaultConfig(), ...JSON.parse(data) };
      }
    } catch (error) {
      console.error('Failed to load config:', error);
    }
    return this.getDefaultConfig();
  }

  saveConfig(newConfig) {
    try {
      this.config = { ...this.config, ...newConfig };
      fs.writeFileSync(this.configPath, JSON.stringify(this.config, null, 2));
      return true;
    } catch (error) {
      console.error('Failed to save config:', error);
      return false;
    }
  }

  get(path) {
    return path.split('.').reduce((obj, key) => obj?.[key], this.config);
  }

  set(path, value) {
    const keys = path.split('.');
    const lastKey = keys.pop();
    const target = keys.reduce((obj, key) => obj[key] = obj[key] || {}, this.config);
    target[lastKey] = value;
    return this.saveConfig(this.config);
  }
}

module.exports = ConfigManager;


