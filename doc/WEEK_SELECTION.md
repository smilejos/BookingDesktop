# Week Selection Feature

## 📅 Understanding Oikid's Schedule Release

### System Behavior:
- **Every Monday at 12:00 PM**, Oikid releases **NEXT week's** schedule
- Before 12:00 PM Monday: Only **current week** is available
- After 12:00 PM Monday: Both **current week** and **next week** are available

## 🎯 Week Selection Logic

### Current Week
- **Always available** for booking
- Starts from Monday of current calendar week
- Ends on Sunday of current calendar week

### Next Week
- **Only available after Monday 12:00 PM**
- Starts from Monday of next calendar week  
- Ends on Sunday of next calendar week
- Option is disabled if accessed before Monday 12:00 PM

## 📋 Example Scenarios

### Scenario 1: Sunday, Dec 15, 2024 at 2:00 PM
```
Current Week: Dec 9-15 (Available ✅)
Next Week: Dec 16-22 (Not Available ❌)
→ Can only book current week
```

### Scenario 2: Monday, Dec 16, 2024 at 11:00 AM
```
Current Week: Dec 16-22 (Available ✅)
Next Week: Dec 23-29 (Not Available ❌)
→ Can only book current week
→ Next week becomes available at 12:00 PM
```

### Scenario 3: Monday, Dec 16, 2024 at 12:05 PM
```
Current Week: Dec 16-22 (Available ✅)
Next Week: Dec 23-29 (Available ✅)
→ Can book BOTH weeks!
→ Perfect timing for rush booking
```

### Scenario 4: Wednesday, Dec 18, 2024 at 3:00 PM
```
Current Week: Dec 16-22 (Available ✅)
Next Week: Dec 23-29 (Available ✅)
→ Can still book both weeks
→ Next week was unlocked on Monday 12:00 PM
```

## 🎨 UI Features

### Week Selector Display:
```
📅 Select Target Week

○ Current Week
  12/16 - 12/22

○ Next Week
  12/23 - 12/29
  [Available after Monday 12:00 PM] (if not available)
```

### Visual Indicators:
- **Green checkmark** ✅ when both weeks available
- **Orange clock** ⏰ on Monday before noon
- **Disabled state** for unavailable next week
- **Selected state** with purple background

## 🚀 Usage

### Manual Rush:
1. Select your target week (current or next)
2. Click "Start Rush Now"
3. Confirmation shows selected week range
4. Rush executes for that specific week

### Auto-Schedule:
- **Always books NEXT week** automatically
- Runs every Monday at 12:00 PM
- Perfect for competitive booking when schedule releases

## 💡 Best Practices

### For Current Week:
- Use when you need immediate classes
- Good for last-minute booking
- Less competition

### For Next Week (Recommended):
- **Monday 12:00 PM** is the rush time
- Highest competition
- Use auto-schedule feature
- Best availability of popular slots

### Strategy:
1. **Set up auto-schedule** for next week (Monday 12:00 PM)
2. **Manually book current week** if needed
3. **Enable both** for maximum class bookings

## 🔧 Technical Details

### Week Offset Values:
- `'0'` = Current week
- `'+1'` = Next week

### API Parameters:
```javascript
formData.append('Week', '0');    // Current week
formData.append('Week', '+1');   // Next week
```

### Timestamp Calculation:
- Finds Monday of target week
- Converts to Unix timestamp (seconds)
- Passed to booking API

### Auto-Schedule Note:
Auto-schedule is hardcoded to use **next week** (`'+1'`) because:
- It runs Monday 12:00 PM
- That's when next week becomes available
- Perfect for competitive rush booking

---

**Status**: ✅ IMPLEMENTED
**Date**: December 27, 2025

