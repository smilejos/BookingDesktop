class Logger {
  constructor(name) {
    this.name = name;
  }

  log(message, ...args) {
    console.log(`[${this.name}] ${message}`, ...args);
  }

  info(message, ...args) {
    console.info(`[${this.name}] ℹ️ ${message}`, ...args);
  }

  warn(message, ...args) {
    console.warn(`[${this.name}] ⚠️ ${message}`, ...args);
  }

  error(message, ...args) {
    console.error(`[${this.name}] ❌ ${message}`, ...args);
  }

  success(message, ...args) {
    console.log(`[${this.name}] ✅ ${message}`, ...args);
  }
}

module.exports = Logger;


