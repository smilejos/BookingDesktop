const ntpClient = require('ntp-client');

class TimeSync {
  constructor() {
    this.offset = 0;
    this.lastSync = null;
  }

  async synchronize() {
    return new Promise((resolve, reject) => {
      ntpClient.getNetworkTime('pool.ntp.org', 123, (err, date) => {
        if (err) {
          console.error('NTP sync failed:', err);
          reject(err);
          return;
        }
        
        this.offset = date.getTime() - Date.now();
        this.lastSync = Date.now();
        console.log(`Time synchronized. Offset: ${this.offset}ms`);
        resolve(this.offset);
      });
    });
  }

  getCurrentTime() {
    return Date.now() + this.offset;
  }

  shouldResync() {
    // Re-sync if more than 10 minutes since last sync
    return !this.lastSync || (Date.now() - this.lastSync > 10 * 60 * 1000);
  }
}

module.exports = TimeSync;


