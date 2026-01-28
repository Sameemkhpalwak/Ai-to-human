// HR & Employee Management System - Amu Darya Oil Project
// Developer: Sameem Khpalwak Garanday
// Email: sameemkhan.2000@gmail.com

// Configuration Constants
const CONFIG = {
  SHEET_ID: '1MRbD5K_8VMPhA9VyUIs8057jbiDIKNwtE101MIR0z7U',
  MAIN_EMPLOYEE_SHEET: 'Sheet6',
  LEAVE_SHEET: 'Leave_Requests',
  TRANSFER_SHEET: 'Transfer_Requests',
  USER_ROLE_SHEET: 'User Roles',
  DRIVE_FOLDER_ID: '11f4gAN_QOa7BbCB5MjuT0aa5S3sN3bm0',
  HR_EMAIL: 'sameemkhan.2000 @gmail.com'
};

// Global variables for spreadsheet access
let spreadsheet;
let employeeSheet;
let leaveSheet;
let transferSheet;
let userRoleSheet;

// Initialize spreadsheet access
function initializeSheets() {
  if (!spreadsheet) {
    spreadsheet = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    employeeSheet = spreadsheet.getSheetByName(CONFIG.MAIN_EMPLOYEE_SHEET);
    leaveSheet = spreadsheet.getSheetByName(CONFIG.LEAVE_SHEET);
    transferSheet = spreadsheet.getSheetByName(CONFIG.TRANSFER_SHEET);
    userRoleSheet = spreadsheet.getSheetByName(CONFIG.USER_ROLE_SHEET);
  }
}

// Web app entry point
function doGet(e) {
  initializeSheets();

  const page = e.parameter.page || 'dashboard';
  const user = getCurrentUser();

  if (!user) {
    return HtmlService.createHtmlOutputFromFile('login')
      .setTitle('HR System - Login')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }

  // Role-based page access
  if (!hasAccess(user.role, page)) {
    return HtmlService.createHtmlOutput('<h1>Access Denied</h1>')
      .setTitle('Access Denied');
  }

  return HtmlService.createHtmlOutputFromFile(page)
    .setTitle('HR & Employee Management System')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// API endpoint for POST requests
function doPost(e) {
  initializeSheets();

  const action = e.parameter.action;
  const user = getCurrentUser();

  if (!user) {
    return ContentService
      .createTextOutput(JSON.stringify({success: false, message: 'Not authenticated'}))
      .setMimeType(ContentService.MimeType.JSON);
  }

  let result;

  switch (action) {
    case 'get_employee_data':
      result = getEmployeeData(user);
      break;
    case 'submit_leave_request':
      result = submitLeaveRequest(e.parameter, user);
      break;
    case 'submit_transfer_request':
      result = submitTransferRequest(e.parameter, user);
      break;
    case 'approve_request':
      result = approveRequest(e.parameter, user);
      break;
    case 'get_dashboard_data':
      result = getDashboardData(user);
      break;
    default:
      result = {success: false, message: 'Invalid action'};
  }

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// Get current authenticated user
function getCurrentUser() {
  const email = Session.getActiveUser().getEmail();
  if (!email) return null;

  try {
    const userData = userRoleSheet.getDataRange().getValues();
    for (let i = 1; i < userData.length; i++) {
      if (userData[i][0] && userData[i][0].toString().toLowerCase() === email.toLowerCase()) {
        return {
          email: email,
          role: userData[i][1] || 'Employee',
          department: userData[i][2] || null,
          location: userData[i][3] || null,
          name: userData[i][4] || email.split('@')[0]
        };
      }
    }
  } catch (error) {
    logActivity('Authentication Error', `Failed to get user data: ${error.message}`);
    return null;
  }

  // If user not found in roles sheet, check if they're an employee
  return checkEmployeeAccess(email);
}

// Check if user is an employee (for self-service access)
function checkEmployeeAccess(email) {
  try {
    const employeeData = employeeSheet.getDataRange().getValues();
    const headers = employeeData[0];

    // Find email column
    const emailColIndex = headers.findIndex(header =>
      header.toString().toLowerCase().includes('email')
    );

    if (emailColIndex === -1) return null;

    for (let i = 1; i < employeeData.length; i++) {
      if (employeeData[i][emailColIndex] &&
          employeeData[i][emailColIndex].toString().toLowerCase() === email.toLowerCase()) {
        return {
          email: email,
          role: 'Employee',
          department: null,
          location: null,
          employeeId: employeeData[i][0], // Assuming first column is ID
          name: employeeData[i][1] || email.split('@')[0] // Assuming second column is name
        };
      }
    }
  } catch (error) {
    logActivity('Employee Access Check Error', `Failed to check employee access: ${error.message}`);
  }

  return null;
}

// Check if user has access to a page
function hasAccess(role, page) {
  const rolePermissions = {
    'System Owner': ['all'],
    'HR Manager': ['dashboard', 'employees', 'leave', 'transfer', 'communication', 'settings'],
    'Department Manager': ['dashboard', 'employees', 'leave', 'transfer'],
    'Site Manager': ['dashboard', 'leave', 'transfer'],
    'Employee': ['dashboard', 'profile', 'leave', 'transfer', 'communication'],
    'Public': ['public_request']
  };

  const permissions = rolePermissions[role] || [];
  return permissions.includes('all') || permissions.includes(page);
}

// Get employee data based on user role and permissions
function getEmployeeData(user) {
  try {
    const data = employeeSheet.getDataRange().getValues();
    const headers = data[0];
    let employees = [];

    for (let i = 1; i < data.length; i++) {
      const employee = {};
      headers.forEach((header, index) => {
        employee[header] = data[i][index];
      });

      // Apply role-based filtering
      if (canViewEmployee(user, employee)) {
        employees.push(employee);
      }
    }

    return {success: true, data: employees, headers: headers};
  } catch (error) {
    logActivity('Get Employee Data Error', `Failed to retrieve employee data: ${error.message}`);
    return {success: false, message: 'Failed to retrieve employee data'};
  }
}

// Check if user can view specific employee data
function canViewEmployee(user, employee) {
  switch (user.role) {
    case 'System Owner':
    case 'HR Manager':
      return true;
    case 'Department Manager':
      return employee.Department === user.department;
    case 'Site Manager':
      return employee['Duty Station'] === user.location;
    case 'Employee':
      return employee.Email === user.email;
    default:
      return false;
  }
}

function submitLeaveRequest(params, user) {
  // Implementation will be added
  return {success: true, message: 'Leave request submitted'};
}

// Submit transfer/rotation request
function submitTransferRequest(params, user) {
  try {
    const transferType = params.transferType; // Permanent, Temporary, Department Change, etc.
    const currentDepartment = params.currentDepartment;
    const newDepartment = params.newDepartment;
    const currentLocation = params.currentLocation;
    const newLocation = params.newLocation;
    const reason = params.reason || '';
    const effectiveDate = params.effectiveDate;

    // Validate required fields
    if (!transferType || !newDepartment || !newLocation || !effectiveDate) {
      return {success: false, message: 'Transfer type, new department, new location, and effective date are required'};
    }

    // Generate request ID
    const requestId = 'TR_' + new Date().getTime() + '_' + Math.random().toString(36).substr(2, 9);

    // Prepare transfer data
    const transferData = [
      requestId,
      user.email,
      user.name,
      transferType,
      currentDepartment || user.department,
      newDepartment,
      currentLocation || user.location,
      newLocation,
      effectiveDate,
      reason,
      'Pending',
      'HR Review',
      new Date().toISOString(),
      '', // HR decision
      '', // HR comments
      '', // Dept Manager decision
      '', // Dept Manager comments
      '', // Site Manager decision
      '', // Site Manager comments
    ];

    // Append to transfer sheet
    transferSheet.appendRow(transferData);

    // Send notification email
    sendTransferNotification(requestId, user, 'submitted');

    logActivity('Transfer Request Submitted', `Request ID: ${requestId}, User: ${user.email}, Type: ${transferType}`);

    return {success: true, message: 'Transfer request submitted successfully', requestId: requestId};

  } catch (error) {
    logActivity('Transfer Request Error', `Failed to submit transfer request: ${error.message}`);
    return {success: false, message: 'Failed to submit transfer request'};
  }
}

// Approve or reject requests based on role and workflow
function approveRequest(params, user) {
  try {
    const requestId = params.requestId;
    const decision = params.decision; // 'approve' or 'reject'
    const comments = params.comments || '';
    const requestType = params.requestType; // 'leave' or 'transfer'

    if (!requestId || !decision || !requestType) {
      return {success: false, message: 'Request ID, decision, and request type are required'};
    }

    const sheet = requestType === 'leave' ? leaveSheet : transferSheet;
    const data = sheet.getDataRange().getValues();

    // Find the request
    let rowIndex = -1;
    let requestData = null;

    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === requestId) {
        rowIndex = i + 1; // +1 because sheet rows are 1-indexed
        requestData = data[i];
        break;
      }
    }

    if (rowIndex === -1) {
      return {success: false, message: 'Request not found'};
    }

    // Check if user can approve this request
    if (!canApproveRequest(user, requestData, requestType)) {
      return {success: false, message: 'You do not have permission to approve this request'};
    }

    // Update the request based on user's role
    const updateResult = updateRequestStatus(sheet, rowIndex, user, decision, comments, requestData, requestType);

    if (updateResult.success) {
      // Send notification emails
      sendApprovalNotification(requestId, user, decision, requestType, requestData);

      logActivity('Request Decision', `Request ID: ${requestId}, User: ${user.email}, Decision: ${decision}, Type: ${requestType}`);
    }

    return updateResult;

  } catch (error) {
    logActivity('Approval Error', `Failed to process approval: ${error.message}`);
    return {success: false, message: 'Failed to process approval'};
  }
}

// Check if user can approve a specific request
function canApproveRequest(user, requestData, requestType) {
  const currentStatus = requestData[9]; // Status column
  const hrDecision = requestData[13]; // HR decision column
  const deptDecision = requestData[15]; // Dept Manager decision column

  switch (user.role) {
    case 'HR Manager':
      return currentStatus === 'Pending' || currentStatus === 'HR Review';
    case 'Department Manager':
      return hrDecision === 'Approved' && (currentStatus === 'Dept Manager Review' || currentStatus === 'Pending');
    case 'Site Manager':
      return hrDecision === 'Approved' && deptDecision === 'Approved' &&
             (currentStatus === 'Site Manager Review' || currentStatus === 'Pending');
    default:
      return false;
  }
}

// Update request status based on approval workflow
function updateRequestStatus(sheet, rowIndex, user, decision, comments, requestData, requestType) {
  const status = decision === 'approve' ? 'Approved' : 'Rejected';
  const timestamp = new Date().toISOString();

  // Determine which columns to update based on user role
  let statusCol, decisionCol, commentsCol, nextStatus;

  switch (user.role) {
    case 'HR Manager':
      decisionCol = 13; // HR decision
      commentsCol = 14; // HR comments
      nextStatus = decision === 'approve' ? 'Dept Manager Review' : 'Rejected';
      break;
    case 'Department Manager':
      decisionCol = 15; // Dept Manager decision
      commentsCol = 16; // Dept Manager comments
      nextStatus = decision === 'approve' ? 'Site Manager Review' : 'Rejected';
      break;
    case 'Site Manager':
      decisionCol = 17; // Site Manager decision
      commentsCol = 18; // Site Manager comments
      nextStatus = decision === 'approve' ? 'Approved' : 'Rejected';
      break;
    default:
      return {success: false, message: 'Invalid role for approval'};
  }

  // Update the sheet
  sheet.getRange(rowIndex, 10).setValue(nextStatus); // Status column
  sheet.getRange(rowIndex, decisionCol).setValue(status);
  sheet.getRange(rowIndex, commentsCol).setValue(comments);

  return {success: true, message: `Request ${decision === 'approve' ? 'approved' : 'rejected'} successfully`};
}

function getDashboardData(user) {
  // Implementation will be added
  return {success: true, data: {}};
}

// Utility function for sending emails
function sendEmailNotification(to, subject, body) {
  MailApp.sendEmail({
    to: to,
    subject: subject,
    htmlBody: body
  });

  // Log email for audit
  logActivity('Email sent', `To: ${to}, Subject: ${subject}`);
}

// Activity logging function
function logActivity(action, details) {
  // Implementation for audit logging
  Logger.log(`${new Date()}: ${action} - ${details}`);
}