const cron = require('node-cron');

class Scheduler {
  constructor(rushManager, configManager) {
    this.rushManager = rushManager;
    this.config = configManager;
    this.jobs = [];
  }

  startAutoSchedule() {
    // Run every Monday at 11:50 AM (10 minutes before rush)
    const job = cron.schedule('50 11 * * 1', async () => {
      console.log('🔔 Auto-schedule triggered');
      
      try {
        // Prepare for rush
        await this.rushManager.prepareForRush();
        
        // Wait until 12:00 PM for competitive rush
        const rushTime = this.rushManager.getNextMonday12PM();
        await this.rushManager.waitForRushTime(rushTime);
        
        // Execute rush for next week (competitive booking)
        this.rushManager.weekOffset = '+1'; // Always next week for auto-schedule
        const results = await this.rushManager.executeBookingRush();
        
        console.log('✅ Rush complete:', results);
        
        // TODO: Send notification
      } catch (error) {
        console.error('❌ Auto-schedule failed:', error);
        // TODO: Send error notification
      }
    }, {
      timezone: this.config.get('schedule.timezone')
    });

    this.jobs.push(job);
    console.log('📅 Auto-schedule enabled: Every Monday 11:50 AM');
  }

  stopAutoSchedule() {
    this.jobs.forEach(job => job.stop());
    this.jobs = [];
    console.log('🛑 Auto-schedule disabled');
  }
}

module.exports = Scheduler;


