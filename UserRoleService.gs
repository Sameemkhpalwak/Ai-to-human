/**
 * User and Role Management Service
 * Handles user creation, role assignment, and permissions
 */

/**
 * Create new user
 */
function createUser(userData) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    // Validate required fields
    if (!userData.email || !isValidEmail(userData.email)) {
      return errorResponse('Valid email is required');
    }
    
    if (!userData.fullName) {
      return errorResponse('Full name is required');
    }
    
    if (!userData.role) {
      return errorResponse('Role is required');
    }
    
    // Validate role
    const validRoles = Object.values(CONFIG.ROLES);
    if (!validRoles.includes(userData.role)) {
      return errorResponse('Invalid role');
    }
    
    const sheet = getSheet(CONFIG.USER_ROLE_SHEET);
    
    // Check if user already exists
    const emailCol = getColumnIndex(sheet, 'Email');
    if (emailCol > 0) {
      const existingRow = findRowByValue(sheet, emailCol, userData.email);
      if (existingRow > 0) {
        return errorResponse('User with this email already exists');
      }
    }
    
    // Generate User ID
    const userId = generateUniqueId('USR');
    
    // Prepare user data
    const user = {
      'User ID': userId,
      'Email': userData.email,
      'Full Name': sanitizeInput(userData.fullName),
      'Role': userData.role,
      'Department': userData.department || '',
      'Location': userData.location || '',
      'Status': 'Active',
      'Created By': getCurrentUserEmail(),
      'Created At': new Date(),
      'Last Login': ''
    };
    
    // Append to sheet
    appendRowToSheet(sheet, user);
    
    // Send invitation email
    sendUserInvitationEmail(userData.email, userData.fullName, userData.role);
    
    // Log audit
    logAudit(
      getCurrentUserEmail(),
      CONFIG.AUDIT_ACTIONS.CREATE_USER,
      'User',
      userId,
      `Created user: ${userData.fullName} (${userData.role})`
    );
    
    return successResponse(user, 'User created successfully');
    
  } catch (error) {
    logError(error, 'createUser');
    return errorResponse('Failed to create user', error.message);
  }
}

/**
 * Get all users
 */
function getUsers(filters = {}) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER, CONFIG.ROLES.SYSTEM_OWNER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const sheet = getSheet(CONFIG.USER_ROLE_SHEET);
    let users = sheetToObjects(sheet);
    
    // Apply filters
    if (filters.role) {
      users = users.filter(u => u.Role === filters.role);
    }
    
    if (filters.department) {
      users = users.filter(u => u.Department === filters.department);
    }
    
    if (filters.location) {
      users = users.filter(u => u.Location === filters.location);
    }
    
    if (filters.status) {
      users = users.filter(u => u.Status === filters.status);
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      users = users.filter(u => 
        (u['Full Name'] && u['Full Name'].toLowerCase().includes(searchLower)) ||
        (u.Email && u.Email.toLowerCase().includes(searchLower))
      );
    }
    
    // Sort by creation date descending
    users.sort((a, b) => new Date(b['Created At']) - new Date(a['Created At']));
    
    // Pagination
    const page = filters.page || 1;
    const pageSize = filters.pageSize || CONFIG.DEFAULT_PAGE_SIZE;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    
    const paginatedUsers = users.slice(startIndex, endIndex);
    
    return successResponse({
      users: paginatedUsers,
      total: users.length,
      page: page,
      pageSize: pageSize,
      totalPages: Math.ceil(users.length / pageSize)
    });
    
  } catch (error) {
    logError(error, 'getUsers');
    return errorResponse('Failed to retrieve users', error.message);
  }
}

/**
 * Update user
 */
function updateUser(userId, userData) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const sheet = getSheet(CONFIG.USER_ROLE_SHEET);
    const idCol = getColumnIndex(sheet, 'User ID');
    
    if (idCol === 0) {
      return errorResponse('User ID column not found');
    }
    
    // Check if user exists
    const existingUser = getRowById(sheet, idCol, userId);
    if (!existingUser) {
      return errorResponse('User not found');
    }
    
    // Prepare update data
    const updateData = {};
    
    if (userData.fullName) {
      updateData['Full Name'] = sanitizeInput(userData.fullName);
    }
    
    if (userData.role) {
      const validRoles = Object.values(CONFIG.ROLES);
      if (!validRoles.includes(userData.role)) {
        return errorResponse('Invalid role');
      }
      updateData.Role = userData.role;
    }
    
    if (userData.department !== undefined) {
      updateData.Department = userData.department;
    }
    
    if (userData.location !== undefined) {
      updateData.Location = userData.location;
    }
    
    if (userData.status) {
      updateData.Status = userData.status;
    }
    
    // Update row
    const updated = updateRowById(sheet, idCol, userId, updateData);
    
    if (!updated) {
      return errorResponse('Failed to update user');
    }
    
    // Log audit
    logAudit(
      getCurrentUserEmail(),
      CONFIG.AUDIT_ACTIONS.UPDATE_USER,
      'User',
      userId,
      `Updated user: ${existingUser['Full Name']}`
    );
    
    return successResponse(updateData, 'User updated successfully');
    
  } catch (error) {
    logError(error, 'updateUser');
    return errorResponse('Failed to update user', error.message);
  }
}

/**
 * Deactivate user
 */
function deactivateUser(userId) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const result = updateUser(userId, { status: 'Inactive' });
    
    if (result.success) {
      logAudit(
        getCurrentUserEmail(),
        CONFIG.AUDIT_ACTIONS.DELETE_USER,
        'User',
        userId,
        'Deactivated user'
      );
    }
    
    return result;
    
  } catch (error) {
    logError(error, 'deactivateUser');
    return errorResponse('Failed to deactivate user', error.message);
  }
}

/**
 * Get user statistics
 */
function getUserStatistics() {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER, CONFIG.ROLES.SYSTEM_OWNER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const sheet = getSheet(CONFIG.USER_ROLE_SHEET);
    const users = sheetToObjects(sheet);
    
    const stats = {
      total: users.length,
      active: users.filter(u => u.Status === 'Active').length,
      inactive: users.filter(u => u.Status === 'Inactive').length,
      byRole: {},
      byDepartment: {},
      byLocation: {},
      recentLogins: []
    };
    
    users.forEach(user => {
      // By role
      stats.byRole[user.Role] = (stats.byRole[user.Role] || 0) + 1;
      
      // By department
      if (user.Department) {
        stats.byDepartment[user.Department] = (stats.byDepartment[user.Department] || 0) + 1;
      }
      
      // By location
      if (user.Location) {
        stats.byLocation[user.Location] = (stats.byLocation[user.Location] || 0) + 1;
      }
    });
    
    // Recent logins (last 10)
    stats.recentLogins = users
      .filter(u => u['Last Login'])
      .sort((a, b) => new Date(b['Last Login']) - new Date(a['Last Login']))
      .slice(0, 10)
      .map(u => ({
        email: u.Email,
        fullName: u['Full Name'],
        role: u.Role,
        lastLogin: u['Last Login'],
        relativeTime: getRelativeTime(u['Last Login'])
      }));
    
    return successResponse(stats);
    
  } catch (error) {
    logError(error, 'getUserStatistics');
    return errorResponse('Failed to retrieve user statistics', error.message);
  }
}

/**
 * Get available roles
 */
function getAvailableRoles() {
  return successResponse({
    roles: [
      { value: CONFIG.ROLES.HR_MANAGER, label: 'HR Manager', description: 'Full system access and operational authority' },
      { value: CONFIG.ROLES.DEPT_MANAGER, label: 'Department Manager', description: 'Department-level approval and management' },
      { value: CONFIG.ROLES.SITE_MANAGER, label: 'Site Manager', description: 'Final approval authority for site operations' },
      { value: CONFIG.ROLES.EMPLOYEE, label: 'Employee', description: 'Self-service access for personal requests' }
    ]
  });
}
