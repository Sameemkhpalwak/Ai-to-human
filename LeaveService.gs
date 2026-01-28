/**
 * Leave Service Module
 * Handles leave management with hourly leave support
 */

/**
 * Create leave request
 */
function createLeaveRequest(leaveData) {
  try {
    const userEmail = getCurrentUserEmail();
    
    // Validate required fields
    if (!leaveData['Leave Type']) {
      return errorResponse('Leave type is required');
    }
    
    if (!leaveData['Start Date']) {
      return errorResponse('Start date is required');
    }
    
    // For hourly leave, validate time fields
    if (leaveData['Leave Type'] === CONFIG.LEAVE_TYPES.HOURLY) {
      if (!leaveData['From Time'] || !leaveData['To Time']) {
        return errorResponse('From Time and To Time are required for hourly leave');
      }
      
      // Calculate hours
      const hours = calculateHours(leaveData['From Time'], leaveData['To Time']);
      if (hours <= 0) {
        return errorResponse('Invalid time range');
      }
      
      leaveData['Total Hours'] = hours;
      leaveData['Total Days'] = 0;
      leaveData['End Date'] = leaveData['Start Date']; // Same day for hourly leave
      
    } else {
      // For other leave types, validate end date
      if (!leaveData['End Date']) {
        return errorResponse('End date is required');
      }
      
      // Calculate days
      const days = calculateBusinessDays(leaveData['Start Date'], leaveData['End Date']);
      if (days <= 0) {
        return errorResponse('Invalid date range');
      }
      
      leaveData['Total Days'] = days;
      leaveData['Total Hours'] = 0;
      leaveData['From Time'] = '';
      leaveData['To Time'] = '';
    }
    
    // Get employee information
    let employeeInfo = null;
    
    if (leaveData['Employee ID']) {
      // Request by authenticated employee
      employeeInfo = getEmployeeById(leaveData['Employee ID']);
      if (!employeeInfo) {
        return errorResponse('Employee not found');
      }
    } else if (userEmail) {
      // Auto-fill from authenticated user
      const userInfo = getUserInfo(userEmail);
      if (userInfo && userInfo.role === CONFIG.ROLES.EMPLOYEE) {
        const sheet = getSheet(CONFIG.MAIN_EMPLOYEE_SHEET);
        const data = sheetToObjects(sheet);
        employeeInfo = data.find(emp => emp.Email === userEmail);
      }
    }
    
    // If employee info found, auto-fill
    if (employeeInfo) {
      leaveData['Employee ID'] = employeeInfo['Employee ID'];
      leaveData['Employee Name'] = employeeInfo['Employee Name'];
      leaveData['Department'] = employeeInfo.Department;
    } else {
      // Public request - validate required fields
      if (!leaveData['Employee Name']) {
        return errorResponse('Employee name is required');
      }
      if (!leaveData['Employee ID']) {
        leaveData['Employee ID'] = 'PUBLIC_' + generateUniqueId('EMP');
      }
    }
    
    const sheet = getSheet(CONFIG.LEAVE_SHEET);
    
    // Generate Request ID
    const requestId = generateUniqueId('LVE');
    
    // Prepare leave request data
    const requestData = {
      'Request ID': requestId,
      'Employee ID': leaveData['Employee ID'],
      'Employee Name': leaveData['Employee Name'],
      'Department': leaveData['Department'] || '',
      'Leave Type': leaveData['Leave Type'],
      'Start Date': leaveData['Start Date'],
      'End Date': leaveData['End Date'],
      'From Time': leaveData['From Time'] || '',
      'To Time': leaveData['To Time'] || '',
      'Total Hours': leaveData['Total Hours'] || 0,
      'Total Days': leaveData['Total Days'] || 0,
      'Reason': sanitizeInput(leaveData['Reason'] || ''),
      'Status': CONFIG.APPROVAL_STATUS.PENDING,
      'HR Decision': '',
      'HR Comments': '',
      'HR Date': '',
      'Dept Manager Decision': '',
      'Dept Manager Comments': '',
      'Dept Manager Date': '',
      'Site Manager Decision': '',
      'Site Manager Comments': '',
      'Site Manager Date': '',
      'Submitted Date': new Date(),
      'Final Decision Date': '',
      'Created By': userEmail || leaveData.Email || '',
      'Created At': new Date()
    };
    
    // Append to sheet
    appendRowToSheet(sheet, requestData);
    
    // Send email notifications
    sendRequestSubmissionEmail('leave', requestId, requestData);
    
    // Log audit
    logAudit(
      userEmail || 'PUBLIC',
      CONFIG.AUDIT_ACTIONS.CREATE_LEAVE_REQUEST,
      'Leave Request',
      requestId,
      `Created ${leaveData['Leave Type']} leave request`
    );
    
    return successResponse({
      requestId: requestId,
      status: CONFIG.APPROVAL_STATUS.PENDING
    }, 'Leave request submitted successfully');
    
  } catch (error) {
    logError(error, 'createLeaveRequest');
    return errorResponse('Failed to create leave request', error.message);
  }
}

/**
 * Get leave requests with filters
 */
function getLeaveRequests(filters = {}) {
  try {
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (!userInfo) {
      return errorResponse('User not authenticated');
    }
    
    const sheet = getSheet(CONFIG.LEAVE_SHEET);
    let requests = sheetToObjects(sheet);
    
    // Apply role-based filtering
    if (userInfo.role === CONFIG.ROLES.EMPLOYEE) {
      requests = requests.filter(req => req['Created By'] === userEmail);
    } else if (userInfo.role === CONFIG.ROLES.DEPT_MANAGER) {
      requests = requests.filter(req => req.Department === userInfo.department);
    }
    // HR and Site Manager can see all
    
    // Apply additional filters
    if (filters.status) {
      requests = requests.filter(req => req.Status === filters.status);
    }
    
    if (filters.leaveType) {
      requests = requests.filter(req => req['Leave Type'] === filters.leaveType);
    }
    
    if (filters.department) {
      requests = requests.filter(req => req.Department === filters.department);
    }
    
    if (filters.employeeId) {
      requests = requests.filter(req => req['Employee ID'] === filters.employeeId);
    }
    
    if (filters.startDate) {
      const startDate = new Date(filters.startDate);
      requests = requests.filter(req => new Date(req['Start Date']) >= startDate);
    }
    
    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      requests = requests.filter(req => new Date(req['End Date']) <= endDate);
    }
    
    // Sort by submission date descending
    requests.sort((a, b) => new Date(b['Submitted Date']) - new Date(a['Submitted Date']));
    
    // Pagination
    const page = filters.page || 1;
    const pageSize = filters.pageSize || CONFIG.DEFAULT_PAGE_SIZE;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    
    const paginatedRequests = requests.slice(startIndex, endIndex);
    
    return successResponse({
      requests: paginatedRequests,
      total: requests.length,
      page: page,
      pageSize: pageSize,
      totalPages: Math.ceil(requests.length / pageSize)
    });
    
  } catch (error) {
    logError(error, 'getLeaveRequests');
    return errorResponse('Failed to retrieve leave requests', error.message);
  }
}

/**
 * Get leave request by ID
 */
function getLeaveRequest(requestId) {
  try {
    const sheet = getSheet(CONFIG.LEAVE_SHEET);
    const idCol = getColumnIndex(sheet, 'Request ID');
    
    if (idCol === 0) {
      return errorResponse('Request ID column not found');
    }
    
    const request = getRowById(sheet, idCol, requestId);
    
    if (!request) {
      return errorResponse('Leave request not found');
    }
    
    // Check permissions
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (userInfo) {
      if (userInfo.role === CONFIG.ROLES.EMPLOYEE && request['Created By'] !== userEmail) {
        return errorResponse('Insufficient permissions');
      }
      
      if (userInfo.role === CONFIG.ROLES.DEPT_MANAGER && request.Department !== userInfo.department) {
        return errorResponse('Insufficient permissions');
      }
    }
    
    return successResponse(request);
    
  } catch (error) {
    logError(error, 'getLeaveRequest');
    return errorResponse('Failed to retrieve leave request', error.message);
  }
}

/**
 * Track leave request by ID (public access)
 */
function trackLeaveRequest(requestId) {
  try {
    const sheet = getSheet(CONFIG.LEAVE_SHEET);
    const idCol = getColumnIndex(sheet, 'Request ID');
    
    if (idCol === 0) {
      return errorResponse('Request ID column not found');
    }
    
    const request = getRowById(sheet, idCol, requestId);
    
    if (!request) {
      return errorResponse('Leave request not found');
    }
    
    // Return limited information for public tracking
    const trackingInfo = {
      'Request ID': request['Request ID'],
      'Employee Name': request['Employee Name'],
      'Leave Type': request['Leave Type'],
      'Start Date': request['Start Date'],
      'End Date': request['End Date'],
      'Status': request.Status,
      'Submitted Date': request['Submitted Date'],
      'HR Decision': request['HR Decision'],
      'Dept Manager Decision': request['Dept Manager Decision'],
      'Site Manager Decision': request['Site Manager Decision']
    };
    
    return successResponse(trackingInfo);
    
  } catch (error) {
    logError(error, 'trackLeaveRequest');
    return errorResponse('Failed to track leave request', error.message);
  }
}

/**
 * Get leave statistics
 */
function getLeaveStatistics(filters = {}) {
  try {
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (!userInfo) {
      return errorResponse('User not authenticated');
    }
    
    const sheet = getSheet(CONFIG.LEAVE_SHEET);
    let requests = sheetToObjects(sheet);
    
    // Apply role-based filtering
    if (userInfo.role === CONFIG.ROLES.DEPT_MANAGER) {
      requests = requests.filter(req => req.Department === userInfo.department);
    } else if (userInfo.role === CONFIG.ROLES.EMPLOYEE) {
      requests = requests.filter(req => req['Created By'] === userEmail);
    }
    
    // Apply date filter
    if (filters.startDate) {
      const startDate = new Date(filters.startDate);
      requests = requests.filter(req => new Date(req['Submitted Date']) >= startDate);
    }
    
    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      requests = requests.filter(req => new Date(req['Submitted Date']) <= endDate);
    }
    
    const stats = {
      total: requests.length,
      byLeaveType: {},
      byStatus: {},
      byDepartment: {},
      totalDays: 0,
      totalHours: 0,
      approvalRate: 0,
      rejectionRate: 0,
      pendingCount: 0
    };
    
    let approvedCount = 0;
    let rejectedCount = 0;
    
    requests.forEach(req => {
      // By leave type
      stats.byLeaveType[req['Leave Type']] = (stats.byLeaveType[req['Leave Type']] || 0) + 1;
      
      // By status
      stats.byStatus[req.Status] = (stats.byStatus[req.Status] || 0) + 1;
      
      // By department
      if (req.Department) {
        stats.byDepartment[req.Department] = (stats.byDepartment[req.Department] || 0) + 1;
      }
      
      // Total days and hours
      if (req['Total Days']) {
        stats.totalDays += parseFloat(req['Total Days']) || 0;
      }
      if (req['Total Hours']) {
        stats.totalHours += parseFloat(req['Total Hours']) || 0;
      }
      
      // Approval/rejection counts
      if (req.Status === CONFIG.APPROVAL_STATUS.SITE_APPROVED || req.Status === CONFIG.APPROVAL_STATUS.FINAL_APPROVED) {
        approvedCount++;
      } else if (req.Status.includes('Rejected')) {
        rejectedCount++;
      } else if (req.Status.includes('Pending') || req.Status.includes('Review')) {
        stats.pendingCount++;
      }
    });
    
    const completedCount = approvedCount + rejectedCount;
    stats.approvalRate = completedCount > 0 ? Math.round((approvedCount / completedCount) * 100) : 0;
    stats.rejectionRate = completedCount > 0 ? Math.round((rejectedCount / completedCount) * 100) : 0;
    
    return successResponse(stats);
    
  } catch (error) {
    logError(error, 'getLeaveStatistics');
    return errorResponse('Failed to retrieve leave statistics', error.message);
  }
}

/**
 * Cancel leave request
 */
function cancelLeaveRequest(requestId) {
  try {
    const userEmail = getCurrentUserEmail();
    const sheet = getSheet(CONFIG.LEAVE_SHEET);
    const idCol = getColumnIndex(sheet, 'Request ID');
    
    if (idCol === 0) {
      return errorResponse('Request ID column not found');
    }
    
    const request = getRowById(sheet, idCol, requestId);
    
    if (!request) {
      return errorResponse('Leave request not found');
    }
    
    // Check if user can cancel
    if (request['Created By'] !== userEmail && !isHRManager()) {
      return errorResponse('You can only cancel your own requests');
    }
    
    // Check if request can be cancelled
    if (request.Status.includes('Approved') || request.Status.includes('Rejected')) {
      return errorResponse('Cannot cancel a request that has been approved or rejected');
    }
    
    // Update status
    const updateData = {
      'Status': 'Cancelled',
      'Final Decision Date': new Date()
    };
    
    updateRowById(sheet, idCol, requestId, updateData);
    
    logAudit(
      userEmail,
      'Cancel Leave Request',
      'Leave Request',
      requestId,
      'Leave request cancelled'
    );
    
    return successResponse(null, 'Leave request cancelled successfully');
    
  } catch (error) {
    logError(error, 'cancelLeaveRequest');
    return errorResponse('Failed to cancel leave request', error.message);
  }
}
