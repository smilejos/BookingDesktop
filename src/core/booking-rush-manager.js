const TimeSync = require('../utils/time-sync');

class BookingRushManager {
  constructor(bookingEngine, browserManager, sessionManager, configManager) {
    this.bookingEngine = bookingEngine;
    this.browser = browserManager;
    this.session = sessionManager;
    this.config = configManager;
    this.timeSync = new TimeSync();
    this.status = 'idle';
    this.weekOffset = '0'; // Default to current week
  }

  async prepareForRush() {
    console.log('🔥 Preparing for booking rush...');
    this.status = 'preparing';

    // 1. Validate session
    const page = await this.browser.getPage();
    const isValid = await this.session.validateSession(page);
    if (!isValid) {
      throw new Error('Session invalid. Please re-login.');
    }
    console.log('✅ Session validated');

    // 2. Navigate to booking page (pre-warm)
    await page.goto('https://www.oikid.com/?a=Student/Booking2', {
      waitUntil: 'networkidle2'
    });
    console.log('✅ Pre-warmed booking page');

    // 3. Sync time
    await this.timeSync.synchronize();
    console.log('✅ Time synchronized');

    // 4. Calculate target week
    this.targetWeekTimestamp = this.calculateNextWeekTimestamp();
    console.log(`✅ Target week: ${new Date(this.targetWeekTimestamp * 1000).toISOString()}`);

    this.status = 'ready';
  }

  async waitForRushTime(targetTime) {
    const now = this.timeSync.getCurrentTime();
    const delay = targetTime - now;

    if (delay < 0) {
      console.warn('Target time already passed!');
      return;
    }

    console.log(`⏳ Waiting ${Math.round(delay / 1000)} seconds until rush...`);

    // Coarse wait (until 1 second before)
    if (delay > 1000) {
      await new Promise(resolve => setTimeout(resolve, delay - 1000));
    }

    // Fine-grained busy wait for precision
    while (this.timeSync.getCurrentTime() < targetTime) {
      // Busy loop for maximum precision
    }

    const actualTime = this.timeSync.getCurrentTime();
    const precision = actualTime - targetTime;
    console.log(`🎯 Fired! Precision: ${precision}ms`);
  }

  async executeBookingRush() {
    const startTime = this.timeSync.getCurrentTime();
    console.log('🚀 BOOKING RUSH STARTED!');
    this.status = 'executing';

    const teachers = this.config.get('favoriteTeachers');
    const timeslots = this.config.get('favoriteTimeSlots');
    const maxClasses = this.config.get('rushSettings.maxClassesToBook');

    if (!teachers.length || !timeslots.length) {
      throw new Error('No teachers or timeslots configured');
    }

    // PHASE 1: Fetch all teacher schedules in parallel
    console.log(`📊 Fetching schedules for ${teachers.length} teachers (Week: ${this.weekOffset})...`);
    const fetchPromises = teachers.map(tid => 
      this.bookingEngine.fetchTeacherSchedule(tid, this.targetWeekTimestamp)
        .catch(err => {
          console.error(`Failed to fetch teacher ${tid}:`, err);
          return { teacherId: tid, availableSlots: [] };
        })
    );

    const schedules = await Promise.all(fetchPromises);
    const phase1Time = this.timeSync.getCurrentTime() - startTime;
    console.log(`✅ Phase 1 complete: ${phase1Time}ms`);

    // PHASE 2: Find matching slots
    const allSlots = [];
    schedules.forEach(schedule => {
      schedule.availableSlots.forEach(slot => {
        if (timeslots.includes(slot.slot)) {
          allSlots.push({
            ...slot,
            teacherId: schedule.teacherId
          });
        }
      });
    });

    const phase2Time = this.timeSync.getCurrentTime() - startTime - phase1Time;
    console.log(`✅ Phase 2 complete: ${phase2Time}ms`);
    console.log(`🎯 Found ${allSlots.length} matching slots`);

    if (allSlots.length === 0) {
      return {
        success: 0,
        failed: 0,
        totalTime: this.timeSync.getCurrentTime() - startTime,
        message: 'No matching slots available'
      };
    }

    // PHASE 3: Shuffle to avoid conflicts
    const shuffled = this.shuffleArray(allSlots);

    // PHASE 4: Book slots (with batching)
    const results = await this.bookSlotsInBatches(shuffled, maxClasses);

    const totalTime = this.timeSync.getCurrentTime() - startTime;
    const successCount = results.filter(r => r.success).length;
    const failedCount = results.filter(r => !r.success).length;

    this.status = 'complete';

    return {
      success: successCount,
      failed: failedCount,
      totalTime,
      phase1Time,
      phase2Time,
      results
    };
  }

  async bookSlotsInBatches(slots, maxClasses) {
    const results = [];
    const delay = this.config.get('rushSettings.requestDelay') || 150;

    // Book ONE class at a time (sequential) to avoid cookie conflicts
    // The Chrome Extension does this to prevent server blocking
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      
      console.log(`[${i + 1}/${slots.length}] Booking class ${slot.classroomId}...`);
      
      // Book this class
      const result = await this.bookingEngine.createBooking(slot.classroomId);
      results.push(result);
      
      // Show immediate result
      if (result.success) {
        console.log(`   ✅ Success! Points: ${result.remainingPoints}`);
      } else {
        console.log(`   ❌ Failed: ${result.message || result.reason}`);
      }

      // Check if we've reached max classes
      const successCount = results.filter(r => r.success).length;
      if (successCount >= maxClasses) {
        console.log(`✅ Target reached: ${successCount} classes booked`);
        break;
      }

      // Wait 150ms before next booking (avoid server blocking)
      if (i < slots.length - 1) {
        await new Promise(r => setTimeout(r, delay));
      }
    }

    return results;
  }

  calculateNextWeekTimestamp() {
    // Calculate timestamp based on weekOffset
    // '0' = current week, '+1' = next week, '+2' = week after next
    const now = new Date();
    const weeksToAdd = this.weekOffset === '+1' ? 1 : 
                       this.weekOffset === '+2' ? 2 : 
                       0;
    
    // Get Monday of target week
    const dayOfWeek = now.getDay();
    const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    
    const targetMonday = new Date(now);
    targetMonday.setDate(now.getDate() + daysToMonday + (weeksToAdd * 7));
    targetMonday.setHours(0, 0, 0, 0);
    
    // Return Unix timestamp (in seconds, not milliseconds!)
    return Math.floor(targetMonday.getTime() / 1000);
  }

  getNextMonday12PM() {
    const now = new Date();
    const dayOfWeek = now.getDay();
    
    // Days until next Monday (0=Sun, 1=Mon, etc.)
    const daysUntilMonday = dayOfWeek === 1 ? 7 : ((8 - dayOfWeek) % 7) || 7;
    
    const nextMonday = new Date(now);
    nextMonday.setDate(now.getDate() + daysUntilMonday);
    nextMonday.setHours(12, 0, 0, 0);
    
    return nextMonday.getTime();
  }

  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}

module.exports = BookingRushManager;


