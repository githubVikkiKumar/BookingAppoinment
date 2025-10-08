#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔧 Google OAuth Environment Setup\n');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
const envExists = fs.existsSync(envPath);

if (envExists) {
  console.log('✅ .env file already exists');
  const envContent = fs.readFileSync(envPath, 'utf8');
  if (envContent.includes('REACT_APP_GOOGLE_CLIENT_ID')) {
    console.log('✅ REACT_APP_GOOGLE_CLIENT_ID is already configured');
  } else {
    console.log('❌ REACT_APP_GOOGLE_CLIENT_ID is missing');
  }
} else {
  console.log('❌ .env file not found');
}

console.log('\n📋 To enable real Google OAuth:');
console.log('1. Get Google Client ID from Google Cloud Console');
console.log('2. Create .env file in this directory with:');
console.log('   REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id_here');
console.log('3. Restart the application');
console.log('\n📖 See GOOGLE_OAUTH_SETUP.md for detailed instructions');

console.log('\n🔗 Quick links:');
console.log('- Google Cloud Console: https://console.cloud.google.com/');
console.log('- Setup Guide: ./GOOGLE_OAUTH_SETUP.md');
