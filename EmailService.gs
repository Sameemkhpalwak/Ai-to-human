/**
 * Email Service Module
 * Handles all email notifications
 */

/**
 * Send email
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} body - Email body (HTML)
 */
function sendEmail(to, subject, body) {
  try {
    if (!to || !isValidEmail(to)) {
      logError(`Invalid email address: ${to}`, 'sendEmail');
      return false;
    }
    
    const options = {
      htmlBody: body,
      from: CONFIG.SYSTEM_EMAIL,
      name: 'HR Management System'
    };
    
    MailApp.sendEmail(to, subject, '', options);
    
    // Log email sent
    logAudit(
      CONFIG.SYSTEM_EMAIL,
      'Send Email',
      'Email',
      to,
      `Subject: ${subject}`
    );
    
    return true;
    
  } catch (error) {
    logError(error, 'sendEmail');
    return false;
  }
}

/**
 * Send request submission notification
 */
function sendRequestSubmissionEmail(requestType, requestId, requestData) {
  try {
    const employeeEmail = requestData['Created By'] || requestData.Email;
    const employeeName = requestData['Employee Name'];
    const requestTypeLabel = requestType === 'leave' ? 'Leave' : 'Transfer';
    
    // Email to employee
    const employeeSubject = `${requestTypeLabel} Request Submitted - ${requestId}`;
    const employeeBody = `
      <h2>${requestTypeLabel} Request Received</h2>
      <p>Dear ${employeeName},</p>
      <p>Your ${requestTypeLabel.toLowerCase()} request has been successfully submitted and is now under HR review.</p>
      <p><strong>Request ID:</strong> ${requestId}</p>
      <h3>Request Details:</h3>
      <ul>
        ${requestType === 'leave' ? `
          <li><strong>Leave Type:</strong> ${requestData['Leave Type']}</li>
          <li><strong>Start Date:</strong> ${formatDate(requestData['Start Date'])}</li>
          <li><strong>End Date:</strong> ${formatDate(requestData['End Date'])}</li>
          ${requestData['Leave Type'] === CONFIG.LEAVE_TYPES.HOURLY ? `
            <li><strong>From Time:</strong> ${requestData['From Time']}</li>
            <li><strong>To Time:</strong> ${requestData['To Time']}</li>
            <li><strong>Total Hours:</strong> ${requestData['Total Hours']}</li>
          ` : `
            <li><strong>Total Days:</strong> ${requestData['Total Days']}</li>
          `}
          <li><strong>Reason:</strong> ${requestData.Reason}</li>
        ` : `
          <li><strong>Transfer Type:</strong> ${requestData['Transfer Type']}</li>
          <li><strong>Current Department:</strong> ${requestData['Current Department']}</li>
          <li><strong>Current Duty Station:</strong> ${requestData['Current Duty Station']}</li>
          <li><strong>Requested Department:</strong> ${requestData['Requested Department']}</li>
          <li><strong>Requested Duty Station:</strong> ${requestData['Requested Duty Station']}</li>
          <li><strong>Reason:</strong> ${requestData.Reason}</li>
        `}
      </ul>
      <p>You will be notified once your request is reviewed.</p>
      <p>You can track your request status using Request ID: <strong>${requestId}</strong></p>
      <p>Best regards,<br>HR Department</p>
    `;
    
    sendEmail(employeeEmail, employeeSubject, employeeBody);
    
    // Email to HR
    const hrSubject = `New ${requestTypeLabel} Request - ${requestId}`;
    const hrBody = `
      <h2>New ${requestTypeLabel} Request for Review</h2>
      <p>A new ${requestTypeLabel.toLowerCase()} request has been submitted and requires your review.</p>
      <p><strong>Request ID:</strong> ${requestId}</p>
      <p><strong>Employee:</strong> ${employeeName} (${employeeEmail})</p>
      <p><strong>Department:</strong> ${requestData.Department || requestData['Current Department']}</p>
      <h3>Request Details:</h3>
      <ul>
        ${requestType === 'leave' ? `
          <li><strong>Leave Type:</strong> ${requestData['Leave Type']}</li>
          <li><strong>Start Date:</strong> ${formatDate(requestData['Start Date'])}</li>
          <li><strong>End Date:</strong> ${formatDate(requestData['End Date'])}</li>
          ${requestData['Leave Type'] === CONFIG.LEAVE_TYPES.HOURLY ? `
            <li><strong>Time:</strong> ${requestData['From Time']} to ${requestData['To Time']} (${requestData['Total Hours']} hours)</li>
          ` : `
            <li><strong>Total Days:</strong> ${requestData['Total Days']}</li>
          `}
          <li><strong>Reason:</strong> ${requestData.Reason}</li>
        ` : `
          <li><strong>Transfer Type:</strong> ${requestData['Transfer Type']}</li>
          <li><strong>From:</strong> ${requestData['Current Department']} - ${requestData['Current Duty Station']}</li>
          <li><strong>To:</strong> ${requestData['Requested Department']} - ${requestData['Requested Duty Station']}</li>
          <li><strong>Reason:</strong> ${requestData.Reason}</li>
        `}
      </ul>
      <p>Please log in to the system to review and approve/reject this request.</p>
      <p>Best regards,<br>HR System</p>
    `;
    
    sendEmail(CONFIG.HR_EMAIL, hrSubject, hrBody);
    
  } catch (error) {
    logError(error, 'sendRequestSubmissionEmail');
  }
}

/**
 * Send user invitation email
 */
function sendUserInvitationEmail(userEmail, userName, role, tempPassword = null) {
  try {
    const subject = 'Welcome to HR Management System';
    const body = `
      <h2>Welcome to HR Management System</h2>
      <p>Dear ${userName},</p>
      <p>You have been granted access to the HR Management System.</p>
      <h3>Your Account Details:</h3>
      <ul>
        <li><strong>Email:</strong> ${userEmail}</li>
        <li><strong>Role:</strong> ${role}</li>
      </ul>
      <p>To access the system, please use your Google account (${userEmail}) to log in.</p>
      <p><strong>System URL:</strong> [Your Web App URL will be here after deployment]</p>
      <h3>Your Permissions:</h3>
      ${getRolePermissionsHTML(role)}
      <p>If you have any questions or need assistance, please contact the HR department.</p>
      <p>Best regards,<br>HR Department</p>
    `;
    
    sendEmail(userEmail, subject, body);
    
  } catch (error) {
    logError(error, 'sendUserInvitationEmail');
  }
}

/**
 * Get role permissions HTML
 */
function getRolePermissionsHTML(role) {
  const permissions = {
    [CONFIG.ROLES.HR_MANAGER]: `
      <ul>
        <li>Full employee management (create, update, deactivate)</li>
        <li>First-level approval authority for all requests</li>
        <li>User and role management</li>
        <li>System settings and configuration</li>
        <li>Reports and analytics</li>
        <li>Communication wall moderation</li>
      </ul>
    `,
    [CONFIG.ROLES.DEPT_MANAGER]: `
      <ul>
        <li>View employees in your department</li>
        <li>Second-level approval for department requests</li>
        <li>Department reports and analytics</li>
      </ul>
    `,
    [CONFIG.ROLES.SITE_MANAGER]: `
      <ul>
        <li>View employees at your location</li>
        <li>Final approval authority for requests</li>
        <li>Location-based reports</li>
      </ul>
    `,
    [CONFIG.ROLES.EMPLOYEE]: `
      <ul>
        <li>View your own profile and QR code</li>
        <li>Submit leave requests</li>
        <li>Submit transfer/rotation requests</li>
        <li>Track request status</li>
        <li>Participate in internal communication</li>
      </ul>
    `
  };
  
  return permissions[role] || '<p>Standard user permissions</p>';
}

/**
 * Send password reset email
 */
function sendPasswordResetEmail(userEmail, resetLink) {
  try {
    const subject = 'Password Reset Request - HR Management System';
    const body = `
      <h2>Password Reset Request</h2>
      <p>Dear User,</p>
      <p>We received a request to reset your password for the HR Management System.</p>
      <p>Click the link below to reset your password:</p>
      <p><a href="${resetLink}">${resetLink}</a></p>
      <p>This link will expire in 24 hours.</p>
      <p>If you did not request a password reset, please ignore this email.</p>
      <p>Best regards,<br>HR Department</p>
    `;
    
    sendEmail(userEmail, subject, body);
    
  } catch (error) {
    logError(error, 'sendPasswordResetEmail');
  }
}

/**
 * Send bulk notification
 */
function sendBulkNotification(recipients, subject, body) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    if (!Array.isArray(recipients) || recipients.length === 0) {
      return errorResponse('No recipients specified');
    }
    
    let successCount = 0;
    let failCount = 0;
    
    recipients.forEach(email => {
      if (sendEmail(email, subject, body)) {
        successCount++;
      } else {
        failCount++;
      }
    });
    
    logAudit(
      getCurrentUserEmail(),
      'Send Bulk Email',
      'Email',
      'BULK',
      `Sent to ${successCount} recipients, ${failCount} failed`
    );
    
    return successResponse({
      successCount: successCount,
      failCount: failCount,
      total: recipients.length
    }, `Bulk notification sent to ${successCount} recipients`);
    
  } catch (error) {
    logError(error, 'sendBulkNotification');
    return errorResponse('Failed to send bulk notification', error.message);
  }
}

/**
 * Send system announcement
 */
function sendSystemAnnouncement(title, message, targetRole = 'all') {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    // Get recipients based on target role
    const sheet = getSheet(CONFIG.USER_ROLE_SHEET);
    let users = sheetToObjects(sheet);
    
    if (targetRole !== 'all') {
      users = users.filter(u => u.Role === targetRole && u.Status === 'Active');
    } else {
      users = users.filter(u => u.Status === 'Active');
    }
    
    const recipients = users.map(u => u.Email);
    
    const subject = `System Announcement: ${title}`;
    const body = `
      <h2>System Announcement</h2>
      <h3>${title}</h3>
      <p>${message}</p>
      <p>This is an automated message from the HR Management System.</p>
      <p>Best regards,<br>HR Department</p>
    `;
    
    return sendBulkNotification(recipients, subject, body);
    
  } catch (error) {
    logError(error, 'sendSystemAnnouncement');
    return errorResponse('Failed to send system announcement', error.message);
  }
}
