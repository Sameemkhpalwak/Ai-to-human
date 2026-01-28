/**
 * Main Code Module
 * Entry point for the HR & Employee Management System
 * Handles web app requests and routing
 */

/**
 * Serve HTML page
 */
function doGet(e) {
  const template = HtmlService.createTemplateFromFile('index');
  
  // Pass initial data to template
  template.userEmail = getCurrentUserEmail();
  
  return template.evaluate()
    .setTitle('HR & Employee Management System')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * Include HTML files
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Handle POST requests (API endpoints)
 */
function doPost(e) {
  try {
    const params = JSON.parse(e.postData.contents);
    const action = params.action;
    
    // Route to appropriate handler
    switch (action) {
      // Authentication
      case 'authenticate':
        return authenticateUser();
      
      // Employee Management
      case 'getEmployees':
        return getEmployees(params.filters);
      case 'getEmployee':
        return getEmployee(params.employeeId);
      case 'createEmployee':
        return createEmployee(params.data);
      case 'updateEmployee':
        return updateEmployee(params.employeeId, params.data);
      case 'deactivateEmployee':
        return deactivateEmployee(params.employeeId);
      case 'getEmployeeStatistics':
        return getEmployeeStatistics();
      case 'exportEmployees':
        return exportEmployees(params.filters);
      
      // Leave Management
      case 'createLeaveRequest':
        return createLeaveRequest(params.data);
      case 'getLeaveRequests':
        return getLeaveRequests(params.filters);
      case 'getLeaveRequest':
        return getLeaveRequest(params.requestId);
      case 'trackLeaveRequest':
        return trackLeaveRequest(params.requestId);
      case 'getLeaveStatistics':
        return getLeaveStatistics(params.filters);
      case 'cancelLeaveRequest':
        return cancelLeaveRequest(params.requestId);
      
      // Transfer Management
      case 'createTransferRequest':
        return createTransferRequest(params.data);
      case 'getTransferRequests':
        return getTransferRequests(params.filters);
      case 'getTransferRequest':
        return getTransferRequest(params.requestId);
      case 'trackTransferRequest':
        return trackTransferRequest(params.requestId);
      case 'getTransferStatistics':
        return getTransferStatistics(params.filters);
      case 'cancelTransferRequest':
        return cancelTransferRequest(params.requestId);
      
      // Approval Workflow
      case 'processApproval':
        return processApproval(params.requestType, params.requestId, params.decision, params.comments);
      case 'getPendingApprovals':
        return getPendingApprovals(params.requestType);
      
      // Communication
      case 'createPost':
        return createPost(params.data);
      case 'createComment':
        return createComment(params.parentPostId, params.data);
      case 'getPosts':
        return getPosts(params.filters);
      case 'updatePost':
        return updatePost(params.postId, params.data);
      case 'deletePost':
        return deletePost(params.postId);
      case 'toggleLike':
        return toggleLike(params.postId);
      
      // User & Role Management
      case 'createUser':
        return createUser(params.data);
      case 'getUsers':
        return getUsers(params.filters);
      case 'updateUser':
        return updateUser(params.userId, params.data);
      case 'deactivateUser':
        return deactivateUser(params.userId);
      case 'getUserStatistics':
        return getUserStatistics();
      case 'getAvailableRoles':
        return getAvailableRoles();
      
      // Dashboard
      case 'getDashboardOverview':
        return getDashboardOverview();
      case 'getEmployeeChartData':
        return getEmployeeChartData();
      case 'getLeaveChartData':
        return getLeaveChartData(params.startDate, params.endDate);
      case 'getTransferChartData':
        return getTransferChartData(params.startDate, params.endDate);
      case 'getTrendData':
        return getTrendData(params.months);
      case 'generateReport':
        return generateReport(params.reportType, params.filters);
      
      // Settings
      case 'getSettings':
        return getSettings();
      case 'updateSetting':
        return updateSetting(params.key, params.value, params.description);
      case 'updateSettings':
        return updateSettings(params.data);
      case 'getAppName':
        return successResponse(getAppName(params.language));
      case 'backupSystemData':
        return backupSystemData();
      case 'getSystemInfo':
        return getSystemInfo();
      case 'getAboutInfo':
        return getAboutInfo();
      
      // Calendar
      case 'getCalendarMonth':
        return getCalendarMonth(params.year, params.month, params.calendarType);
      case 'getCurrentDate':
        return getCurrentDate();
      case 'getAfghanHolidays':
        return getAfghanHolidays(params.year);
      
      // Audit
      case 'getAuditLogs':
        return getAuditLogs(params.filters);
      case 'exportAuditLogs':
        return exportAuditLogs(params.filters);
      case 'getAuditStatistics':
        return getAuditStatistics(params.startDate, params.endDate);
      
      default:
        return errorResponse('Invalid action');
    }
  } catch (error) {
    logError(error, 'doPost');
    return errorResponse('Server error', error.message);
  }
}

/**
 * Client-side API call wrapper
 * This function is called from the frontend
 */
function callAPI(action, params = {}) {
  try {
    params.action = action;
    
    // Route to appropriate handler
    switch (action) {
      // Authentication
      case 'authenticate':
        return authenticateUser();
      
      // Employee Management
      case 'getEmployees':
        return getEmployees(params.filters);
      case 'getEmployee':
        return getEmployee(params.employeeId);
      case 'createEmployee':
        return createEmployee(params.data);
      case 'updateEmployee':
        return updateEmployee(params.employeeId, params.data);
      case 'deactivateEmployee':
        return deactivateEmployee(params.employeeId);
      case 'getEmployeeStatistics':
        return getEmployeeStatistics();
      case 'exportEmployees':
        return exportEmployees(params.filters);
      
      // Leave Management
      case 'createLeaveRequest':
        return createLeaveRequest(params.data);
      case 'getLeaveRequests':
        return getLeaveRequests(params.filters);
      case 'getLeaveRequest':
        return getLeaveRequest(params.requestId);
      case 'trackLeaveRequest':
        return trackLeaveRequest(params.requestId);
      case 'getLeaveStatistics':
        return getLeaveStatistics(params.filters);
      case 'cancelLeaveRequest':
        return cancelLeaveRequest(params.requestId);
      
      // Transfer Management
      case 'createTransferRequest':
        return createTransferRequest(params.data);
      case 'getTransferRequests':
        return getTransferRequests(params.filters);
      case 'getTransferRequest':
        return getTransferRequest(params.requestId);
      case 'trackTransferRequest':
        return trackTransferRequest(params.requestId);
      case 'getTransferStatistics':
        return getTransferStatistics(params.filters);
      case 'cancelTransferRequest':
        return cancelTransferRequest(params.requestId);
      
      // Approval Workflow
      case 'processApproval':
        return processApproval(params.requestType, params.requestId, params.decision, params.comments);
      case 'getPendingApprovals':
        return getPendingApprovals(params.requestType);
      
      // Communication
      case 'createPost':
        return createPost(params.data);
      case 'createComment':
        return createComment(params.parentPostId, params.data);
      case 'getPosts':
        return getPosts(params.filters);
      case 'updatePost':
        return updatePost(params.postId, params.data);
      case 'deletePost':
        return deletePost(params.postId);
      case 'toggleLike':
        return toggleLike(params.postId);
      
      // User & Role Management
      case 'createUser':
        return createUser(params.data);
      case 'getUsers':
        return getUsers(params.filters);
      case 'updateUser':
        return updateUser(params.userId, params.data);
      case 'deactivateUser':
        return deactivateUser(params.userId);
      case 'getUserStatistics':
        return getUserStatistics();
      case 'getAvailableRoles':
        return getAvailableRoles();
      
      // Dashboard
      case 'getDashboardOverview':
        return getDashboardOverview();
      case 'getEmployeeChartData':
        return getEmployeeChartData();
      case 'getLeaveChartData':
        return getLeaveChartData(params.startDate, params.endDate);
      case 'getTransferChartData':
        return getTransferChartData(params.startDate, params.endDate);
      case 'getTrendData':
        return getTrendData(params.months);
      case 'generateReport':
        return generateReport(params.reportType, params.filters);
      
      // Settings
      case 'getSettings':
        return getSettings();
      case 'updateSetting':
        return updateSetting(params.key, params.value, params.description);
      case 'updateSettings':
        return updateSettings(params.data);
      case 'getAppName':
        return successResponse(getAppName(params.language));
      case 'backupSystemData':
        return backupSystemData();
      case 'getSystemInfo':
        return getSystemInfo();
      case 'getAboutInfo':
        return getAboutInfo();
      
      // Calendar
      case 'getCalendarMonth':
        return getCalendarMonth(params.year, params.month, params.calendarType);
      case 'getCurrentDate':
        return getCurrentDate();
      case 'getAfghanHolidays':
        return getAfghanHolidays(params.year);
      
      // Audit
      case 'getAuditLogs':
        return getAuditLogs(params.filters);
      case 'exportAuditLogs':
        return exportAuditLogs(params.filters);
      case 'getAuditStatistics':
        return getAuditStatistics(params.startDate, params.endDate);
      
      default:
        return errorResponse('Invalid action');
    }
  } catch (error) {
    logError(error, 'callAPI');
    return errorResponse('API call failed', error.message);
  }
}

/**
 * Initialize system on first run
 */
function initializeSystem() {
  try {
    Logger.log('Initializing HR Management System...');
    
    // Initialize all sheets
    const sheets = [
      CONFIG.MAIN_EMPLOYEE_SHEET,
      CONFIG.LEAVE_SHEET,
      CONFIG.TRANSFER_SHEET,
      CONFIG.USER_ROLE_SHEET,
      CONFIG.SETTINGS_SHEET,
      CONFIG.AUDIT_LOG_SHEET,
      CONFIG.COMMUNICATION_SHEET,
      CONFIG.FIELD_CONFIG_SHEET
    ];
    
    sheets.forEach(sheetName => {
      getSheet(sheetName);
      Logger.log(`Initialized sheet: ${sheetName}`);
    });
    
    // Create default HR user if not exists
    const userSheet = getSheet(CONFIG.USER_ROLE_SHEET);
    const users = sheetToObjects(userSheet);
    
    if (users.length === 0) {
      const defaultUser = {
        'User ID': generateUniqueId('USR'),
        'Email': CONFIG.HR_EMAIL,
        'Full Name': 'HR Administrator',
        'Role': CONFIG.ROLES.HR_MANAGER,
        'Department': 'Human Resources',
        'Location': 'Head Office',
        'Status': 'Active',
        'Created By': 'SYSTEM',
        'Created At': new Date(),
        'Last Login': ''
      };
      appendRowToSheet(userSheet, defaultUser);
      Logger.log('Created default HR user');
    }
    
    // Set default settings
    const settingsSheet = getSheet(CONFIG.SETTINGS_SHEET);
    const settings = sheetToObjects(settingsSheet);
    
    if (settings.length === 0) {
      const defaultSettings = [
        { Key: CONFIG.SETTINGS_KEYS.APP_NAME_EN, Value: 'HR & Employee Management System', Description: 'Application name in English' },
        { Key: CONFIG.SETTINGS_KEYS.APP_NAME_PS, Value: 'د آمو دریا نفتي پروژه د کارکوونکو د چارو مدیریت', Description: 'Application name in Pashto' },
        { Key: CONFIG.SETTINGS_KEYS.APP_NAME_DA, Value: 'سیستم مدیریت منابع انسانی و کارمندان', Description: 'Application name in Dari' },
        { Key: CONFIG.SETTINGS_KEYS.THEME, Value: 'light', Description: 'Default theme (light/dark)' },
        { Key: CONFIG.SETTINGS_KEYS.DEFAULT_LANGUAGE, Value: 'en', Description: 'Default language (en/ps/da)' },
        { Key: CONFIG.SETTINGS_KEYS.ENABLE_PUBLIC_REQUESTS, Value: 'true', Description: 'Allow public leave/transfer requests' },
        { Key: CONFIG.SETTINGS_KEYS.ENABLE_COMMUNICATION_WALL, Value: 'true', Description: 'Enable internal communication wall' }
      ];
      
      defaultSettings.forEach(setting => {
        setting['Updated By'] = 'SYSTEM';
        setting['Updated At'] = new Date();
        appendRowToSheet(settingsSheet, setting);
      });
      Logger.log('Created default settings');
    }
    
    Logger.log('System initialization complete!');
    return 'System initialized successfully';
    
  } catch (error) {
    logError(error, 'initializeSystem');
    return `Initialization failed: ${error.message}`;
  }
}

/**
 * Test function to verify system is working
 */
function testSystem() {
  Logger.log('=== Testing HR Management System ===');
  
  try {
    // Test configuration
    Logger.log('Testing configuration...');
    Logger.log(`Sheet ID: ${CONFIG.SHEET_ID}`);
    Logger.log(`HR Email: ${CONFIG.HR_EMAIL}`);
    
    // Test spreadsheet access
    Logger.log('Testing spreadsheet access...');
    const ss = getSpreadsheet();
    Logger.log(`Spreadsheet name: ${ss.getName()}`);
    
    // Test authentication
    Logger.log('Testing authentication...');
    const authResult = authenticateUser();
    Logger.log(`Auth result: ${JSON.stringify(authResult)}`);
    
    // Test settings
    Logger.log('Testing settings...');
    const settingsResult = getSettings();
    Logger.log(`Settings result: ${JSON.stringify(settingsResult)}`);
    
    Logger.log('=== All tests passed! ===');
    return 'All tests passed successfully';
    
  } catch (error) {
    logError(error, 'testSystem');
    Logger.log('=== Tests failed! ===');
    return `Tests failed: ${error.message}`;
  }
}
