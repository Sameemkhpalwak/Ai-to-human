/**
 * Configuration Module
 * Central configuration for the HR & Employee Management System
 */

const CONFIG = {
  // Google Sheets Configuration
  SHEET_ID: '1MRbD5K_8VMPhA9VyUIs8057jbiDIKNwtE101MIR0z7U',
  MAIN_EMPLOYEE_SHEET: 'Sheet6',
  LEAVE_SHEET: 'Leave_Requests',
  TRANSFER_SHEET: 'Transfer_Requests',
  USER_ROLE_SHEET: 'User Roles',
  SETTINGS_SHEET: 'System_Settings',
  AUDIT_LOG_SHEET: 'Audit_Logs',
  COMMUNICATION_SHEET: 'Communication_Posts',
  FIELD_CONFIG_SHEET: 'Field_Configuration',
  
  // Google Drive Configuration
  DRIVE_FOLDER_ID: '11f4gAN_QOa7BbCB5MjuT0aa5S3sN3bm0',
  
  // Email Configuration
  HR_EMAIL: 'sameemkhan.2000@gmail.com',
  SYSTEM_EMAIL: 'sameemkhan.2000@gmail.com',
  
  // User Roles
  ROLES: {
    SYSTEM_OWNER: 'System Owner',
    HR_MANAGER: 'HR Manager',
    DEPT_MANAGER: 'Department Manager',
    SITE_MANAGER: 'Site Manager',
    EMPLOYEE: 'Employee',
    PUBLIC: 'Public'
  },
  
  // Approval Workflow Statuses
  APPROVAL_STATUS: {
    PENDING: 'Pending',
    HR_REVIEW: 'HR Review',
    HR_APPROVED: 'HR Approved',
    HR_REJECTED: 'HR Rejected',
    DEPT_REVIEW: 'Department Review',
    DEPT_APPROVED: 'Department Approved',
    DEPT_REJECTED: 'Department Rejected',
    SITE_REVIEW: 'Site Manager Review',
    SITE_APPROVED: 'Site Manager Approved',
    SITE_REJECTED: 'Site Manager Rejected',
    FINAL_APPROVED: 'Final Approved',
    FINAL_REJECTED: 'Final Rejected'
  },
  
  // Leave Types
  LEAVE_TYPES: {
    SICK: 'Sick',
    ANNUAL: 'Annual',
    URGENT: 'Urgent',
    WITHOUT_PAY: 'Without Pay',
    SHIFT: 'Shift',
    MONTHLY: 'Monthly',
    HOURLY: 'Hourly',
    MATERNITY: 'Maternity',
    PATERNITY: 'Paternity'
  },
  
  // Transfer Types
  TRANSFER_TYPES: {
    PERMANENT: 'Permanent',
    TEMPORARY: 'Temporary',
    DEPARTMENT_CHANGE: 'Department Change',
    DUTY_STATION_CHANGE: 'Duty Station Change',
    ROTATION: 'Rotation'
  },
  
  // Employee Status
  EMPLOYEE_STATUS: {
    ACTIVE: 'Active',
    INACTIVE: 'Inactive',
    ON_LEAVE: 'On Leave',
    SUSPENDED: 'Suspended',
    TERMINATED: 'Terminated'
  },
  
  // Languages
  LANGUAGES: {
    ENGLISH: 'en',
    PASHTO: 'ps',
    DARI: 'da'
  },
  
  // RTL Languages
  RTL_LANGUAGES: ['ps', 'da'],
  
  // Date Formats
  DATE_FORMAT: 'YYYY-MM-DD',
  TIME_FORMAT: 'HH:mm',
  DATETIME_FORMAT: 'YYYY-MM-DD HH:mm:ss',
  
  // Pagination
  DEFAULT_PAGE_SIZE: 50,
  MAX_PAGE_SIZE: 200,
  
  // File Upload
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_FILE_TYPES: [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ],
  
  // System Settings Keys
  SETTINGS_KEYS: {
    APP_NAME_EN: 'app_name_en',
    APP_NAME_PS: 'app_name_ps',
    APP_NAME_DA: 'app_name_da',
    LOGO_LEFT_URL: 'logo_left_url',
    LOGO_RIGHT_URL: 'logo_right_url',
    THEME: 'theme',
    DEFAULT_LANGUAGE: 'default_language',
    ENABLE_PUBLIC_REQUESTS: 'enable_public_requests',
    ENABLE_COMMUNICATION_WALL: 'enable_communication_wall'
  },
  
  // Audit Actions
  AUDIT_ACTIONS: {
    LOGIN: 'Login',
    LOGOUT: 'Logout',
    CREATE_EMPLOYEE: 'Create Employee',
    UPDATE_EMPLOYEE: 'Update Employee',
    DELETE_EMPLOYEE: 'Delete Employee',
    CREATE_LEAVE_REQUEST: 'Create Leave Request',
    APPROVE_LEAVE: 'Approve Leave',
    REJECT_LEAVE: 'Reject Leave',
    CREATE_TRANSFER_REQUEST: 'Create Transfer Request',
    APPROVE_TRANSFER: 'Approve Transfer',
    REJECT_TRANSFER: 'Reject Transfer',
    CREATE_POST: 'Create Post',
    DELETE_POST: 'Delete Post',
    CREATE_USER: 'Create User',
    UPDATE_USER: 'Update User',
    DELETE_USER: 'Delete User',
    CHANGE_SETTINGS: 'Change Settings',
    BACKUP_DATA: 'Backup Data',
    RESTORE_DATA: 'Restore Data'
  }
};

/**
 * Get spreadsheet instance
 */
function getSpreadsheet() {
  return SpreadsheetApp.openById(CONFIG.SHEET_ID);
}

/**
 * Get sheet by name
 */
function getSheet(sheetName) {
  const ss = getSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);
  
  // Create sheet if it doesn't exist
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    initializeSheet(sheetName, sheet);
  }
  
  return sheet;
}

/**
 * Initialize sheet with headers
 */
function initializeSheet(sheetName, sheet) {
  let headers = [];
  
  switch(sheetName) {
    case CONFIG.LEAVE_SHEET:
      headers = [
        'Request ID', 'Employee ID', 'Employee Name', 'Department', 'Leave Type',
        'Start Date', 'End Date', 'From Time', 'To Time', 'Total Hours', 'Total Days',
        'Reason', 'Status', 'HR Decision', 'HR Comments', 'HR Date',
        'Dept Manager Decision', 'Dept Manager Comments', 'Dept Manager Date',
        'Site Manager Decision', 'Site Manager Comments', 'Site Manager Date',
        'Submitted Date', 'Final Decision Date', 'Created By', 'Created At'
      ];
      break;
      
    case CONFIG.TRANSFER_SHEET:
      headers = [
        'Request ID', 'Employee ID', 'Employee Name', 'Current Department', 'Current Duty Station',
        'Transfer Type', 'Requested Department', 'Requested Duty Station', 'Reason',
        'Status', 'HR Decision', 'HR Comments', 'HR Date',
        'Dept Manager Decision', 'Dept Manager Comments', 'Dept Manager Date',
        'Site Manager Decision', 'Site Manager Comments', 'Site Manager Date',
        'Submitted Date', 'Final Decision Date', 'Created By', 'Created At'
      ];
      break;
      
    case CONFIG.USER_ROLE_SHEET:
      headers = [
        'User ID', 'Email', 'Full Name', 'Role', 'Department', 'Location',
        'Status', 'Created By', 'Created At', 'Last Login'
      ];
      break;
      
    case CONFIG.SETTINGS_SHEET:
      headers = ['Key', 'Value', 'Description', 'Updated By', 'Updated At'];
      break;
      
    case CONFIG.AUDIT_LOG_SHEET:
      headers = [
        'Log ID', 'Timestamp', 'User Email', 'User Role', 'Action',
        'Entity Type', 'Entity ID', 'Details', 'IP Address', 'User Agent'
      ];
      break;
      
    case CONFIG.COMMUNICATION_SHEET:
      headers = [
        'Post ID', 'Parent ID', 'Author Email', 'Author Name', 'Content',
        'Attachments', 'Likes', 'Type', 'Status', 'Created At', 'Updated At', 'Deleted At', 'Deleted By'
      ];
      break;
      
    case CONFIG.FIELD_CONFIG_SHEET:
      headers = [
        'Field ID', 'Field Name', 'Field Label EN', 'Field Label PS', 'Field Label DA',
        'Field Type', 'Category', 'Required', 'Order', 'Options', 'Active', 'Created At'
      ];
      break;
  }
  
  if (headers.length > 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
}

/**
 * Get Drive folder
 */
function getDriveFolder() {
  return DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID);
}
