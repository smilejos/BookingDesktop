# Debugging Network Requests Guide

## 🔍 Problem: Can't See Network Requests in Electron DevTools

The booking happens in a **separate Puppeteer browser**, not in the Electron window. So Electron DevTools won't show those network requests.

## 🛠️ Solution: Multiple Debugging Options

### Option 1: Terminal Logging (Easiest)
**Now enabled by default!** Just watch the terminal when you run the app.

```bash
npm start
```

You'll see:
```
→ REQUEST: POST https://www.oikid.com/?a=Student/Booking2&b=TeacherList
← RESPONSE: 200 https://www.oikid.com/?a=Student/Booking2&b=TeacherList
  Body preview: {"Result":true,"TotalCount":31,"Data":[...
```

All API requests/responses are logged to the terminal automatically!

### Option 2: Debug Browser with DevTools
Run the debug script to open a browser with DevTools:

```bash
node debug-network.js
```

This will:
- ✅ Open Chrome with DevTools
- ✅ Show Network tab
- ✅ Log requests to terminal
- ✅ Stay open for manual testing

### Option 3: Non-Headless Mode
Make the browser visible during booking:

**Edit `electron/main.js`:**
```javascript
// Change this line:
await managers.browser.launch({ headless: true });

// To:
await managers.browser.launch({ headless: false });
```

Now you'll see the browser and can open DevTools manually!

### Option 4: Advanced - Chrome Remote Debugging

**Edit `src/core/browser-manager.js`:**
```javascript
args: [
  '--remote-debugging-port=9222',
  // ... other args
]
```

Then open in Chrome: `chrome://inspect`

## 📊 What You'll See

### Successful Request:
```
→ REQUEST: POST https://www.oikid.com/?a=Student/Booking2&b=TeacherList
← RESPONSE: 200 https://www.oikid.com/?a=Student/Booking2&b=TeacherList
  Body preview: {"Result":true,"TotalCount":31,"Data":[{"Count":"37","id":"2500"...
```

### Failed Request (HTML response):
```
→ REQUEST: POST https://www.oikid.com/?a=Student/Booking2&b=TeacherList
← RESPONSE: 200 https://www.oikid.com/?a=Student/Booking2&b=TeacherList
  Body preview: <script>window.location='login.php'</script>
```

### Network Error:
```
→ REQUEST: POST https://www.oikid.com/?a=Student/Booking2&b=TeacherList
ERROR: Request failed - ERR_CONNECTION_REFUSED
```

## 🎯 Key API Endpoints to Watch

### 1. Teacher List
```
POST /?a=Student/Booking2&b=TeacherList
Body: Week=+1&P=1&T=1735364400000
Expected: {"Result":true,"Data":[...]}
```

### 2. Teacher Schedule
```
POST /?a=Student/Booking2&b=Week
Body: id=2500&day=1735621200
Expected: {"Result":true,"Data":{"Week":"<table>...","RemainingPoint":10}}
```

### 3. Create Booking
```
POST /?a=Student/Booking2&b=CreateClassroom
Body: id=87031603
Expected: {"Result":true,"Data":{"NeedPoints":1,"RemainingPoint":9}}
```

## 🔧 Common Issues & Solutions

### Issue: "Response is not JSON"
**Symptom:**
```
Body preview: <script>window.location='login.php'</script>
```

**Solution:** Session expired, need to login again

### Issue: Week parameter wrong
**Symptom:**
```
← RESPONSE: 200 ...
  Body preview: {"Result":false,"Message":"Invalid week"}
```

**Solution:** Check week offset (0, +1, +2)

### Issue: No teachers returned
**Symptom:**
```
Body preview: {"Result":true,"Data":[]}
```

**Solution:** Wrong week or no teachers available that week

### Issue: Booking fails
**Symptom:**
```
Body preview: {"Result":false,"Message":"已被預約"}
```

**Solution:** Slot already taken (expected in competitive rush)

## 📝 Debugging Checklist

When something goes wrong:

1. ✅ Check terminal for request/response logs
2. ✅ Verify response status (200 = OK)
3. ✅ Check if response is JSON or HTML
4. ✅ Look for Result: true/false
5. ✅ Read error Message if Result is false
6. ✅ Verify week offset is correct
7. ✅ Check session is valid (not redirected to login)

## 💡 Tips

1. **Terminal is your friend** - All requests are logged there now
2. **Look for HTML** - If you see `<script>` or `<html>`, session expired
3. **Check timestamps** - Week parameter is Unix timestamp
4. **Result: false** - Read the Message field for details
5. **Empty Data array** - No teachers/slots for that week

## 🚀 Quick Debug Commands

```bash
# Normal run with logging
npm start

# Debug browser with DevTools
node debug-network.js

# Debug login form
node debug-login.js
```

All network activity will be visible in the terminal! 📊

---

**Updated**: December 27, 2025  
**Status**: ✅ Logging Enabled by Default

