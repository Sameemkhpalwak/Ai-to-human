/**
 * Utility Functions Module
 * Common helper functions used across the system
 */

/**
 * Generate unique ID
 */
function generateUniqueId(prefix = '') {
  const timestamp = new Date().getTime();
  const random = Math.floor(Math.random() * 10000);
  return `${prefix}${timestamp}${random}`;
}

/**
 * Format date to string
 */
function formatDate(date, format = CONFIG.DATE_FORMAT) {
  if (!date) return '';
  if (typeof date === 'string') date = new Date(date);
  
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}

/**
 * Parse date from string
 */
function parseDate(dateString) {
  if (!dateString) return null;
  return new Date(dateString);
}

/**
 * Calculate business days between two dates
 */
function calculateBusinessDays(startDate, endDate) {
  if (!startDate || !endDate) return 0;
  
  let count = 0;
  const current = new Date(startDate);
  const end = new Date(endDate);
  
  while (current <= end) {
    const dayOfWeek = current.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Not Sunday or Saturday
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  
  return count;
}

/**
 * Calculate hours between two times
 */
function calculateHours(fromTime, toTime) {
  if (!fromTime || !toTime) return 0;
  
  const from = new Date(`2000-01-01 ${fromTime}`);
  const to = new Date(`2000-01-01 ${toTime}`);
  
  const diff = to - from;
  return Math.round((diff / (1000 * 60 * 60)) * 100) / 100; // Round to 2 decimals
}

/**
 * Get relative time string
 */
function getRelativeTime(date) {
  if (!date) return '';
  if (typeof date === 'string') date = new Date(date);
  
  const now = new Date();
  const diff = now - date;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);
  
  if (seconds < 60) return 'Just now';
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (months < 12) return `${months} month${months > 1 ? 's' : ''} ago`;
  return `${years} year${years > 1 ? 's' : ''} ago`;
}

/**
 * Sanitize input to prevent injection
 */
function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Validate email format
 */
function isValidEmail(email) {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Convert sheet data to array of objects
 */
function sheetToObjects(sheet, startRow = 2) {
  const data = sheet.getDataRange().getValues();
  if (data.length < startRow) return [];
  
  const headers = data[0];
  const rows = data.slice(startRow - 1);
  
  return rows.map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index];
    });
    return obj;
  }).filter(obj => {
    // Filter out empty rows
    return Object.values(obj).some(val => val !== '' && val !== null && val !== undefined);
  });
}

/**
 * Find row by column value
 */
function findRowByValue(sheet, columnIndex, value, startRow = 2) {
  const data = sheet.getDataRange().getValues();
  
  for (let i = startRow - 1; i < data.length; i++) {
    if (data[i][columnIndex - 1] === value) {
      return i + 1; // Return 1-based row number
    }
  }
  
  return -1;
}

/**
 * Get column index by header name
 */
function getColumnIndex(sheet, headerName) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  return headers.indexOf(headerName) + 1; // Return 1-based column index
}

/**
 * Update row by ID
 */
function updateRowById(sheet, idColumnIndex, id, data) {
  const rowIndex = findRowByValue(sheet, idColumnIndex, id);
  if (rowIndex === -1) return false;
  
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  
  headers.forEach((header, index) => {
    if (data.hasOwnProperty(header) && data[header] !== undefined) {
      sheet.getRange(rowIndex, index + 1).setValue(data[header]);
    }
  });
  
  return true;
}

/**
 * Append row to sheet
 */
function appendRowToSheet(sheet, data) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const row = headers.map(header => data[header] || '');
  sheet.appendRow(row);
  return sheet.getLastRow();
}

/**
 * Get row data by ID
 */
function getRowById(sheet, idColumnIndex, id) {
  const rowIndex = findRowByValue(sheet, idColumnIndex, id);
  if (rowIndex === -1) return null;
  
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const rowData = sheet.getRange(rowIndex, 1, 1, sheet.getLastColumn()).getValues()[0];
  
  const obj = {};
  headers.forEach((header, index) => {
    obj[header] = rowData[index];
  });
  
  return obj;
}

/**
 * Generate QR code URL
 */
function generateQRCodeUrl(data) {
  const encodedData = encodeURIComponent(data);
  return `https://chart.googleapis.com/chart?chs=200x200&cht=qr&chl=${encodedData}`;
}

/**
 * Upload file to Drive
 */
function uploadFileToDrive(fileBlob, fileName, folderId = CONFIG.DRIVE_FOLDER_ID) {
  try {
    const folder = DriveApp.getFolderById(folderId);
    const file = folder.createFile(fileBlob);
    file.setName(fileName);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return {
      success: true,
      fileId: file.getId(),
      fileUrl: file.getUrl(),
      fileName: file.getName()
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Validate file type
 */
function isValidFileType(mimeType) {
  return CONFIG.ALLOWED_FILE_TYPES.includes(mimeType);
}

/**
 * Convert Gregorian to Afghan Shamsi (Solar Hijri) date
 */
function gregorianToShamsi(gregorianDate) {
  if (!gregorianDate) return '';
  
  const gDate = new Date(gregorianDate);
  const gYear = gDate.getFullYear();
  const gMonth = gDate.getMonth() + 1;
  const gDay = gDate.getDate();
  
  // Simplified conversion algorithm
  // Note: This is an approximation. For production, use a proper library
  let sYear, sMonth, sDay;
  
  if (gMonth < 3 || (gMonth === 3 && gDay < 21)) {
    sYear = gYear - 622;
  } else {
    sYear = gYear - 621;
  }
  
  // Approximate month and day conversion
  const dayOfYear = Math.floor((gDate - new Date(gYear, 0, 0)) / 86400000);
  
  if (dayOfYear < 80) {
    sMonth = 10 + Math.floor(dayOfYear / 30);
    sDay = dayOfYear % 30 + 1;
  } else if (dayOfYear < 186) {
    sMonth = Math.floor((dayOfYear - 80) / 31) + 1;
    sDay = (dayOfYear - 80) % 31 + 1;
  } else {
    sMonth = Math.floor((dayOfYear - 186) / 30) + 7;
    sDay = (dayOfYear - 186) % 30 + 1;
  }
  
  return `${sYear}/${String(sMonth).padStart(2, '0')}/${String(sDay).padStart(2, '0')}`;
}

/**
 * Get Afghan month names
 */
function getAfghanMonthNames(language = 'ps') {
  const months = {
    ps: ['حمل', 'ثور', 'جوزا', 'سرطان', 'اسد', 'سنبله', 'میزان', 'عقرب', 'قوس', 'جدی', 'دلو', 'حوت'],
    da: ['حمل', 'ثور', 'جوزا', 'سرطان', 'اسد', 'سنبله', 'میزان', 'عقرب', 'قوس', 'جدی', 'دلو', 'حوت'],
    en: ['Hamal', 'Sawr', 'Jawza', 'Saratan', 'Asad', 'Sonbola', 'Mizan', 'Aqrab', 'Qaws', 'Jadi', 'Dalvæ', 'Hut']
  };
  
  return months[language] || months.en;
}

/**
 * Create success response
 */
function successResponse(data, message = 'Success') {
  return {
    success: true,
    message: message,
    data: data
  };
}

/**
 * Create error response
 */
function errorResponse(message, error = null) {
  return {
    success: false,
    message: message,
    error: error
  };
}

/**
 * Log error
 */
function logError(error, context = '') {
  Logger.log(`ERROR [${context}]: ${error.message || error}`);
  if (error.stack) {
    Logger.log(error.stack);
  }
}

/**
 * Get current user email
 */
function getCurrentUserEmail() {
  return Session.getActiveUser().getEmail();
}

/**
 * Check if user has role
 */
function hasRole(userEmail, requiredRoles) {
  if (!Array.isArray(requiredRoles)) {
    requiredRoles = [requiredRoles];
  }
  
  const userRole = getUserRole(userEmail);
  return requiredRoles.includes(userRole);
}

/**
 * Get user role from User Roles sheet
 */
function getUserRole(email) {
  try {
    const sheet = getSheet(CONFIG.USER_ROLE_SHEET);
    const data = sheetToObjects(sheet);
    const user = data.find(u => u.Email === email && u.Status === 'Active');
    return user ? user.Role : CONFIG.ROLES.PUBLIC;
  } catch (error) {
    logError(error, 'getUserRole');
    return CONFIG.ROLES.PUBLIC;
  }
}

/**
 * Export data to CSV
 */
function exportToCSV(data, filename) {
  if (!data || data.length === 0) return null;
  
  const headers = Object.keys(data[0]);
  let csv = headers.join(',') + '\n';
  
  data.forEach(row => {
    const values = headers.map(header => {
      let value = row[header] || '';
      if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
        value = '"' + value.replace(/"/g, '""') + '"';
      }
      return value;
    });
    csv += values.join(',') + '\n';
  });
  
  const blob = Utilities.newBlob(csv, 'text/csv', filename);
  return blob;
}
