const HTMLParser = require('../utils/html-parser');

class BookingEngine {
  constructor(browserManager, configManager) {
    this.browser = browserManager;
    this.config = configManager;
  }

  async fetchTeacherSchedule(teacherId, weekTimestamp) {
    const page = await this.browser.getPage();
    
    // Ensure we're on the booking page first
    try {
      const currentUrl = page.url();
      if (!currentUrl.includes('Student/Booking2')) {
        await page.goto('https://www.oikid.com/?a=Student/Booking2', {
          waitUntil: 'domcontentloaded',
          timeout: 15000
        });
        await page.waitForTimeout(1000);
      }
    } catch (e) {
      console.log('Navigation issue:', e.message);
    }
    
    // Based on actual API from reconnaissance
    const response = await page.evaluate(async (tid, timestamp) => {
      const formData = new FormData();
      formData.append('id', tid);
      formData.append('day', timestamp);
      
      const res = await fetch('https://www.oikid.com/?a=Student/Booking2&b=Week', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });
      
      const text = await res.text();
      
      // Try to parse as JSON
      try {
        return JSON.parse(text);
      } catch (e) {
        console.error('Schedule response is not JSON:', text.substring(0, 200));
        return { Result: false, error: 'Invalid JSON response' };
      }
    }, teacherId, weekTimestamp);

    if (!response.Result) {
      throw new Error('Failed to fetch schedule for teacher ' + teacherId);
    }

    // Parse HTML to find available slots
    const availableSlots = HTMLParser.parseScheduleHTML(response.Data.Week);
    
    return {
      teacherId,
      availableSlots,
      remainingPoints: response.Data.RemainingPoint
    };
  }

  async createBooking(classroomId, retries = 0, maxRetries = 3) {
    const page = await this.browser.getPage();
    
    try {
      // Based on actual API from reconnaissance
      const response = await page.evaluate(async (id) => {
        const formData = new FormData();
        formData.append('id', id);
        
        const res = await fetch('https://www.oikid.com/?a=Student/Booking2&b=CreateClassroom', {
          method: 'POST',
          body: formData,
          credentials: 'include'
        });
        
        const text = await res.text();
        
        // Try to parse as JSON
        try {
          return JSON.parse(text);
        } catch (e) {
          console.error('Booking response is not JSON:', text.substring(0, 200));
          return { Result: false, Message: 'Invalid JSON response' };
        }
      }, classroomId);

      if (response.Result) {
        return {
          success: true,
          classroomId,
          needPoints: response.Data?.NeedPoints,
          remainingPoints: response.Data?.RemainingPoint,
          retries
        };
      } else {
        // Failed - check if it's worth retrying
        if (response.Message?.includes('已被預約') || response.Message?.includes('約滿')) {
          // Slot taken - no point retrying
          return {
            success: false,
            classroomId,
            reason: 'slot_taken',
            message: response.Message,
            retries
          };
        }
        
        // Other error - retry if possible
        if (retries < maxRetries) {
          await new Promise(r => setTimeout(r, 100));
          return this.createBooking(classroomId, retries + 1, maxRetries);
        }
        
        return {
          success: false,
          classroomId,
          reason: 'failed',
          message: response.Message,
          retries
        };
      }
    } catch (error) {
      if (retries < maxRetries) {
        await new Promise(r => setTimeout(r, 100));
        return this.createBooking(classroomId, retries + 1, maxRetries);
      }
      
      return {
        success: false,
        classroomId,
        reason: 'error',
        error: error.message,
        retries
      };
    }
  }

  async fetchTeacherList(weekOffset = '0') {
    const page = await this.browser.getPage();
    
    // First, navigate to the booking page to ensure proper context
    try {
      await page.goto('https://www.oikid.com/?a=Student/Booking2', {
        waitUntil: 'domcontentloaded',
        timeout: 15000
      });
      await page.waitForTimeout(2000); // Wait for page to settle
    } catch (e) {
      console.log('Failed to navigate to booking page:', e.message);
    }
    
    const response = await page.evaluate(async (offset) => {
      const formData = new FormData();
      formData.append('Week', offset);
      formData.append('P', '1');
      formData.append('T', Date.now().toString());
      
      const res = await fetch('https://www.oikid.com/?a=Student/Booking2&b=TeacherList', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });
      
      const text = await res.text();
      
      // Try to parse as JSON
      try {
        return JSON.parse(text);
      } catch (e) {
        // If not JSON, return error with response text
        console.error('Response is not JSON:', text.substring(0, 200));
        return { Result: false, error: 'Invalid JSON response', response: text.substring(0, 500) };
      }
    }, weekOffset);

    if (!response.Result) {
      console.error('Teacher list API failed:', response);
      throw new Error('Failed to fetch teacher list: ' + (response.error || 'Unknown error'));
    }

    return response.Data || [];
  }
}

module.exports = BookingEngine;


