# Video Meeting Implementation Guide

## Overview
This document explains the complete implementation of the video meeting feature with automatic meeting ID creation, email sending to patients, and database storage.

## Features Implemented

### 1. **Meeting ID Generation**
- Unique meeting IDs are generated using timestamp and random string
- Format: `{timestamp}-{random6chars}` (e.g., `1738425678901-abc123`)

### 2. **Email Notification**
- Automatic email sent to patient when doctor starts a video call
- Email includes:
  - Meeting ID
  - Doctor name
  - Direct link to join the video room
  - Instructions for joining the call
  - Technical requirements

### 3. **Database Storage**
- All meetings are stored in MongoDB with the following information:
  - Meeting ID
  - Doctor details (ID, name)
  - Patient details (ID, name, email)
  - Room URL
  - Status (scheduled, started, ended, cancelled)
  - Timestamps (creation, start, end)
  - Email status

## Backend Implementation

### 1. Meeting Model (`backend/models/Meeting.js`)
```javascript
{
  meetingId: String (unique),
  doctorId: ObjectId,
  doctorName: String,
  patientId: ObjectId,
  patientName: String,
  patientEmail: String,
  roomUrl: String,
  status: String (scheduled/started/ended/cancelled),
  scheduledTime: Date,
  startTime: Date,
  endTime: Date,
  emailSent: Boolean,
  emailSentAt: Date
}
```

### 2. Meeting Controller (`backend/controllers/meetingController.js`)
**Endpoints:**
- `POST /api/meetings/create` - Create new meeting and send email
- `GET /api/meetings/my-meetings` - Get all meetings for a doctor
- `GET /api/meetings/:meetingId` - Get specific meeting details
- `PUT /api/meetings/:meetingId/status` - Update meeting status
- `DELETE /api/meetings/:meetingId` - Delete a meeting

### 3. Email Service (`backend/utils/emailService.js`)
**Function:** `sendVideoMeetingInvitation(data)`
- Sends professional HTML email to patient
- Includes meeting details and join button
- High priority email delivery

### 4. Meeting Routes (`backend/routes/meetingRoutes.js`)
- All routes protected with JWT authentication
- Requires doctor role verification

### 5. Auth Middleware (`backend/middleware/auth.js`)
**Added functions:**
- `verifyToken` - Validates JWT token
- `verifyDoctor` - Ensures user is a doctor

## Frontend Implementation

### 1. VideoMeetings Component (`aaaa/src/components/VideoMeetings.tsx`)
**Flow:**
1. User clicks "Start Video Call" button
2. Validates patient has email address
3. Shows loading spinner
4. Creates meeting via API call
5. Sends email to patient automatically
6. Saves meeting to database
7. Navigates to video room with meeting ID

**Features:**
- Loading state for each patient button
- Email validation before starting call
- Error handling with user feedback
- Disabled state for patients without email

### 2. VideoRoom Component (`aaaa/src/components/VideoRoom.tsx`)
**Enhancements:**
1. Updates meeting status to "started" on join
2. Updates meeting status to "ended" on exit
3. Shows meeting ID in header
4. Proper cleanup of media streams

## API Flow

### Creating a Meeting
```
1. Doctor clicks "Start Video Call"
2. Frontend → POST /api/meetings/create
   {
     patientName: "John Doe",
     patientEmail: "john@example.com",
     patientId: "user123"
   }
3. Backend:
   - Generates unique meeting ID
   - Creates meeting record in database
   - Sends email to patient
   - Returns meeting details
4. Frontend:
   - Logs video event
   - Navigates to video room
```

### Email Content
The patient receives an email with:
- **Subject:** 🎥 Video Consultation Invitation
- **Content:**
  - Doctor name
  - Meeting ID
  - Direct join link
  - Scheduled time
  - Instructions and requirements
  - Support contact information

## Database Schema

### Meeting Collection
```javascript
{
  _id: ObjectId,
  meetingId: "1738425678901-abc123",
  doctorId: ObjectId("..."),
  doctorName: "Dr. Smith",
  patientId: ObjectId("..."),
  patientName: "John Doe",
  patientEmail: "john@example.com",
  roomUrl: "http://localhost:5173/video-room/1738425678901-abc123?patient=John%20Doe",
  status: "started",
  scheduledTime: ISODate("2025-02-01T10:00:00Z"),
  startTime: ISODate("2025-02-01T10:02:00Z"),
  endTime: null,
  emailSent: true,
  emailSentAt: ISODate("2025-02-01T10:00:01Z"),
  createdAt: ISODate("2025-02-01T10:00:00Z"),
  updatedAt: ISODate("2025-02-01T10:02:00Z")
}
```

## Environment Variables Required

Make sure your `.env` file has:
```env
# Email Configuration (for sending invitations)
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# JWT Secret
JWT_SECRET=your-secret-key

# MongoDB
MONGODB_URI=mongodb://localhost:27017/healthcare

# Frontend URL
FRONTEND_URL=http://localhost:5173
```

## Usage Instructions

### For Doctors:
1. Navigate to "Video Meetings" tab in dashboard
2. See list of patients with appointments
3. Click "Start Video Call" on desired patient
4. System will:
   - Create unique meeting ID
   - Send email to patient
   - Save to database
   - Open video room
5. During call: Use mute/camera controls
6. Click "End Call" to finish

### For Patients:
1. Receive email with meeting invitation
2. Click "Join Video Consultation" button in email
3. Browser opens video room
4. Grant camera/microphone permissions
5. Join the consultation

## API Endpoints Summary

### Create Meeting
```http
POST /api/meetings/create
Authorization: Bearer {token}
Content-Type: application/json

{
  "patientName": "John Doe",
  "patientEmail": "john@example.com",
  "patientId": "user123"
}

Response:
{
  "success": true,
  "message": "Meeting created successfully",
  "data": {
    "meetingId": "1738425678901-abc123",
    "roomUrl": "http://localhost:5173/video-room/...",
    "patientName": "John Doe",
    "patientEmail": "john@example.com",
    "emailSent": true
  }
}
```

### Get Doctor's Meetings
```http
GET /api/meetings/my-meetings?status=started&limit=50&page=1
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {
    "meetings": [...],
    "pagination": {
      "total": 100,
      "page": 1,
      "limit": 50,
      "pages": 2
    }
  }
}
```

### Update Meeting Status
```http
PUT /api/meetings/{meetingId}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "ended"
}

Response:
{
  "success": true,
  "message": "Meeting status updated successfully",
  "data": { ... }
}
```

## Error Handling

### Frontend
- Validates patient email before creating meeting
- Shows loading states during API calls
- Displays error alerts for failed operations
- Disables buttons for invalid states

### Backend
- Email format validation
- Authentication checks
- Authorization verification (doctor-only routes)
- Database error handling
- Detailed error logging

## Testing

### Test Meeting Creation:
1. Ensure backend server is running
2. Login as a doctor
3. Navigate to Video Meetings
4. Click "Start Video Call" on a patient with email
5. Check console for success messages
6. Verify email received by patient
7. Check MongoDB for meeting record

### Test Email:
Make sure you have configured Gmail App Password:
1. Go to Google Account Settings
2. Security → 2-Step Verification
3. App Passwords → Generate new password
4. Use in EMAIL_PASSWORD environment variable

## Future Enhancements

Possible improvements:
- Real-time WebRTC peer-to-peer connection
- Screen sharing capability
- Chat during video call
- Recording functionality
- Meeting scheduling in advance
- SMS notifications alongside email
- Patient-side meeting history
- Meeting analytics and duration tracking

## Troubleshooting

### Email Not Sending
1. Check EMAIL_USER and EMAIL_PASSWORD in .env
2. Verify Gmail App Password is correct
3. Check backend console for email errors
4. Ensure SMTP is not blocked by firewall

### Meeting Not Created
1. Verify JWT token is valid
2. Check if user has doctor role
3. Verify patient email is provided
4. Check backend console for errors

### Status Not Updating
1. Ensure meeting ID exists in database
2. Verify doctor owns the meeting
3. Check valid status values
4. Review backend logs

## Security Considerations

- All routes protected with JWT authentication
- Doctor role verification on all meeting endpoints
- Email validation before sending
- Meeting access control (doctors can only access their own meetings)
- Secure token handling in frontend

## Conclusion

This implementation provides a complete video meeting solution with:
✅ Automatic meeting ID generation
✅ Email notifications to patients
✅ Database persistence
✅ Status tracking
✅ Proper error handling
✅ Security and authentication

The system is ready for production use with proper environment configuration.
