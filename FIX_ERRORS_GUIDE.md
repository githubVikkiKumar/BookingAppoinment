# 🔧 Fix All Errors - Step by Step Guide

## Current Errors & Solutions

### ❌ Error 1: MongoDB Connection Failed
```
MongoServerSelectionError: getaddrinfo ENOTFOUND ac-lgsgzyb-shard-00-00.kr8fdee.mongodb.net
```

### ❌ Error 2: Failed to Fetch Notifications
```
TypeError: Failed to fetch
```

---

## ✅ SOLUTION - Follow These Steps

### Step 1: Setup Environment File (2 minutes)

Open PowerShell in backend folder and run:
```powershell
cd backend
.\setup-local-env.bat
```

This will:
- Create `.env` file with default values
- Open it in Notepad for editing

**Edit these values in Notepad:**
```env
EMAIL_USER=your-actual-email@gmail.com
EMAIL_PASSWORD=your-gmail-app-password
```

Save and close Notepad.

---

### Step 2: Setup Gmail App Password (3 minutes)

1. **Go to:** https://myaccount.google.com/apppasswords
2. **If asked:** Enable 2-Step Verification first
3. **Select app:** Mail
4. **Select device:** Other → Type "Healthcare"
5. **Click:** Generate
6. **Copy** the 16-character password (example: `abcd efgh ijkl mnop`)
7. **Paste** into `.env` file (remove spaces): `abcdefghijklmnop`

---

### Step 3: Install & Start MongoDB (5 minutes)

**Option A - Quick: MongoDB in Docker (Recommended)**
```powershell
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

**Option B - Install MongoDB**
```powershell
# Download and install from:
https://www.mongodb.com/try/download/community

# After install, start MongoDB:
net start MongoDB
```

**Option C - Use MongoDB Compass (Visual)**
1. Download: https://www.mongodb.com/try/download/compass
2. Install and open
3. Connect to: `mongodb://localhost:27017`
4. Create database: `healthcare`

---

### Step 4: Verify Setup

```powershell
cd backend
node check-setup.js
```

You should see:
```
✅ .env file found
✅ MONGODB_URI: mongodb://localhost:27017...
✅ JWT_SECRET configured
✅ EMAIL_USER: your-email@gmail.com
✅ EMAIL_PASSWORD: ****************
✅ All required configurations are set!
```

---

### Step 5: Test Database Connection

```powershell
cd backend
node test-meeting-creation.js
```

Expected output:
```
✅ Connected to MongoDB
✅ Found doctor: Dr. Smith
✅ Test meeting created successfully!
✅ All tests passed successfully!
```

---

### Step 6: Start Backend Server

```powershell
cd backend
npm start
```

You should see:
```
✅ MongoDB Connected Successfully
Server running on port 5000
✅ Meeting routes loaded successfully
```

**NO MORE ERRORS!** ✅

---

### Step 7: Start Frontend

Open NEW PowerShell window:
```powershell
cd aaaa
npm run dev
```

---

## 🎉 Test the Complete Feature

### Test 1: Create Meeting
1. Open browser: http://localhost:5173
2. Login as doctor
3. Go to "Video Meetings" tab
4. Click "Start Video Call" on a patient

**Expected:**
- ✅ Loading spinner appears
- ✅ Meeting created
- ✅ Email sent to patient
- ✅ Navigates to video room
- ✅ Console shows: "Meeting created: 1234567890-abc123"

### Test 2: Patient Joins from Email
1. Check patient's email inbox
2. Open email: "🎥 Video Consultation Invitation"
3. Click "Join Video Consultation" button
4. **Direct join** - No login required!

**Expected:**
- ✅ Video room opens
- ✅ Shows "✓ Joined as Patient"
- ✅ Can see camera feed
- ✅ Can use mute/camera controls

---

## 🔍 Troubleshooting

### Still Getting MongoDB Error?

**Check if MongoDB is running:**
```powershell
# For Docker
docker ps | findstr mongodb

# For local install
tasklist | findstr mongod
```

**Restart MongoDB:**
```powershell
# Docker
docker restart mongodb

# Local
net stop MongoDB
net start MongoDB
```

### Email Not Sending?

1. **Verify App Password** is correct (16 characters, no spaces)
2. **Check backend console** for email errors
3. **Try different email** to test
4. **Check spam folder**

### Frontend Still Showing Errors?

1. **Clear browser cache:** Ctrl+Shift+Delete
2. **Restart frontend:**
   ```powershell
   # Stop with Ctrl+C
   npm run dev
   ```
3. **Check backend is running:** Visit http://localhost:5000

---

## 📋 Quick Checklist

Before saying "it doesn't work":

- [ ] Created `.env` file in backend folder
- [ ] Updated EMAIL_USER with real email
- [ ] Updated EMAIL_PASSWORD with Gmail App Password
- [ ] MongoDB is running (check with `docker ps` or `tasklist`)
- [ ] Backend started without errors
- [ ] Can access http://localhost:5000
- [ ] Frontend started successfully
- [ ] Can access http://localhost:5173
- [ ] Patient has email in database

---

## 🎯 What Should Work Now

✅ **Doctor creates meeting**  
✅ **Meeting ID auto-generated**  
✅ **Email sent to patient**  
✅ **Meeting saved in MongoDB**  
✅ **Patient clicks email link**  
✅ **Patient joins DIRECTLY (no login)**  
✅ **Both see video room**  
✅ **Can use camera/mic controls**  
✅ **Meeting status tracked**  

---

## 🆘 Still Having Issues?

### Check Backend Console

Look for these messages:
```
✅ MongoDB Connected Successfully     ← Must see this!
✅ Meeting routes loaded successfully ← Must see this!
Server running on port 5000          ← Must see this!
```

If you see errors, read them carefully and:
1. MongoDB errors → Check MongoDB is running
2. Email errors → Check EMAIL_USER and EMAIL_PASSWORD
3. JWT errors → Check JWT_SECRET is set

### Check Frontend Console (Browser F12)

Should NOT see:
- ❌ Failed to fetch
- ❌ Network errors
- ❌ 401/403 errors when creating meeting

---

## 📞 Complete Working Flow

```
Doctor Dashboard
    ↓
Video Meetings Tab
    ↓
Click "Start Video Call" on patient
    ↓
[System creates meeting ID: 1234567890-abc123]
    ↓
[Saves to MongoDB]
    ↓
[Sends email to patient@example.com]
    ↓
Doctor → Video Room (with meeting ID)
    ↓
Patient receives email
    ↓
Patient clicks link in email
    ↓
Patient → Video Room (NO LOGIN!)
    ↓
Both in same room
    ↓
Video consultation happens
    ↓
Doctor clicks "End Call"
    ↓
Meeting status → "ended"
```

---

## 🎊 Success Indicators

You'll know everything is working when:

1. **Backend starts with:**
   ```
   ✅ MongoDB Connected Successfully
   ✅ Meeting routes loaded successfully
   ```

2. **Creating meeting shows:**
   ```
   ✅ Meeting created: 1234567890-abc123
   ✅ Email sent to patient: patient@example.com
   ```

3. **Patient can:**
   - Click email link
   - Join directly without login
   - See video room

4. **No errors in:**
   - Backend console
   - Frontend console (browser F12)
   - Browser network tab

---

## 🚀 Ready to Go!

Follow steps 1-7 above and you'll have a working system!

If you're still stuck, check:
1. `.env` file has correct values
2. MongoDB is actually running
3. Backend terminal shows no errors
4. Frontend can connect to backend

Good luck! 🎉
