/**
 * Settings Service Module
 * Handles system settings, branding, and configuration
 */

/**
 * Get system settings
 */
function getSettings() {
  try {
    const sheet = getSheet(CONFIG.SETTINGS_SHEET);
    const settings = sheetToObjects(sheet);
    
    // Convert to key-value object
    const settingsObj = {};
    settings.forEach(setting => {
      settingsObj[setting.Key] = setting.Value;
    });
    
    // Set defaults if not exists
    const defaults = {
      [CONFIG.SETTINGS_KEYS.APP_NAME_EN]: 'HR & Employee Management System',
      [CONFIG.SETTINGS_KEYS.APP_NAME_PS]: 'د آمو دریا نفتي پروژه د کارکوونکو د چارو مدیریت',
      [CONFIG.SETTINGS_KEYS.APP_NAME_DA]: 'سیستم مدیریت منابع انسانی و کارمندان',
      [CONFIG.SETTINGS_KEYS.LOGO_LEFT_URL]: '',
      [CONFIG.SETTINGS_KEYS.LOGO_RIGHT_URL]: '',
      [CONFIG.SETTINGS_KEYS.THEME]: 'light',
      [CONFIG.SETTINGS_KEYS.DEFAULT_LANGUAGE]: 'en',
      [CONFIG.SETTINGS_KEYS.ENABLE_PUBLIC_REQUESTS]: 'true',
      [CONFIG.SETTINGS_KEYS.ENABLE_COMMUNICATION_WALL]: 'true'
    };
    
    Object.keys(defaults).forEach(key => {
      if (!settingsObj[key]) {
        settingsObj[key] = defaults[key];
      }
    });
    
    return successResponse(settingsObj);
    
  } catch (error) {
    logError(error, 'getSettings');
    return errorResponse('Failed to retrieve settings', error.message);
  }
}

/**
 * Update setting
 */
function updateSetting(key, value, description = '') {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const sheet = getSheet(CONFIG.SETTINGS_SHEET);
    const keyCol = getColumnIndex(sheet, 'Key');
    
    if (keyCol === 0) {
      return errorResponse('Key column not found');
    }
    
    // Check if setting exists
    const rowIndex = findRowByValue(sheet, keyCol, key);
    
    const settingData = {
      'Key': key,
      'Value': sanitizeInput(value),
      'Description': description,
      'Updated By': getCurrentUserEmail(),
      'Updated At': new Date()
    };
    
    if (rowIndex > 0) {
      // Update existing
      updateRowById(sheet, keyCol, key, settingData);
    } else {
      // Create new
      appendRowToSheet(sheet, settingData);
    }
    
    // Log audit
    logAudit(
      getCurrentUserEmail(),
      CONFIG.AUDIT_ACTIONS.CHANGE_SETTINGS,
      'Settings',
      key,
      `Updated setting: ${key} = ${value}`
    );
    
    return successResponse(settingData, 'Setting updated successfully');
    
  } catch (error) {
    logError(error, 'updateSetting');
    return errorResponse('Failed to update setting', error.message);
  }
}

/**
 * Update multiple settings
 */
function updateSettings(settingsData) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const results = [];
    
    Object.keys(settingsData).forEach(key => {
      const result = updateSetting(key, settingsData[key]);
      results.push({
        key: key,
        success: result.success,
        message: result.message
      });
    });
    
    const successCount = results.filter(r => r.success).length;
    
    return successResponse({
      results: results,
      successCount: successCount,
      totalCount: results.length
    }, `Updated ${successCount} of ${results.length} settings`);
    
  } catch (error) {
    logError(error, 'updateSettings');
    return errorResponse('Failed to update settings', error.message);
  }
}

/**
 * Get app name by language
 */
function getAppName(language = 'en') {
  try {
    const settingsResult = getSettings();
    if (!settingsResult.success) {
      return 'HR Management System';
    }
    
    const settings = settingsResult.data;
    
    switch (language) {
      case 'ps':
        return settings[CONFIG.SETTINGS_KEYS.APP_NAME_PS] || 'د آمو دریا نفتي پروژه د کارکوونکو د چارو مدیریت';
      case 'da':
        return settings[CONFIG.SETTINGS_KEYS.APP_NAME_DA] || 'سیستم مدیریت منابع انسانی و کارمندان';
      default:
        return settings[CONFIG.SETTINGS_KEYS.APP_NAME_EN] || 'HR & Employee Management System';
    }
  } catch (error) {
    logError(error, 'getAppName');
    return 'HR Management System';
  }
}

/**
 * Backup system data
 */
function backupSystemData() {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER, CONFIG.ROLES.SYSTEM_OWNER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const ss = getSpreadsheet();
    const timestamp = formatDate(new Date(), 'YYYY-MM-DD_HHmmss');
    const backupName = `HR_System_Backup_${timestamp}`;
    
    // Create a copy of the spreadsheet
    const backupFile = DriveApp.getFileById(CONFIG.SHEET_ID).makeCopy(backupName);
    
    // Move to backup folder
    const folder = getDriveFolder();
    backupFile.moveTo(folder);
    
    // Log audit
    logAudit(
      getCurrentUserEmail(),
      CONFIG.AUDIT_ACTIONS.BACKUP_DATA,
      'System',
      'BACKUP',
      `Created system backup: ${backupName}`
    );
    
    return successResponse({
      backupId: backupFile.getId(),
      backupName: backupName,
      backupUrl: backupFile.getUrl()
    }, 'System backup created successfully');
    
  } catch (error) {
    logError(error, 'backupSystemData');
    return errorResponse('Failed to create backup', error.message);
  }
}

/**
 * Get system information
 */
function getSystemInfo() {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER, CONFIG.ROLES.SYSTEM_OWNER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const ss = getSpreadsheet();
    const sheets = ss.getSheets();
    
    const info = {
      spreadsheetId: CONFIG.SHEET_ID,
      spreadsheetName: ss.getName(),
      spreadsheetUrl: ss.getUrl(),
      sheetCount: sheets.length,
      sheets: sheets.map(sheet => ({
        name: sheet.getName(),
        rowCount: sheet.getLastRow(),
        columnCount: sheet.getLastColumn()
      })),
      driveFolder: {
        id: CONFIG.DRIVE_FOLDER_ID,
        url: `https://drive.google.com/drive/folders/${CONFIG.DRIVE_FOLDER_ID}`
      },
      systemEmail: CONFIG.SYSTEM_EMAIL,
      hrEmail: CONFIG.HR_EMAIL
    };
    
    return successResponse(info);
    
  } catch (error) {
    logError(error, 'getSystemInfo');
    return errorResponse('Failed to retrieve system information', error.message);
  }
}

/**
 * Get about information
 */
function getAboutInfo() {
  return successResponse({
    developer: {
      name: 'صمیم خپلواک | Sameem Khpalwak Garanday',
      title: 'Senior HR Systems Architect & SHRM-Certified HR Professional',
      experience: '15+ Years of HR Leadership in Regional Operations | Remote | Oil & Gas',
      whatsapp: ['+93 780 808 184', '+93 790 117 623'],
      website: 'https://sameemkhpalwak.lovable.app',
      email: ['sameemullah@usa.com', 'sameemkhan.2000@gmail.com'],
      linkedin: 'https://linkedin.com/in/sameemkg'
    },
    system: {
      name: 'HR & Employee Management System',
      version: '1.0.0',
      description: 'Production-ready, web-based HR & Employee Management System for Amu Darya Oil Project',
      features: [
        'Employee Management with Dynamic Fields',
        'Leave Management (including Hourly Leave)',
        'Transfer & Rotation Management',
        'Strict 3-Stage Approval Workflow (HR → Dept Manager → Site Manager)',
        'Internal Communication Wall',
        'Dashboard & Analytics',
        'User & Role Management',
        'Afghan Shamsi Calendar Integration',
        'Multi-language Support (English, Pashto, Dari)',
        'Email Notifications',
        'Audit Logs & Security',
        'Backup & Recovery'
      ],
      technology: {
        backend: 'Google Apps Script',
        database: 'Google Sheets',
        storage: 'Google Drive',
        email: 'Gmail'
      }
    }
  });
}
