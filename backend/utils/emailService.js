const nodemailer = require('nodemailer');

// Create a reusable transporter with connection pooling for faster delivery
let transporter = null;

const createFastTransporter = () => {
  if (transporter) {
    return transporter;
  }

  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    },
    pool: true, // Use connection pooling
    maxConnections: 5, // Maximum number of connections
    maxMessages: 100, // Maximum number of messages per connection
    rateDelta: 20000, // Rate limiting
    rateLimit: 5, // Maximum 5 emails per rateDelta
    secure: true,
    port: 587,
    tls: {
      rejectUnauthorized: false
    },
    connectionTimeout: 10000, // 10 seconds timeout
    greetingTimeout: 5000, // 5 seconds greeting timeout
    socketTimeout: 10000, // 10 seconds socket timeout
    debug: false,
    logger: false
  });

  // Verify connection configuration
  transporter.verify((error, success) => {
    if (error) {
      console.error('❌ Email transporter verification failed:', error);
    } else {
      console.log('✅ Email transporter ready for fast delivery');
    }
  });

  return transporter;
};

// Email template for approved doctor
const getApprovalEmailTemplate = (doctorName) => {
  return {
    subject: '🎉 Doctor Registration Approved - Healthcare Platform',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Doctor Registration Approved</title>
        <style>
          body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background-color: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            background: linear-gradient(135deg, #10b981, #059669);
            color: white;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 30px;
          }
          .header h1 {
            margin: 0;
            font-size: 28px;
          }
          .header p {
            margin: 5px 0 0 0;
            font-size: 16px;
            opacity: 0.9;
          }
          .icon {
            font-size: 60px;
            margin-bottom: 10px;
          }
          .content {
            margin: 20px 0;
          }
          .highlight-box {
            background-color: #f0fdf4;
            border-left: 4px solid #10b981;
            padding: 15px;
            margin: 20px 0;
            border-radius: 5px;
          }
          .button {
            display: inline-block;
            background-color: #10b981;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 25px;
            margin: 20px 0;
            font-weight: bold;
            transition: background-color 0.3s;
          }
          .button:hover {
            background-color: #059669;
          }
          .info-section {
            background-color: #f8fafc;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 14px;
          }
          .contact-info {
            background-color: #eff6ff;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="icon">✅</div>
            <h1>Congratulations!</h1>
            <p>Your Doctor Registration Has Been Approved</p>
          </div>
          
          <div class="content">
            <p>Dear <strong>Dr. ${doctorName}</strong>,</p>
            
            <div class="highlight-box">
              <p><strong>Great news!</strong> Your doctor registration has been successfully approved by our admin team. Welcome to our healthcare platform!</p>
            </div>
            
            <h3>🎉 What's Next?</h3>
            <ul>
              <li>You can now access your personal doctor dashboard</li>
              <li>Start accepting patient appointments</li>
              <li>Manage your clinic profile and schedule</li>
              <li>Provide healthcare services to patients</li>
            </ul>
            
            <div class="info-section">
              <h4>🔐 Dashboard Access</h4>
              <p>To access your dashboard, please:</p>
              <ol>
                <li>Log in to the platform with your registered credentials</li>
                <li>Select "Doctor" as your role during login</li>
                <li>You'll be redirected to your personal dashboard</li>
              </ol>
              </div>
            
            <div class="contact-info">
              <h4>💬 Need Help?</h4>
              <p>If you have any questions or need assistance:</p>
              <ul>
                <li>Email: support@healthcare.com</li>
                <li>Phone: +1-800-HEALTH</li>
                <li>Available: Monday - Friday, 9 AM - 6 PM</li>
              </ul>
              </div>
            
              </div>
          
          <div style="text-indicate: center;">
            <a href="http://localhost:3000/" class="button">Access Your Dashboard</a>
              </div>
          
          <div class="footer">
            <p>Thank you for joining our healthcare platform. We're excited to have you as part of our medical community!</p>
            <p><small>This is an automated message. Please do not reply to this email.</small></p>
              </div>
              </div>
      </body>
      </html>
    `
  };
};

// Email template for rejected doctor
const getRejectionEmailTemplate = (doctorName, rejectionReason) => {
  return {
    subject: '📋 Doctor Registration Update Required - Healthcare Platform',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Doctor Registration Update Required</title>
        <style>
          body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background-color: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            background: linear-gradient(135deg, #f59e0b, #d97706);
            color: white;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 30px;
          }
          .header h1 {
            margin: 0;
            font-size: 28px;
          }
          .header p {
            margin: 5px 0 0 0;
            font-size: 16px;
            opacity: 0.9;
          }
          .icon {
            font-size: 60px;
            margin-bottom: 10px;
          }
          .content {
            margin: 20px 0;
          }
          .notice-box {
            background-color: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 15px;
            margin: 20px 0;
            border-radius: 5px;
          }
          .reason-box {
            background-color: #fef2f2;
            border-left: 4px solid #ef4444;
            padding: 15px;
            margin: 20px 0;
            border-radius: 5px;
          }
          .button {
            display: inline-block;
            background-color: #3d31f9;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 25px;
            margin: 20px 0;
            font-weight: bold;
            transition: background-color 0.3s;
          }
          .button:hover {
            background-color: #2563eb;
          }
          .info-section {
            background-color: #f8fafc;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 14px;
          }
          .contact-info {
            background-color: #eff6ff;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="icon">📋</div>
            <h1>Registration Update Required</h1>
            <p>Your Doctor Registration Needs Attention</p>
              </div>
          
          <div class="content">
            <p>Dear <strong>Dr. ${doctorName}</strong>,</p>
            
            <div class="notice-box">
              <p><strong>Important Notice:</strong> Your doctor registration application requires additional information or updates before we can approve it.</p>
            </div>
            
            <h3>📝 Reason for Review</h3>
            <div class="reason-body">
              <p><strong>Feedback from our review team:</strong></p>
              <p><em>"${rejectionReason}"</em></p>
            </div>
            
            <h3>🔄 What You Can Do</h3>
            <ul>
              <li>Review the feedback provided above</li>
              <li>Update your profile with the required information</li>
              <li>Ensure all documents are complete and accurate</li>
              <li>Re-submit your profile for review</li>
            </ul>
            
            <div class="info-section">
              <h4>💡 Tips for Re-application</h4>
              <ul>
                <li>Double-check all personal and professional details</li>
                <li>Ensure certificate images are clear and readable</li>
                <li>Provide complete clinic information</li>
                <li>Include proper contact details</li>
              </ul>
              </div>
            
            <div class="contact-info">
              country-info">
                <h4>💬 Need Help?</h4>
                <p>Our support team is here to assist you:</p>
                <ul>
                  <li>Email: support@healthcare.com</li>
                  <li>Phone: +1-800-HEALTH</li>
                  <li>Available: Monday - Friday, 9 AM - 6 PM</li>
                </ul>
            </div>
            
            </div>
          
          <div style="text-align: center;">
            <a href="http://localhost:3000/register-doctor" class="button">Update & Re-apply</a>
          </div>
          
          <div class="footer">
            <p>We appreciate your interest in joining our healthcare platform. We're committed to helping you through the registration process.</p>
            <p><small>This is an automated message. Please do not reply to this email.</small></p>
          </div>
        </div>
      </body>
      </html>
    `
  };
};

// Configure nodemailer transporter for quick delivery
// Use the fast transporter instead
const createTransporter = () => {
  return createFastTransporter();
};

// Send approval email to doctor with quick delivery
const sendApprovalEmail = async (doctorEmail, doctorName) => {
  try {
    console.log('📧 Starting approval email process...');
    console.log('📧 Target email:', doctorEmail);
    console.log('📧 Doctor name:', doctorName);
    
    // Email validation
    if (!doctorEmail || !doctorEmail.includes('@')) {
      throw new Error('Invalid email address: ' + doctorEmail);
    }

    const transporter = createTransporter();
    const emailTemplate = getApprovalEmailTemplate(doctorName);

    const mailOptions = {
      from: `"Healthcare Platform" <${process.env.EMAIL_USER || 'noreply@healthcare.com'}>`,
      to: doctorEmail,
      subject: emailTemplate.subject,
      html: emailTemplate.html,
      priority: 'high', // High priority for immediate delivery
      headers: {
        'X-Priority': '1', // Highest priority
        'X-MSMail-Priority': 'High',
        'Importance': 'high',
        'Disposition-Notification-To': process.env.EMAIL_USER || 'noreply@healthcare.com'
      }
    };
    
    console.log('📧 Sending approval email with high priority...');
    const result = await transporter.sendMail(mailOptions);
    
    console.log('✅ Approval email sent successfully:', {
      to: doctorEmail,
      messageId: result.messageId,
      response: result.response
    });

    return { 
      success: true, 
      messageId: result.messageId,
      email: doctorEmail,
      type: 'approval'
    };
  } catch (error) {
    console.error('❌ Failed to send approval email to:', doctorEmail);
    console.error('❌ Error details:', error.message);
    console.error('❌ Error stack:', error.stack);

    return { 
      success: false, 
      error: error.message,
      email: doctorEmail,
      type: 'approval'
    };
  }
};

// Send rejection email to doctor with quick delivery
const sendRejectionEmail = async (doctorEmail, doctorName, rejectionReason) => {
  try {
    console.log('📧 Starting rejection email process...');
    console.log('📧 Target email:', doctorEmail);
    console.log('📧 Doctor name:', doctorName);
    console.log('📧 Rejection reason:', rejectionReason);
    
    // Email validation
    if (!doctorEmail || !doctorEmail.includes('@')) {
      throw new Error('Invalid email address: ' + doctorEmail);
    }

    const transporter = createTransporter();
    const emailTemplate = getRejectionEmailTemplate(doctorName, rejectionReason);

    const mailOptions = {
      from: `"Healthcare Platform" <${process.env.EMAIL_USER || 'noreply@healthcare.com'}>`,
      to: doctorEmail,
      subject: emailTemplate.subject,
      html: emailTemplate.html,
      priority: 'high', // High priority for immediate delivery
      headers: {
        'X-Priority': '1', // Highest priority
        'X-MSMail-Priority': 'High',
        'Importance': 'high',
        'Disposition-Notification-To': process.env.EMAIL_USER || 'noreply@healthcare.com'
      }
    };
    
    console.log('📧 Sending rejection email with high priority...');
    const result = await transporter.sendMail(mailOptions);
    
    console.log('✅ Rejection email sent successfully:', {
      to: doctorEmail,
      messageId: result.messageId,
      response: result.response
    });

    return { 
      success: true, 
      messageId: result.messageId,
      email: doctorEmail,
      type: 'rejection'
    };
  } catch (error) {
    console.error('❌ Failed to send rejection email to:', doctorEmail);
    console.error('❌ Error details:', error.message);
    console.error('❌ Error stack:', error.stack);

    return { 
      success: false, 
      error: error.message,
      email: doctorEmail,
      type: 'rejection'
    };
  }
};

// Email template for appointment confirmation
const getAppointmentConfirmationTemplate = (data) => {
  return {
    subject: '✅ Appointment Confirmed - Healthcare Platform',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Appointment Confirmation</title>
        <style>
          body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background-color: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            background: linear-gradient(135deg, #10b981, #059669);
            color: white;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 30px;
          }
          .header h1 {
            margin: 0;
            font-size: 28px;
          }
          .appointment-details {
            background-color: #f0fdf4;
            border-left: 4px solid #10b981;
            padding: 20px;
            margin: 20px 0;
            border-radius: 5px;
          }
          .detail-row {
            display: flex;
            justify-content: space-between;
            margin: 10px 0;
            padding: 8px 0;
            border-bottom: 1px solid #e5e7eb;
          }
          .detail-row:last-child {
            border-bottom: none;
          }
          .detail-label {
            font-weight: bold;
            color: #374151;
          }
          .detail-value {
            color: #1f2937;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 14px;
          }
          .important-notice {
            background-color: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 15px;
            margin: 20px 0;
            border-radius: 5px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Appointment Confirmed!</h1>
            <p>Your appointment has been successfully booked</p>
          </div>
          
          <p>Dear <strong>${data.patientName}</strong>,</p>
          
          <div class="appointment-details">
            <h3>📅 Appointment Details</h3>
            <div class="detail-row">
              <span class="detail-label">Doctor:</span>
              <span class="detail-value">Dr. ${data.doctorName}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Date:</span>
              <span class="detail-value">${new Date(data.appointmentDate).toLocaleDateString('en-IN', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Time:</span>
              <span class="detail-value">${data.appointmentTime}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Type:</span>
              <span class="detail-value">${data.appointmentType}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Consultation Fee:</span>
              <span class="detail-value">₹${data.consultationFee}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Payment Status:</span>
              <span class="detail-value">${data.paymentStatus === 'paid' ? '✅ Paid' : '⏳ Pending'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Appointment ID:</span>
              <span class="detail-value">#${data.appointmentId}</span>
            </div>
          </div>

          <div class="important-notice">
            <h4>📝 Important Information:</h4>
            <ul>
              <li>Please arrive 10 minutes before your scheduled time</li>
              <li>Bring a valid ID and any relevant medical documents</li>
              <li>If you need to reschedule or cancel, please contact us at least 2 hours in advance</li>
              <li>For emergency situations, please call our helpline immediately</li>
            </ul>
          </div>
          
          <div class="footer">
            <p><strong>Thank you for choosing our healthcare platform!</strong></p>
            <p>If you have any questions, please contact us at support@healthcare.com</p>
            <p><small>This is an automated message. Please do not reply to this email.</small></p>
          </div>
        </div>
      </body>
      </html>
    `
  };
};

// Quick confirmation email template
const getQuickConfirmationTemplate = (data) => {
  return {
    subject: '⚡ Quick Confirmation - Appointment Booked',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Quick Appointment Confirmation</title>
        <style>
          body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background-color: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            background: linear-gradient(135deg, #3b82f6, #1d4ed8);
            color: white;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 20px;
          }
          .quick-details {
            background-color: #eff6ff;
            border-left: 4px solid #3b82f6;
            padding: 15px;
            margin: 20px 0;
            border-radius: 5px;
            text-align: center;
          }
          .footer {
            text-align: center;
            margin-top: 20px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⚡ Quick Confirmation</h1>
            <p>Your appointment has been booked!</p>
          </div>
          
          <p>Dear <strong>${data.patientName}</strong>,</p>
          
          <div class="quick-details">
            <h3>✅ Appointment Confirmed</h3>
            <p><strong>Dr. ${data.doctorName}</strong></p>
            <p>${new Date(data.appointmentDate).toLocaleDateString()} at ${data.appointmentTime}</p>
            <p>Appointment ID: #${data.appointmentId}</p>
          </div>

          <p>A detailed confirmation email will be sent shortly with complete information.</p>
          
          <div class="footer">
            <p><strong>Thank you!</strong></p>
            <p><small>This is a quick confirmation. Detailed email coming soon.</small></p>
          </div>
        </div>
      </body>
      </html>
    `
  };
};

// Send appointment confirmation email
const sendAppointmentConfirmation = async (data) => {
  try {
    console.log('📧 Starting appointment confirmation email...');
    console.log('📧 Target email:', data.patientEmail);
    
    if (!data.patientEmail || !data.patientEmail.includes('@')) {
      throw new Error('Invalid email address: ' + data.patientEmail);
    }

    const transporter = createTransporter();
    const emailTemplate = getAppointmentConfirmationTemplate(data);

    const mailOptions = {
      from: `"Healthcare Platform" <${process.env.EMAIL_USER || 'noreply@healthcare.com'}>`,
      to: data.patientEmail,
      subject: emailTemplate.subject,
      html: emailTemplate.html,
      priority: 'high'
    };
    
    console.log('📧 Sending appointment confirmation email...');
    const result = await transporter.sendMail(mailOptions);
    
    console.log('✅ Appointment confirmation email sent successfully:', {
      to: data.patientEmail,
      messageId: result.messageId
    });

    return { 
      success: true, 
      messageId: result.messageId,
      email: data.patientEmail,
      type: 'appointment_confirmation'
    };
  } catch (error) {
    console.error('❌ Failed to send appointment confirmation email:', error.message);
    return { 
      success: false, 
      error: error.message,
      email: data.patientEmail,
      type: 'appointment_confirmation'
    };
  }
};

// Send quick confirmation email
const sendQuickConfirmation = async (data) => {
  try {
    console.log('⚡ Starting quick confirmation email...');
    console.log('⚡ Target email:', data.patientEmail);
    
    if (!data.patientEmail || !data.patientEmail.includes('@')) {
      throw new Error('Invalid email address: ' + data.patientEmail);
    }

    const transporter = createTransporter();
    const emailTemplate = getQuickConfirmationTemplate(data);

    const mailOptions = {
      from: `"Healthcare Platform" <${process.env.EMAIL_USER || 'noreply@healthcare.com'}>`,
      to: data.patientEmail,
      subject: emailTemplate.subject,
      html: emailTemplate.html,
      priority: 'high'
    };
    
    console.log('⚡ Sending quick confirmation email...');
    const result = await transporter.sendMail(mailOptions);
    
    console.log('✅ Quick confirmation email sent successfully:', {
      to: data.patientEmail,
      messageId: result.messageId
    });

    return { 
      success: true, 
      messageId: result.messageId,
      email: data.patientEmail,
      type: 'quick_confirmation'
    };
  } catch (error) {
    console.error('❌ Failed to send quick confirmation email:', error.message);
    return { 
      success: false, 
      error: error.message,
      email: data.patientEmail,
      type: 'quick_confirmation'
    };
  }
};

// Video meeting invitation template
const getVideoMeetingInvitationTemplate = (data) => {
  return {
    subject: `🎥 Video Consultation Invitation from Dr. ${data.doctorName} - Meeting ID: ${data.meetingId}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Video Consultation Invitation</title>
        <style>
          body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background-color: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            background: linear-gradient(135deg, #3b82f6, #1d4ed8);
            color: white;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 30px;
          }
          .header h1 {
            margin: 0;
            font-size: 28px;
          }
          .header p {
            margin: 5px 0 0 0;
            font-size: 16px;
            opacity: 0.9;
          }
          .icon {
            font-size: 60px;
            margin-bottom: 10px;
          }
          .content {
            margin: 20px 0;
          }
          .meeting-details {
            background-color: #eff6ff;
            border-left: 4px solid #3b82f6;
            padding: 20px;
            margin: 20px 0;
            border-radius: 5px;
          }
          .detail-row {
            margin: 10px 0;
            padding: 8px 0;
            border-bottom: 1px solid #e5e7eb;
          }
          .detail-row:last-child {
            border-bottom: none;
          }
          .detail-label {
            font-weight: bold;
            color: #374151;
            display: inline-block;
            width: 150px;
          }
          .detail-value {
            color: #1f2937;
          }
          .button {
            display: inline-block;
            background-color: #3b82f6;
            color: white;
            padding: 15px 40px;
            text-decoration: none;
            border-radius: 25px;
            margin: 20px 0;
            font-weight: bold;
            font-size: 16px;
            transition: background-color 0.3s;
          }
          .button:hover {
            background-color: #1d4ed8;
          }
          .meeting-id {
            background-color: #f8fafc;
            padding: 15px;
            border-radius: 8px;
            text-align: center;
            font-family: monospace;
            font-size: 18px;
            margin: 20px 0;
            border: 2px dashed #3b82f6;
          }
          .instructions {
            background-color: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 15px;
            margin: 20px 0;
            border-radius: 5px;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="icon">🎥</div>
            <h1>Video Consultation Invitation</h1>
            <p>Your doctor has scheduled a video consultation</p>
          </div>
          
          <div class="content">
            <p>Dear <strong>${data.patientName}</strong>,</p>
            
            <p><strong>Dr. ${data.doctorName}</strong> has invited you to join a video consultation session.</p>
            
            <div class="meeting-details">
              <h3>📅 Meeting Details</h3>
              <div class="detail-row">
                <span class="detail-label">Doctor:</span>
                <span class="detail-value">Dr. ${data.doctorName}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Scheduled Time:</span>
                <span class="detail-value">${data.scheduledTime}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Meeting ID:</span>
                <span class="detail-value">${data.meetingId}</span>
              </div>
            </div>

            <div class="meeting-id">
              <strong>🔗 Meeting Link ID:</strong><br>
              <span style="font-family: monospace; font-size: 18px; color: #1f2937; background: #f3f4f6; padding: 8px; border-radius: 4px; display: inline-block; margin: 5px 0;">${data.meetingId}</span>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${data.roomUrl}" class="button" style="background-color: #10b981; color: white; padding: 15px 40px; text-decoration: none; border-radius: 25px; font-weight: bold; font-size: 18px; display: inline-block; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">🎥 Join Video Consultation</a>
            </div>

            <div style="background-color: #f0fdf4; border: 2px solid #10b981; border-radius: 8px; padding: 15px; margin: 20px 0; text-align: center;">
              <h4 style="margin: 0 0 10px 0; color: #059669;">📱 Quick Access Link</h4>
              <p style="margin: 5px 0; font-size: 14px; color: #374151;">Click this link to join directly:</p>
              <a href="${data.roomUrl}" style="color: #059669; text-decoration: none; font-weight: bold; word-break: break-all;">${data.roomUrl}</a>
              <p style="margin: 10px 0 5px 0; font-size: 12px; color: #6b7280;">📧 This email was sent to: ${data.patientEmail}</p>
              <p style="margin: 5px 0; font-size: 12px; color: #6b7280;">🆔 Meeting ID: ${data.meetingId}</p>
              <p style="margin: 10px 0 5px 0; font-size: 11px; color: #9ca3af;">⚠️ If you don't see this email in your inbox, please check your spam/junk folder</p>
            </div>

            <div style="background-color: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 15px; margin: 20px 0;">
              <h4 style="margin: 0 0 10px 0; color: #d97706;">📧 Email Delivery Notice</h4>
              <p style="margin: 5px 0; font-size: 14px; color: #92400e;">This is a legitimate healthcare consultation invitation from Dr. ${data.doctorName}.</p>
              <p style="margin: 5px 0; font-size: 14px; color: #92400e;">If this email appears in your spam folder, please mark it as "Not Spam" to receive future invitations.</p>
              <p style="margin: 5px 0; font-size: 12px; color: #a16207;">Meeting ID: ${data.meetingId} | Sent to: ${data.patientEmail}</p>
            </div>

            <div class="instructions">
              <h4>📝 Before Joining:</h4>
              <ul>
                <li>Ensure you have a stable internet connection</li>
                <li>Allow camera and microphone permissions in your browser</li>
                <li>Test your audio and video before the call</li>
                <li>Find a quiet, well-lit location for the consultation</li>
                <li>Have your medical records and prescription ready if needed</li>
              </ul>
            </div>

            <div class="instructions" style="background-color: #f0fdf4; border-left-color: #10b981;">
              <h4>💡 Technical Requirements:</h4>
              <ul>
                <li>Modern web browser (Chrome, Firefox, Safari, or Edge)</li>
                <li>Working camera and microphone</li>
                <li>Stable internet connection (minimum 2 Mbps)</li>
              </ul>
            </div>

            <p><strong>Important:</strong> Please join the consultation on time. If you're unable to attend, please contact the clinic in advance.</p>
          </div>
          
          <div class="footer">
            <p><strong>Thank you for choosing our healthcare platform!</strong></p>
            <p>If you have any questions or technical issues, please contact us at support@healthcare.com</p>
            <p><small>This is an automated message. Please do not reply to this email.</small></p>
          </div>
        </div>
      </body>
      </html>
    `
  };
};

// Send video meeting invitation
const sendVideoMeetingInvitation = async (data) => {
  try {
    console.log('📧 Starting video meeting invitation email...');
    console.log('📧 Target email:', data.patientEmail);
    console.log('📧 Meeting ID:', data.meetingId);
    console.log('📧 Room URL:', data.roomUrl);
    console.log('📧 Doctor Name:', data.doctorName);
    console.log('📧 Patient Name:', data.patientName);
    
    if (!data.patientEmail || !data.patientEmail.includes('@')) {
      throw new Error('Invalid email address: ' + data.patientEmail);
    }

    if (!data.meetingId) {
      throw new Error('Meeting ID is required');
    }

    if (!data.roomUrl) {
      throw new Error('Room URL is required');
    }

    const transporter = createTransporter();
    const emailTemplate = getVideoMeetingInvitationTemplate(data);

    const mailOptions = {
      from: `"Healthcare Platform" <${process.env.EMAIL_USER || 'noreply@healthcare.com'}>`,
      to: data.patientEmail,
      subject: emailTemplate.subject,
      html: emailTemplate.html,
      text: `Video Consultation Invitation\n\nDear ${data.patientName},\n\nDr. ${data.doctorName} has invited you to a video consultation.\n\nMeeting ID: ${data.meetingId}\nJoin Link: ${data.roomUrl}\n\nPlease click the link above to join the consultation.\n\nBest regards,\nHealthcare Platform`,
      priority: 'high',
      // Fast delivery optimizations
      envelope: {
        from: process.env.EMAIL_USER,
        to: data.patientEmail
      },
      headers: {
        'X-Priority': '1',
        'X-MSMail-Priority': 'High',
        'Importance': 'high',
        'X-Meeting-ID': data.meetingId,
        'X-Room-URL': data.roomUrl,
        'X-Fast-Delivery': 'true',
        'X-Urgent': 'true',
        'Return-Path': process.env.EMAIL_USER,
        'Reply-To': process.env.EMAIL_USER,
        'List-Unsubscribe': '<mailto:unsubscribe@healthcare.com>',
        'X-Mailer': 'Healthcare Platform',
        'X-Category': 'Video Consultation',
        'X-Priority-Level': '1',
        // Anti-spam headers
        'X-Spam-Score': '0',
        'X-Spam-Level': '',
        'X-Spam-Status': 'No',
        'X-Auto-Response-Suppress': 'All',
        'Precedence': 'bulk',
        'X-Mailer-Domain': 'healthcare.com',
        'X-Report-Abuse': 'Please report abuse to abuse@healthcare.com',
        'X-Complaints-To': 'abuse@healthcare.com',
        'X-Feedback-ID': data.meetingId,
        'X-Entity-Ref-ID': data.meetingId
      },
      // Gmail specific optimizations for speed and delivery
      messageId: `<${data.meetingId}-${Date.now()}@healthcare.com>`,
      date: new Date(),
      encoding: 'utf8',
      // Anti-spam measures
      dsn: {
        id: data.meetingId,
        return: 'headers',
        notify: ['failure', 'delay'],
        recipient: data.patientEmail
      },
      // Additional delivery options
      attachments: [],
      alternatives: [],
      icalEvent: null,
      watchHtml: null,
      amp: null
    };
    
    console.log('📧 Sending video meeting invitation email...');
    console.log('📧 Email template preview:', {
      subject: emailTemplate.subject,
      meetingIdInTemplate: emailTemplate.html.includes(data.meetingId),
      roomUrlInTemplate: emailTemplate.html.includes(data.roomUrl)
    });
    
    // Fast email sending with timeout
    const sendPromise = transporter.sendMail(mailOptions);
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Email send timeout')), 15000) // 15 second timeout
    );
    
    const result = await Promise.race([sendPromise, timeoutPromise]);
    
    console.log('✅ Video meeting invitation email sent successfully:', {
      to: data.patientEmail,
      messageId: result.messageId,
      meetingId: data.meetingId,
      roomUrl: data.roomUrl,
      response: result.response,
      accepted: result.accepted,
      rejected: result.rejected,
      pending: result.pending
    });

    // Check if email was actually accepted by Gmail
    if (result.accepted && result.accepted.length > 0) {
      console.log('✅ Email accepted by Gmail servers:', result.accepted);
    } else {
      console.log('⚠️ Email may not have been accepted by Gmail servers');
    }

    if (result.rejected && result.rejected.length > 0) {
      console.log('❌ Email rejected by Gmail servers:', result.rejected);
    }

    return { 
      success: true, 
      messageId: result.messageId,
      email: data.patientEmail,
      meetingId: data.meetingId,
      roomUrl: data.roomUrl,
      type: 'video_meeting_invitation'
    };
  } catch (error) {
    console.error('❌ Failed to send video meeting invitation email:', error.message);
    console.error('❌ Error details:', error);
    return { 
      success: false, 
      error: error.message,
      email: data.patientEmail,
      meetingId: data.meetingId,
      type: 'video_meeting_invitation'
    };
  }
};

module.exports = {
  sendApprovalEmail,
  sendRejectionEmail,
  sendAppointmentConfirmation,
  sendQuickConfirmation,
  sendVideoMeetingInvitation
};
