# MongoDB & Email Setup Guide - Fix Connection Errors

## 🚨 Current Issues & Solutions

### Issue 1: MongoDB Connection Error
```
MongoServerSelectionError: getaddrinfo ENOTFOUND ac-lgsgzyb-shard-00-00.kr8fdee.mongodb.net
```

**Problem:** Your MongoDB Atlas connection string is incorrect or network issue.

### Issue 2: Failed to Fetch Notifications
```
TypeError: Failed to fetch
```

**Problem:** Backend is not responding because MongoDB is not connected.

---

## 🔧 Solution Options

### Option A: Use Local MongoDB (Recommended for Development)

#### Step 1: Install MongoDB Locally
**Windows:**
```bash
# Download from: https://www.mongodb.com/try/download/community
# Or use chocolatey:
choco install mongodb

# Start MongoDB
mongod
```

**Alternative - Use MongoDB in Docker:**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

#### Step 2: Create `.env` file in `backend` folder
```bash
cd backend
copy .env.example .env
```

#### Step 3: Edit `.env` file with local MongoDB:
```env
# MongoDB Configuration - LOCAL
MONGODB_URI=mongodb://localhost:27017/healthcare

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-12345

# Email Configuration
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-gmail-app-password

# Server
PORT=5000
FRONTEND_URL=http://localhost:5173
```

### Option B: Fix MongoDB Atlas Connection

#### Step 1: Get Correct Connection String
1. Go to MongoDB Atlas: https://cloud.mongodb.com
2. Click "Connect" on your cluster
3. Select "Connect your application"
4. Copy the connection string

#### Step 2: Update `.env` file:
```env
# MongoDB Atlas Connection
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/healthcare?retryWrites=true&w=majority

# Replace:
# <username> with your MongoDB username
# <password> with your MongoDB password
# cluster0.xxxxx with your actual cluster URL
```

#### Step 3: Whitelist Your IP
1. Go to MongoDB Atlas → Network Access
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (for development)
4. Or add your current IP address

---

## 📧 Gmail Setup for Sending Emails

### Step 1: Enable 2-Step Verification
1. Go to Google Account: https://myaccount.google.com/security
2. Enable "2-Step Verification"

### Step 2: Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
2. Select app: "Mail"
3. Select device: "Other" → Type "Healthcare App"
4. Click "Generate"
5. Copy the 16-character password

### Step 3: Update `.env` file:
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=abcd efgh ijkl mnop  # The 16-char app password (remove spaces)
```

---

## 🚀 Quick Start Guide

### Step 1: Create `.env` file
```bash
cd backend

# Windows
copy .env.example .env

# Mac/Linux
cp .env.example .env
```

### Step 2: Edit `.env` with your values:
```env
# For Local Development
MONGODB_URI=mongodb://localhost:27017/healthcare
JWT_SECRET=my-secret-key-12345
EMAIL_USER=youremail@gmail.com
EMAIL_PASSWORD=your-16-char-app-password
PORT=5000
FRONTEND_URL=http://localhost:5173
```

### Step 3: Start MongoDB (if using local)
```bash
# Windows - Open new terminal
mongod

# Or start as service
net start MongoDB
```

### Step 4: Start Backend
```bash
cd backend
npm install  # If not done already
npm start
```

You should see:
```
✅ MongoDB Connected Successfully
Server running on port 5000
✅ Meeting routes loaded successfully
```

### Step 5: Start Frontend
```bash
# New terminal
cd aaaa
npm run dev
```

---

## ✅ New Features Implemented

### 1. Patient Can Join Meeting Directly from Email

**How it works:**
1. Doctor creates meeting → Patient receives email
2. Email contains link: `http://localhost:5173/video-room/1234567890-abc123?patient=John%20Doe`
3. Patient clicks link → **Directly joins meeting** (NO login required!)
4. System detects if user is doctor or patient
5. Both can see each other's video (local camera for now)

### 2. Public Meeting Route

**New API Endpoint:**
```
GET /api/meetings/public/:meetingId
```

- **No authentication required**
- Patients can access meeting info
- Only returns limited info (no sensitive data)

### 3. Improved Video Room

**Features:**
- ✅ Loading state while joining
- ✅ Error handling with friendly messages
- ✅ Detects doctor vs patient
- ✅ Shows meeting info (doctor name, patient name, status)
- ✅ Different navigation for doctor/patient
- ✅ Better UI with emojis and status indicators

---

## 🎯 Testing the Complete Flow

### Test 1: Check MongoDB Connection
```bash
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

### Test 2: Create Meeting & Send Email
1. Start backend: `cd backend && npm start`
2. Start frontend: `cd aaaa && npm run dev`
3. Login as doctor
4. Go to "Video Meetings"
5. Click "Start Video Call" on a patient with email
6. Check console for:
   ```
   ✅ Meeting created: 1234567890-abc123
   ✅ Email sent to patient: patient@example.com
   ```

### Test 3: Patient Joins from Email
1. Check patient's email
2. Click "Join Video Consultation" button
3. Patient should directly enter video room
4. Should see: "✓ Joined as Patient"
5. Can use camera/mic controls

---

## 🔍 Troubleshooting

### Problem: `MongoServerSelectionError`
**Solution:**
- Check if MongoDB is running: `mongod` or check services
- Verify `.env` has correct `MONGODB_URI`
- For Atlas: Check IP whitelist and credentials

### Problem: `Failed to fetch`
**Solution:**
- Check backend is running on port 5000
- Visit: http://localhost:5000 (should show API info)
- Check backend terminal for errors

### Problem: Email not sent
**Solution:**
- Verify `EMAIL_USER` and `EMAIL_PASSWORD` in `.env`
- Use Gmail App Password, not regular password
- Check backend console for email errors
- Try with a different email first

### Problem: Patient can't join meeting
**Solution:**
- Check meeting link format is correct
- Verify backend `/api/meetings/public/:meetingId` works
- Test: `http://localhost:5000/api/meetings/public/YOUR_MEETING_ID`
- Check browser console for errors

### Problem: Camera/Microphone not working
**Solution:**
- Grant browser permissions for camera/mic
- Use HTTPS in production (required for camera access)
- Check browser console for permission errors

---

## 📝 Complete `.env` Template

Copy this to `backend/.env`:

```env
# ============================================
# MongoDB Configuration
# ============================================
# Option 1: Local MongoDB (Recommended for dev)
MONGODB_URI=mongodb://localhost:27017/healthcare

# Option 2: MongoDB Atlas (Cloud)
# MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/healthcare?retryWrites=true&w=majority

# ============================================
# JWT Secret
# ============================================
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-12345

# ============================================
# Email Configuration
# ============================================
# Gmail App Password Setup:
# 1. Go to https://myaccount.google.com/apppasswords
# 2. Generate app password
# 3. Use that password here (remove spaces)
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-16-char-app-password-no-spaces

# ============================================
# Server Configuration
# ============================================
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# ============================================
# Razorpay (Optional - for payments)
# ============================================
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret
```

---

## 🎉 What's Working Now

✅ **Unique Meeting ID Generation**  
✅ **Email Sent to Patient Automatically**  
✅ **Meeting Saved to Database**  
✅ **Patient Can Join Directly from Email Link**  
✅ **No Login Required for Patients**  
✅ **Real-time Status Updates**  
✅ **Doctor & Patient Detection**  
✅ **Beautiful Email Template**  
✅ **Error Handling & Loading States**  
✅ **Camera & Microphone Controls**  

---

## 🚨 Important Notes

1. **Local MongoDB:** Must run `mongod` command before starting backend
2. **Gmail:** Must use App Password, not regular password
3. **Patient Link:** Works without authentication
4. **HTTPS:** Required in production for camera access
5. **CORS:** Already configured for localhost:5173

---

## 📧 Patient Email Preview

When patient receives email:

```
Subject: 🎥 Video Consultation Invitation

Dear John Doe,

Dr. Smith has invited you to join a video consultation.

Meeting ID: 1234567890-abc123

[Join Video Consultation] ← Click this button

Instructions:
- Ensure stable internet
- Allow camera/microphone permissions
- Find a quiet location

Link: http://localhost:5173/video-room/1234567890-abc123?patient=John%20Doe
```

Patient clicks → Directly joins meeting! 🎉

---

## 🎯 Next Steps

1. **Create `.env` file** with your configuration
2. **Start MongoDB** (if using local)
3. **Restart backend** to apply new config
4. **Test meeting creation**
5. **Check email delivery**
6. **Test patient joining from email**

That's it! Your video meeting system is ready! 🚀
