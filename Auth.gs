/**
 * Authentication and Authorization Module
 * Handles user authentication and role-based access control
 */

/**
 * Authenticate user and get session info
 */
function authenticateUser() {
  try {
    const userEmail = getCurrentUserEmail();
    
    if (!userEmail) {
      return errorResponse('Not authenticated');
    }
    
    const userInfo = getUserInfo(userEmail);
    
    if (!userInfo) {
      return errorResponse('User not found or inactive');
    }
    
    // Update last login
    updateLastLogin(userEmail);
    
    // Log login
    logAudit(userEmail, CONFIG.AUDIT_ACTIONS.LOGIN, 'User', userEmail, 'User logged in');
    
    return successResponse(userInfo, 'Authentication successful');
    
  } catch (error) {
    logError(error, 'authenticateUser');
    return errorResponse('Authentication failed', error.message);
  }
}

/**
 * Get user information
 */
function getUserInfo(email) {
  try {
    const sheet = getSheet(CONFIG.USER_ROLE_SHEET);
    const data = sheetToObjects(sheet);
    
    let user = data.find(u => u.Email === email && u.Status === 'Active');
    
    // If user not found, check if it's the system owner
    if (!user && email === CONFIG.HR_EMAIL) {
      user = {
        'User ID': generateUniqueId('USR'),
        'Email': email,
        'Full Name': 'System Administrator',
        'Role': CONFIG.ROLES.HR_MANAGER,
        'Department': 'Administration',
        'Location': 'Head Office',
        'Status': 'Active'
      };
    }
    
    if (!user) {
      return null;
    }
    
    return {
      userId: user['User ID'],
      email: user.Email,
      fullName: user['Full Name'],
      role: user.Role,
      department: user.Department,
      location: user.Location,
      status: user.Status
    };
    
  } catch (error) {
    logError(error, 'getUserInfo');
    return null;
  }
}

/**
 * Update last login timestamp
 */
function updateLastLogin(email) {
  try {
    const sheet = getSheet(CONFIG.USER_ROLE_SHEET);
    const emailCol = getColumnIndex(sheet, 'Email');
    const lastLoginCol = getColumnIndex(sheet, 'Last Login');
    
    if (emailCol === 0 || lastLoginCol === 0) return;
    
    const rowIndex = findRowByValue(sheet, emailCol, email);
    if (rowIndex > 0) {
      sheet.getRange(rowIndex, lastLoginCol).setValue(new Date());
    }
  } catch (error) {
    logError(error, 'updateLastLogin');
  }
}

/**
 * Check if user is authenticated
 */
function isAuthenticated() {
  const userEmail = getCurrentUserEmail();
  return userEmail && userEmail !== '';
}

/**
 * Check if user has required role
 */
function authorize(requiredRoles) {
  if (!Array.isArray(requiredRoles)) {
    requiredRoles = [requiredRoles];
  }
  
  const userEmail = getCurrentUserEmail();
  if (!userEmail) {
    return errorResponse('Not authenticated');
  }
  
  const userInfo = getUserInfo(userEmail);
  if (!userInfo) {
    return errorResponse('User not found or inactive');
  }
  
  if (!requiredRoles.includes(userInfo.role)) {
    return errorResponse('Insufficient permissions');
  }
  
  return successResponse(userInfo);
}

/**
 * Check if user is HR Manager
 */
function isHRManager(email = null) {
  const userEmail = email || getCurrentUserEmail();
  const userInfo = getUserInfo(userEmail);
  return userInfo && userInfo.role === CONFIG.ROLES.HR_MANAGER;
}

/**
 * Check if user is Department Manager
 */
function isDepartmentManager(email = null) {
  const userEmail = email || getCurrentUserEmail();
  const userInfo = getUserInfo(userEmail);
  return userInfo && userInfo.role === CONFIG.ROLES.DEPT_MANAGER;
}

/**
 * Check if user is Site Manager
 */
function isSiteManager(email = null) {
  const userEmail = email || getCurrentUserEmail();
  const userInfo = getUserInfo(userEmail);
  return userInfo && userInfo.role === CONFIG.ROLES.SITE_MANAGER;
}

/**
 * Check if user is Employee
 */
function isEmployee(email = null) {
  const userEmail = email || getCurrentUserEmail();
  const userInfo = getUserInfo(userEmail);
  return userInfo && userInfo.role === CONFIG.ROLES.EMPLOYEE;
}

/**
 * Check if user can view employee
 */
function canViewEmployee(employeeId) {
  const userEmail = getCurrentUserEmail();
  const userInfo = getUserInfo(userEmail);
  
  if (!userInfo) return false;
  
  // HR Manager can view all
  if (userInfo.role === CONFIG.ROLES.HR_MANAGER) return true;
  
  // System Owner can view all
  if (userInfo.role === CONFIG.ROLES.SYSTEM_OWNER) return true;
  
  // Department Manager can view their department
  if (userInfo.role === CONFIG.ROLES.DEPT_MANAGER) {
    const employee = getEmployeeById(employeeId);
    return employee && employee.Department === userInfo.department;
  }
  
  // Site Manager can view their location
  if (userInfo.role === CONFIG.ROLES.SITE_MANAGER) {
    const employee = getEmployeeById(employeeId);
    return employee && employee['Duty Station'] === userInfo.location;
  }
  
  // Employee can view only themselves
  if (userInfo.role === CONFIG.ROLES.EMPLOYEE) {
    const employee = getEmployeeById(employeeId);
    return employee && employee.Email === userEmail;
  }
  
  return false;
}

/**
 * Check if user can edit employee
 */
function canEditEmployee(employeeId) {
  const userEmail = getCurrentUserEmail();
  const userInfo = getUserInfo(userEmail);
  
  if (!userInfo) return false;
  
  // Only HR Manager can edit employees
  return userInfo.role === CONFIG.ROLES.HR_MANAGER;
}

/**
 * Check if user can approve request
 */
function canApproveRequest(requestStatus, requestDepartment = null) {
  const userEmail = getCurrentUserEmail();
  const userInfo = getUserInfo(userEmail);
  
  if (!userInfo) return false;
  
  // HR Manager can approve at HR stage
  if (userInfo.role === CONFIG.ROLES.HR_MANAGER) {
    return [CONFIG.APPROVAL_STATUS.PENDING, CONFIG.APPROVAL_STATUS.HR_REVIEW].includes(requestStatus);
  }
  
  // Department Manager can approve at Dept stage (only for their department)
  if (userInfo.role === CONFIG.ROLES.DEPT_MANAGER) {
    if (requestDepartment && requestDepartment !== userInfo.department) return false;
    return requestStatus === CONFIG.APPROVAL_STATUS.HR_APPROVED;
  }
  
  // Site Manager can approve at Site stage
  if (userInfo.role === CONFIG.ROLES.SITE_MANAGER) {
    return requestStatus === CONFIG.APPROVAL_STATUS.DEPT_APPROVED;
  }
  
  return false;
}

/**
 * Get accessible departments for user
 */
function getAccessibleDepartments() {
  const userEmail = getCurrentUserEmail();
  const userInfo = getUserInfo(userEmail);
  
  if (!userInfo) return [];
  
  // HR Manager can access all departments
  if (userInfo.role === CONFIG.ROLES.HR_MANAGER) {
    return getAllDepartments();
  }
  
  // Department Manager can access only their department
  if (userInfo.role === CONFIG.ROLES.DEPT_MANAGER) {
    return [userInfo.department];
  }
  
  // Site Manager can access departments in their location
  if (userInfo.role === CONFIG.ROLES.SITE_MANAGER) {
    return getDepartmentsByLocation(userInfo.location);
  }
  
  return [];
}

/**
 * Get all departments
 */
function getAllDepartments() {
  try {
    const sheet = getSheet(CONFIG.MAIN_EMPLOYEE_SHEET);
    const data = sheetToObjects(sheet);
    const departments = [...new Set(data.map(emp => emp.Department).filter(d => d))];
    return departments.sort();
  } catch (error) {
    logError(error, 'getAllDepartments');
    return [];
  }
}

/**
 * Get departments by location
 */
function getDepartmentsByLocation(location) {
  try {
    const sheet = getSheet(CONFIG.MAIN_EMPLOYEE_SHEET);
    const data = sheetToObjects(sheet);
    const departments = [...new Set(
      data
        .filter(emp => emp['Duty Station'] === location)
        .map(emp => emp.Department)
        .filter(d => d)
    )];
    return departments.sort();
  } catch (error) {
    logError(error, 'getDepartmentsByLocation');
    return [];
  }
}

/**
 * Get employee by ID (helper function)
 */
function getEmployeeById(employeeId) {
  try {
    const sheet = getSheet(CONFIG.MAIN_EMPLOYEE_SHEET);
    const idCol = getColumnIndex(sheet, 'Employee ID');
    if (idCol === 0) return null;
    
    return getRowById(sheet, idCol, employeeId);
  } catch (error) {
    logError(error, 'getEmployeeById');
    return null;
  }
}
