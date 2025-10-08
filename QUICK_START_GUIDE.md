# 🚀 Quick Start Guide - Video Meeting Feature

## ⚡ 5-Minute Setup

### Step 1: Configure Environment Variables
Create/update `.env` in `backend` folder:
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-gmail-app-password
MONGODB_URI=mongodb://localhost:27017/healthcare
JWT_SECRET=your-secret-key
FRONTEND_URL=http://localhost:5173
```

### Step 2: Test the Implementation
```bash
cd backend
node test-meeting-creation.js
```

### Step 3: Start the Application
```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd aaaa
npm run dev
```

### Step 4: Use the Feature
1. Login as doctor
2. Go to "Video Meetings" tab
3. Click "Start Video Call" on any patient
4. Done! ✨

---

## 📧 Email Preview

When doctor starts a video call, patient receives:

```
Subject: 🎥 Video Consultation Invitation - Healthcare Platform

Dear [Patient Name],

Dr. [Doctor Name] has invited you to join a video consultation session.

📅 Meeting Details
- Doctor: Dr. [Doctor Name]
- Scheduled Time: [Date & Time]
- Meeting ID: [Unique ID]

[Join Video Consultation Button]

📝 Before Joining:
- Ensure stable internet connection
- Allow camera and microphone permissions
- Test your audio and video
- Find a quiet, well-lit location

Meeting Link ID: [Unique Meeting ID]
```

---

## 🔄 Complete User Flow

### Doctor's Perspective:
```
1. Doctor Dashboard
   ↓
2. Click "Video Meetings" tab
   ↓
3. See list of patients with appointments
   ↓
4. Click "Start Video Call" on patient
   ↓
5. [System creates meeting + sends email + saves to DB]
   ↓
6. Video room opens automatically
   ↓
7. Conduct consultation
   ↓
8. Click "End Call"
   ↓
9. Meeting marked as "ended" in DB
```

### Patient's Perspective:
```
1. Receive email notification
   ↓
2. Click "Join Video Consultation" button
   ↓
3. Browser opens video room
   ↓
4. Allow camera/mic permissions
   ↓
5. Join consultation
   ↓
6. Consultation with doctor
```

---

## 🗂️ File Structure

```
backend/
├── models/
│   └── Meeting.js                    ✅ NEW
├── controllers/
│   └── meetingController.js          ✅ NEW
├── routes/
│   └── meetingRoutes.js              ✅ NEW
├── middleware/
│   └── auth.js                       ✏️ UPDATED
├── utils/
│   └── emailService.js               ✏️ UPDATED
├── server.js                         ✏️ UPDATED
└── test-meeting-creation.js          ✅ NEW

aaaa/src/components/
├── VideoMeetings.tsx                 ✏️ UPDATED
└── VideoRoom.tsx                     ✏️ UPDATED
```

---

## 🎯 API Quick Reference

### Create Meeting
```bash
curl -X POST http://localhost:5000/api/meetings/create \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patientName": "John Doe",
    "patientEmail": "john@example.com"
  }'
```

### Get Meetings
```bash
curl http://localhost:5000/api/meetings/my-meetings \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Update Status
```bash
curl -X PUT http://localhost:5000/api/meetings/MEETING_ID/status \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "ended"}'
```

---

## ✅ Verification Checklist

Before going live, verify:

- [ ] `.env` file configured with valid credentials
- [ ] MongoDB running and accessible
- [ ] Test script runs successfully
- [ ] Backend server starts without errors
- [ ] Frontend builds without errors
- [ ] Can login as doctor
- [ ] Can see Video Meetings tab
- [ ] Patient has email in their profile
- [ ] Can create a meeting
- [ ] Email received by patient (check spam folder)
- [ ] Meeting saved in MongoDB
- [ ] Can join video room
- [ ] Can end video call
- [ ] Meeting status updates correctly

---

## 🐛 Common Issues & Solutions

### 1. Email not sending
**Problem:** Email not reaching patient  
**Solution:** 
- Check `EMAIL_USER` and `EMAIL_PASSWORD` in `.env`
- Use Gmail App Password, not regular password
- Check backend console for errors
- Look in spam/junk folder

### 2. "Patient email required" error
**Problem:** Button disabled for patient  
**Solution:**
- Ensure patient has email in their profile
- Check appointment has patient email
- Verify patient data in MongoDB

### 3. Meeting not created
**Problem:** API returns error  
**Solution:**
- Check JWT token is valid
- Verify user is logged in as doctor
- Check backend console logs
- Run test script to verify setup

### 4. Database connection error
**Problem:** Cannot connect to MongoDB  
**Solution:**
- Verify MongoDB is running
- Check `MONGODB_URI` in `.env`
- Try: `mongod` to start MongoDB

---

## 📊 Database Example

After creating a meeting, check MongoDB:
```javascript
db.meetings.findOne()

// Result:
{
  "_id": ObjectId("..."),
  "meetingId": "1738425678901-abc123",
  "doctorId": ObjectId("..."),
  "doctorName": "Dr. Smith",
  "patientId": ObjectId("..."),
  "patientName": "John Doe",
  "patientEmail": "john@example.com",
  "roomUrl": "http://localhost:5173/video-room/1738425678901-abc123?patient=John%20Doe",
  "status": "started",
  "scheduledTime": ISODate("2025-02-01T10:00:00Z"),
  "startTime": ISODate("2025-02-01T10:02:00Z"),
  "emailSent": true,
  "emailSentAt": ISODate("2025-02-01T10:00:01Z"),
  "createdAt": ISODate("2025-02-01T10:00:00Z"),
  "updatedAt": ISODate("2025-02-01T10:02:00Z")
}
```

---

## 🎨 UI Changes

### Before:
```
[Patient Name]
Age: 25
[Start Video Cal]  ← Simple button
```

### After:
```
[Patient Name]
Age: 25
Email: patient@example.com
Phone: 1234567890
[Start Video Call] ← Better UI with loading state
or
[Creating...] ← Shows loading spinner
or
⚠️ Email required for video calls ← Error state
```

---

## 📈 Status Flow

```
Meeting Created
    ↓
[scheduled]
    ↓
Doctor Joins Room
    ↓
[started] ← startTime recorded
    ↓
Consultation Happens
    ↓
Doctor Clicks "End Call"
    ↓
[ended] ← endTime recorded
```

---

## 🔐 Security Features

✅ JWT Token Required  
✅ Doctor Role Verification  
✅ Email Format Validation  
✅ Meeting Ownership Check  
✅ Secure Password Handling  
✅ Input Sanitization  

---

## 📱 Responsive Design

The video meeting UI works on:
- ✅ Desktop (Chrome, Firefox, Safari, Edge)
- ✅ Tablet (iPad, Android tablets)
- ✅ Mobile (iPhone, Android phones)

---

## 🚀 Performance

- Email sent asynchronously (doesn't block response)
- Database queries optimized with indexes
- JWT verification cached
- Frontend loading states for better UX

---

## 📚 Additional Resources

For detailed information, see:
- `VIDEO_MEETING_SETUP.md` - Complete English guide
- `VIDEO_MEETING_HINDI_GUIDE.md` - Complete Hindi guide
- `IMPLEMENTATION_SUMMARY.md` - Technical summary

---

## 🎉 You're All Set!

Your video meeting feature is ready! Just:
1. Configure `.env`
2. Run test script
3. Start servers
4. Start using!

Happy coding! 🚀
