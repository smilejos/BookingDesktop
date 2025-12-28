# Three Week Selection Feature

## 📅 Available Booking Weeks

### 1. Current Week
- **Always Available** ✅
- Monday to Sunday of the current calendar week
- Good for immediate booking needs
- Lower competition

### 2. Next Week  
- **Available after Monday 12:00 PM** ⏰
- Monday to Sunday of next week
- Released every Monday at noon
- High competition - rush booking time!

### 3. Week After Next
- **Available after Monday 12:00 PM** ⏰
- Monday to Sunday two weeks from now
- Also released every Monday at noon
- Plan ahead for popular teachers

## 🎯 When Are Weeks Available?

### Before Monday 12:00 PM:
```
✅ Current Week (12/23 - 12/29)
❌ Next Week (12/30 - 01/05) - Locked
❌ Week After Next (01/06 - 01/12) - Locked

⏰ Future weeks unlock at 12:00 PM today!
```

### After Monday 12:00 PM:
```
✅ Current Week (12/23 - 12/29)
✅ Next Week (12/30 - 01/05)
✅ Week After Next (01/06 - 01/12)

✅ All three weeks are available for booking!
```

### Tuesday - Sunday:
```
✅ Current Week (12/23 - 12/29)
✅ Next Week (12/30 - 01/05)
✅ Week After Next (01/06 - 01/12)

✅ All three weeks remain available until next Monday!
```

## 💡 Booking Strategy

### Current Week
**When to use:**
- Last-minute class needs
- Makeup classes
- Extra practice sessions
- Less competitive

**Pros:**
- Always available
- No rush needed
- More flexible

**Cons:**
- Limited availability
- Popular slots may be taken

### Next Week
**When to use:**
- Regular weekly bookings
- Competitive rush at Monday 12:00 PM
- Popular teachers and times

**Pros:**
- Fresh availability
- All slots open at once
- Best for auto-schedule

**Cons:**
- High competition
- Need precise timing

### Week After Next
**When to use:**
- Long-term planning
- Guaranteed future slots
- Popular teacher reservation

**Pros:**
- Plan ahead
- Lower competition than next week
- Secure favorite times

**Cons:**
- Far in advance
- Plans might change

## 🚀 Usage Examples

### Example 1: Immediate Need (Wednesday)
```
Select: Current Week (12/23 - 12/29)
Reason: Need a class this week
Competition: Low
```

### Example 2: Regular Rush (Monday 12:00 PM)
```
Select: Next Week (12/30 - 01/05)
Reason: Weekly competitive booking
Competition: HIGH - Use auto-schedule!
```

### Example 3: Plan Ahead (Monday 12:01 PM)
```
Select: Week After Next (01/06 - 01/12)
Reason: Secure holiday week slots
Competition: Medium
```

### Example 4: Book Multiple Weeks
```
1. Select Current Week → Start Rush → Book
2. Select Next Week → Start Rush → Book  
3. Select Week After Next → Start Rush → Book

Result: 3 weeks of classes secured! 🎉
```

## 🎨 UI Display

### Week Selector:
```
📅 Select Target Week

○ Current Week
  12/23 - 12/29

○ Next Week
  12/30 - 01/05

○ Week After Next
  01/06 - 01/12
```

### Responsive Grid:
- **Desktop**: 3 cards side by side
- **Tablet**: 2 cards per row
- **Mobile**: 1 card per row (stacked)

## 🔧 Technical Details

### Week Offset Values:
- `'0'` = Current week
- `'+1'` = Next week  
- `'+2'` = Week after next

### API Parameters:
```javascript
formData.append('Week', '0');    // Current week
formData.append('Week', '+1');   // Next week
formData.append('Week', '+2');   // Week after next
```

### Calculation:
```javascript
Current week: today + 0 days to Monday
Next week: today + 7 days to Monday
Week after next: today + 14 days to Monday
```

## ⚡ Pro Tips

1. **Monday 12:00 PM Strategy**:
   - Use auto-schedule for next week
   - Manually book week after next immediately
   - Secure 2 weeks at once!

2. **Mid-Week Strategy**:
   - Book current week casually
   - Review next 2 weeks availability
   - Plan which week to target on Monday

3. **Maximize Bookings**:
   - Set up 3 different timeslot sets
   - Run rush for all 3 weeks separately
   - Get maximum class coverage

4. **Teacher Availability**:
   - Check all 3 weeks for favorite teachers
   - They might have different availability
   - Book the best match

## 📊 Availability Rules

| Day | Current Week | Next Week | Week After Next |
|-----|--------------|-----------|-----------------|
| Sunday | ✅ | ❌ | ❌ |
| Monday (AM) | ✅ | ❌ | ❌ |
| Monday (12:00 PM) | ✅ | ✅ | ✅ |
| Tuesday-Saturday | ✅ | ✅ | ✅ |

---

**Status**: ✅ IMPLEMENTED  
**Date**: December 27, 2025  
**Weeks**: 3 (Current, Next, Next-Next)

