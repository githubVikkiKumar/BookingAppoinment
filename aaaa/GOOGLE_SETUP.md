# Google OAuth Setup Instructions

## To enable real Google Sign-Up:

### 1. Get Google Client ID
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing project
3. Enable Google+ API
4. Go to **Credentials** > **Create Credentials** > **OAuth 2.0 Client IDs**
5. Set **Authorized redirect URI** to: `http://localhost:5173/auth/google/callback`
6. Copy the **Client ID**

### 2. Add to Environment Variables
Create a `.env` file in the frontend directory with:
```
REACT_APP_GOOGLE_CLIENT_ID=your_actual_google_client_id_here
```

### 3. Restart Application
Restart both frontend and backend servers after adding the environment variable.

### 4. Test Google Sign-Up
Now when you click "Sign up with Google", it will:
- Redirect to Google OAuth
- Import your profile data
- Create account automatically
- Log you into the appropriate dashboard

## Current Status
- ✅ Backend Google OAuth endpoints ready
- ✅ Frontend Google OAuth flow ready
- ✅ Database integration complete
- ⏳ Waiting for Google Client ID configuration

Once you add the Google Client ID, the Google Sign-Up will work completely with real authentication!
