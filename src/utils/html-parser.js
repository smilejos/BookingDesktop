const { JSDOM } = require('jsdom');

class HTMLParser {
  static WEEKDAY_MAP = {
    "一": "mon",
    "二": "tue",
    "三": "wed",
    "四": "thu",
    "五": "fri",
    "六": "sat",
    "日": "sun"
  };

  static parseScheduleHTML(html) {
    const dom = new JSDOM(html);
    const document = dom.window.document;
    const table = document.querySelector('#idTableSearch');
    
    if (!table) return [];

    const availableSlots = [];
    const headers = Array.from(table.querySelectorAll('thead th'));
    
    // Parse weekday headers (format: "12-27 (六)")
    const weekdays = headers.slice(1).map(th => {
      const match = th.textContent.match(/\((.)\)/);
      return match ? this.WEEKDAY_MAP[match[1]] : null;
    }).filter(Boolean);

    // Parse table rows
    const rows = table.querySelectorAll('tbody tr');
    rows.forEach(row => {
      const cells = Array.from(row.children);
      const time = cells[0]?.textContent?.trim();
      
      if (!time) return;

      cells.slice(1).forEach((cell, index) => {
        const weekday = weekdays[index];
        if (!weekday) return;

        // Look for bookable slot
        const booked1 = cell.querySelector('.booked1');
        if (!booked1) return;

        const text = this.normalizeText(booked1.textContent);
        
        // Check if available
        if (text === '可訂課' || text === '可預約') {
          const classroomId = this.extractClassroomId(booked1);
          if (classroomId) {
            availableSlots.push({
              classroomId,
              weekday,
              time,
              slot: `${weekday}|${time}`
            });
          }
        }
      });
    });

    return availableSlots;
  }

  static extractClassroomId(element) {
    const onclick = element.getAttribute('onclick');
    if (!onclick) return null;
    
    // Extract from: createClassroom(87031603, ...)
    const match = onclick.match(/createClassroom\((\d+)/);
    return match ? match[1] : null;
  }

  static normalizeText(text) {
    if (!text) return '';
    
    // Decode Unicode escapes like \u53ef\u8a02\u8ab2
    let decoded = text.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => 
      String.fromCharCode(parseInt(hex, 16))
    );
    
    return decoded.trim().split(/\r?\n/)[0].trim();
  }
}

module.exports = HTMLParser;


