/**
 * Transfer Service Module
 * Handles transfer and rotation management
 */

/**
 * Create transfer request
 */
function createTransferRequest(transferData) {
  try {
    const userEmail = getCurrentUserEmail();
    
    // Validate required fields
    if (!transferData['Transfer Type']) {
      return errorResponse('Transfer type is required');
    }
    
    // Get employee information
    let employeeInfo = null;
    
    if (transferData['Employee ID']) {
      employeeInfo = getEmployeeById(transferData['Employee ID']);
      if (!employeeInfo) {
        return errorResponse('Employee not found');
      }
    } else if (userEmail) {
      const userInfo = getUserInfo(userEmail);
      if (userInfo && userInfo.role === CONFIG.ROLES.EMPLOYEE) {
        const sheet = getSheet(CONFIG.MAIN_EMPLOYEE_SHEET);
        const data = sheetToObjects(sheet);
        employeeInfo = data.find(emp => emp.Email === userEmail);
      }
    }
    
    // If employee info found, auto-fill current information
    if (employeeInfo) {
      transferData['Employee ID'] = employeeInfo['Employee ID'];
      transferData['Employee Name'] = employeeInfo['Employee Name'];
      transferData['Current Department'] = employeeInfo.Department;
      transferData['Current Duty Station'] = employeeInfo['Duty Station'];
    } else {
      // Public request - validate required fields
      if (!transferData['Employee Name']) {
        return errorResponse('Employee name is required');
      }
      if (!transferData['Employee ID']) {
        transferData['Employee ID'] = 'PUBLIC_' + generateUniqueId('EMP');
      }
    }
    
    // Validate requested fields
    if (!transferData['Requested Department'] && !transferData['Requested Duty Station']) {
      return errorResponse('Requested department or duty station is required');
    }
    
    const sheet = getSheet(CONFIG.TRANSFER_SHEET);
    
    // Generate Request ID
    const requestId = generateUniqueId('TRF');
    
    // Prepare transfer request data
    const requestData = {
      'Request ID': requestId,
      'Employee ID': transferData['Employee ID'],
      'Employee Name': transferData['Employee Name'],
      'Current Department': transferData['Current Department'] || '',
      'Current Duty Station': transferData['Current Duty Station'] || '',
      'Transfer Type': transferData['Transfer Type'],
      'Requested Department': transferData['Requested Department'] || transferData['Current Department'],
      'Requested Duty Station': transferData['Requested Duty Station'] || transferData['Current Duty Station'],
      'Reason': sanitizeInput(transferData['Reason'] || ''),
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
      'Created By': userEmail || transferData.Email || '',
      'Created At': new Date()
    };
    
    // Append to sheet
    appendRowToSheet(sheet, requestData);
    
    // Send email notifications
    sendRequestSubmissionEmail('transfer', requestId, requestData);
    
    // Log audit
    logAudit(
      userEmail || 'PUBLIC',
      CONFIG.AUDIT_ACTIONS.CREATE_TRANSFER_REQUEST,
      'Transfer Request',
      requestId,
      `Created ${transferData['Transfer Type']} transfer request`
    );
    
    return successResponse({
      requestId: requestId,
      status: CONFIG.APPROVAL_STATUS.PENDING
    }, 'Transfer request submitted successfully');
    
  } catch (error) {
    logError(error, 'createTransferRequest');
    return errorResponse('Failed to create transfer request', error.message);
  }
}

/**
 * Get transfer requests with filters
 */
function getTransferRequests(filters = {}) {
  try {
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (!userInfo) {
      return errorResponse('User not authenticated');
    }
    
    const sheet = getSheet(CONFIG.TRANSFER_SHEET);
    let requests = sheetToObjects(sheet);
    
    // Apply role-based filtering
    if (userInfo.role === CONFIG.ROLES.EMPLOYEE) {
      requests = requests.filter(req => req['Created By'] === userEmail);
    } else if (userInfo.role === CONFIG.ROLES.DEPT_MANAGER) {
      requests = requests.filter(req => req['Current Department'] === userInfo.department);
    }
    
    // Apply additional filters
    if (filters.status) {
      requests = requests.filter(req => req.Status === filters.status);
    }
    
    if (filters.transferType) {
      requests = requests.filter(req => req['Transfer Type'] === filters.transferType);
    }
    
    if (filters.department) {
      requests = requests.filter(req => 
        req['Current Department'] === filters.department || 
        req['Requested Department'] === filters.department
      );
    }
    
    if (filters.employeeId) {
      requests = requests.filter(req => req['Employee ID'] === filters.employeeId);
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
    logError(error, 'getTransferRequests');
    return errorResponse('Failed to retrieve transfer requests', error.message);
  }
}

/**
 * Get transfer request by ID
 */
function getTransferRequest(requestId) {
  try {
    const sheet = getSheet(CONFIG.TRANSFER_SHEET);
    const idCol = getColumnIndex(sheet, 'Request ID');
    
    if (idCol === 0) {
      return errorResponse('Request ID column not found');
    }
    
    const request = getRowById(sheet, idCol, requestId);
    
    if (!request) {
      return errorResponse('Transfer request not found');
    }
    
    // Check permissions
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (userInfo) {
      if (userInfo.role === CONFIG.ROLES.EMPLOYEE && request['Created By'] !== userEmail) {
        return errorResponse('Insufficient permissions');
      }
      
      if (userInfo.role === CONFIG.ROLES.DEPT_MANAGER && request['Current Department'] !== userInfo.department) {
        return errorResponse('Insufficient permissions');
      }
    }
    
    return successResponse(request);
    
  } catch (error) {
    logError(error, 'getTransferRequest');
    return errorResponse('Failed to retrieve transfer request', error.message);
  }
}

/**
 * Track transfer request by ID (public access)
 */
function trackTransferRequest(requestId) {
  try {
    const sheet = getSheet(CONFIG.TRANSFER_SHEET);
    const idCol = getColumnIndex(sheet, 'Request ID');
    
    if (idCol === 0) {
      return errorResponse('Request ID column not found');
    }
    
    const request = getRowById(sheet, idCol, requestId);
    
    if (!request) {
      return errorResponse('Transfer request not found');
    }
    
    // Return limited information for public tracking
    const trackingInfo = {
      'Request ID': request['Request ID'],
      'Employee Name': request['Employee Name'],
      'Transfer Type': request['Transfer Type'],
      'From': `${request['Current Department']} - ${request['Current Duty Station']}`,
      'To': `${request['Requested Department']} - ${request['Requested Duty Station']}`,
      'Status': request.Status,
      'Submitted Date': request['Submitted Date'],
      'HR Decision': request['HR Decision'],
      'Dept Manager Decision': request['Dept Manager Decision'],
      'Site Manager Decision': request['Site Manager Decision']
    };
    
    return successResponse(trackingInfo);
    
  } catch (error) {
    logError(error, 'trackTransferRequest');
    return errorResponse('Failed to track transfer request', error.message);
  }
}

/**
 * Get transfer statistics
 */
function getTransferStatistics(filters = {}) {
  try {
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (!userInfo) {
      return errorResponse('User not authenticated');
    }
    
    const sheet = getSheet(CONFIG.TRANSFER_SHEET);
    let requests = sheetToObjects(sheet);
    
    // Apply role-based filtering
    if (userInfo.role === CONFIG.ROLES.DEPT_MANAGER) {
      requests = requests.filter(req => req['Current Department'] === userInfo.department);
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
      byTransferType: {},
      byStatus: {},
      byDepartment: {},
      approvalRate: 0,
      rejectionRate: 0,
      pendingCount: 0
    };
    
    let approvedCount = 0;
    let rejectedCount = 0;
    
    requests.forEach(req => {
      // By transfer type
      stats.byTransferType[req['Transfer Type']] = (stats.byTransferType[req['Transfer Type']] || 0) + 1;
      
      // By status
      stats.byStatus[req.Status] = (stats.byStatus[req.Status] || 0) + 1;
      
      // By department
      if (req['Current Department']) {
        stats.byDepartment[req['Current Department']] = (stats.byDepartment[req['Current Department']] || 0) + 1;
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
    logError(error, 'getTransferStatistics');
    return errorResponse('Failed to retrieve transfer statistics', error.message);
  }
}

/**
 * Cancel transfer request
 */
function cancelTransferRequest(requestId) {
  try {
    const userEmail = getCurrentUserEmail();
    const sheet = getSheet(CONFIG.TRANSFER_SHEET);
    const idCol = getColumnIndex(sheet, 'Request ID');
    
    if (idCol === 0) {
      return errorResponse('Request ID column not found');
    }
    
    const request = getRowById(sheet, idCol, requestId);
    
    if (!request) {
      return errorResponse('Transfer request not found');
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
      'Cancel Transfer Request',
      'Transfer Request',
      requestId,
      'Transfer request cancelled'
    );
    
    return successResponse(null, 'Transfer request cancelled successfully');
    
  } catch (error) {
    logError(error, 'cancelTransferRequest');
    return errorResponse('Failed to cancel transfer request', error.message);
  }
}
