/**
 * Approval Workflow Module
 * Handles the strict 3-stage approval workflow: HR → Department Manager → Site Manager
 */

/**
 * Process approval decision
 * @param {string} requestType - 'leave' or 'transfer'
 * @param {string} requestId - Request ID
 * @param {string} decision - 'approve' or 'reject'
 * @param {string} comments - Approver comments
 */
function processApproval(requestType, requestId, decision, comments = '') {
  try {
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (!userInfo) {
      return errorResponse('User not authenticated');
    }
    
    // Get request data
    const sheetName = requestType === 'leave' ? CONFIG.LEAVE_SHEET : CONFIG.TRANSFER_SHEET;
    const sheet = getSheet(sheetName);
    const idCol = getColumnIndex(sheet, 'Request ID');
    
    if (idCol === 0) {
      return errorResponse('Request ID column not found');
    }
    
    const request = getRowById(sheet, idCol, requestId);
    
    if (!request) {
      return errorResponse('Request not found');
    }
    
    // Check if user can approve at current stage
    if (!canApproveRequest(request.Status, request.Department || request['Current Department'])) {
      return errorResponse('You do not have permission to approve at this stage');
    }
    
    // Determine approval stage and update accordingly
    const updateData = {};
    let newStatus = request.Status;
    let workflowComplete = false;
    let finalDecision = '';
    
    if (userInfo.role === CONFIG.ROLES.HR_MANAGER) {
      // HR Stage
      updateData['HR Decision'] = decision === 'approve' ? 'Approved' : 'Rejected';
      updateData['HR Comments'] = sanitizeInput(comments);
      updateData['HR Date'] = new Date();
      
      if (decision === 'approve') {
        newStatus = CONFIG.APPROVAL_STATUS.HR_APPROVED;
      } else {
        newStatus = CONFIG.APPROVAL_STATUS.HR_REJECTED;
        workflowComplete = true;
        finalDecision = 'Rejected';
      }
      
    } else if (userInfo.role === CONFIG.ROLES.DEPT_MANAGER) {
      // Department Manager Stage
      if (request.Status !== CONFIG.APPROVAL_STATUS.HR_APPROVED) {
        return errorResponse('Request must be approved by HR first');
      }
      
      updateData['Dept Manager Decision'] = decision === 'approve' ? 'Approved' : 'Rejected';
      updateData['Dept Manager Comments'] = sanitizeInput(comments);
      updateData['Dept Manager Date'] = new Date();
      
      if (decision === 'approve') {
        newStatus = CONFIG.APPROVAL_STATUS.DEPT_APPROVED;
      } else {
        newStatus = CONFIG.APPROVAL_STATUS.DEPT_REJECTED;
        workflowComplete = true;
        finalDecision = 'Rejected';
      }
      
    } else if (userInfo.role === CONFIG.ROLES.SITE_MANAGER) {
      // Site Manager Stage
      if (request.Status !== CONFIG.APPROVAL_STATUS.DEPT_APPROVED) {
        return errorResponse('Request must be approved by Department Manager first');
      }
      
      updateData['Site Manager Decision'] = decision === 'approve' ? 'Approved' : 'Rejected';
      updateData['Site Manager Comments'] = sanitizeInput(comments);
      updateData['Site Manager Date'] = new Date();
      
      if (decision === 'approve') {
        newStatus = CONFIG.APPROVAL_STATUS.SITE_APPROVED;
        workflowComplete = true;
        finalDecision = 'Approved';
      } else {
        newStatus = CONFIG.APPROVAL_STATUS.SITE_REJECTED;
        workflowComplete = true;
        finalDecision = 'Rejected';
      }
    }
    
    updateData.Status = newStatus;
    
    if (workflowComplete) {
      updateData['Final Decision Date'] = new Date();
    }
    
    // Update request
    const updated = updateRowById(sheet, idCol, requestId, updateData);
    
    if (!updated) {
      return errorResponse('Failed to update request');
    }
    
    // Send email notifications
    sendApprovalNotifications(requestType, requestId, request, userInfo, decision, comments, newStatus, workflowComplete, finalDecision);
    
    // Log audit
    const action = requestType === 'leave' ? 
      (decision === 'approve' ? CONFIG.AUDIT_ACTIONS.APPROVE_LEAVE : CONFIG.AUDIT_ACTIONS.REJECT_LEAVE) :
      (decision === 'approve' ? CONFIG.AUDIT_ACTIONS.APPROVE_TRANSFER : CONFIG.AUDIT_ACTIONS.REJECT_TRANSFER);
    
    logAudit(
      userEmail,
      action,
      requestType === 'leave' ? 'Leave Request' : 'Transfer Request',
      requestId,
      `${userInfo.role} ${decision}d request`
    );
    
    return successResponse({
      requestId: requestId,
      newStatus: newStatus,
      workflowComplete: workflowComplete,
      finalDecision: finalDecision
    }, `Request ${decision}d successfully`);
    
  } catch (error) {
    logError(error, 'processApproval');
    return errorResponse('Failed to process approval', error.message);
  }
}

/**
 * Send approval notifications
 */
function sendApprovalNotifications(requestType, requestId, request, approver, decision, comments, newStatus, workflowComplete, finalDecision) {
  try {
    const employeeEmail = request['Created By'] || request.Email;
    const employeeName = request['Employee Name'];
    const requestTypeLabel = requestType === 'leave' ? 'Leave' : 'Transfer';
    
    // Notification to employee
    let employeeSubject = '';
    let employeeBody = '';
    
    if (workflowComplete) {
      // Final decision notification
      employeeSubject = `${requestTypeLabel} Request ${finalDecision} - ${requestId}`;
      employeeBody = `
        <h2>${requestTypeLabel} Request ${finalDecision}</h2>
        <p>Dear ${employeeName},</p>
        <p>Your ${requestTypeLabel.toLowerCase()} request (ID: ${requestId}) has been <strong>${finalDecision.toLowerCase()}</strong>.</p>
        <h3>Request Details:</h3>
        <ul>
          ${requestType === 'leave' ? `
            <li><strong>Leave Type:</strong> ${request['Leave Type']}</li>
            <li><strong>Start Date:</strong> ${formatDate(request['Start Date'])}</li>
            <li><strong>End Date:</strong> ${formatDate(request['End Date'])}</li>
          ` : `
            <li><strong>Transfer Type:</strong> ${request['Transfer Type']}</li>
            <li><strong>From:</strong> ${request['Current Department']} - ${request['Current Duty Station']}</li>
            <li><strong>To:</strong> ${request['Requested Department']} - ${request['Requested Duty Station']}</li>
          `}
        </ul>
        <h3>Approval History:</h3>
        <ul>
          <li><strong>HR:</strong> ${request['HR Decision']} ${request['HR Comments'] ? '- ' + request['HR Comments'] : ''}</li>
          ${request['Dept Manager Decision'] ? `<li><strong>Department Manager:</strong> ${request['Dept Manager Decision']} ${request['Dept Manager Comments'] ? '- ' + request['Dept Manager Comments'] : ''}</li>` : ''}
          ${request['Site Manager Decision'] ? `<li><strong>Site Manager:</strong> ${request['Site Manager Decision']} ${request['Site Manager Comments'] ? '- ' + request['Site Manager Comments'] : ''}</li>` : ''}
        </ul>
        <p>If you have any questions, please contact HR.</p>
        <p>Best regards,<br>HR Department</p>
      `;
    } else {
      // Intermediate stage notification
      employeeSubject = `${requestTypeLabel} Request Update - ${requestId}`;
      employeeBody = `
        <h2>${requestTypeLabel} Request Update</h2>
        <p>Dear ${employeeName},</p>
        <p>Your ${requestTypeLabel.toLowerCase()} request (ID: ${requestId}) has been reviewed by ${approver.role}.</p>
        <p><strong>Decision:</strong> ${decision === 'approve' ? 'Approved' : 'Rejected'}</p>
        ${comments ? `<p><strong>Comments:</strong> ${comments}</p>` : ''}
        ${decision === 'approve' ? `<p>Your request is now forwarded to the next approver.</p>` : `<p>Your request has been rejected and the workflow is complete.</p>`}
        <p>Best regards,<br>HR Department</p>
      `;
    }
    
    sendEmail(employeeEmail, employeeSubject, employeeBody);
    
    // Notification to HR (always)
    if (approver.role !== CONFIG.ROLES.HR_MANAGER) {
      const hrSubject = `${requestTypeLabel} Request ${decision === 'approve' ? 'Approved' : 'Rejected'} by ${approver.role} - ${requestId}`;
      const hrBody = `
        <h2>${requestTypeLabel} Request Update</h2>
        <p>${approver.role} has ${decision}d a ${requestTypeLabel.toLowerCase()} request.</p>
        <p><strong>Request ID:</strong> ${requestId}</p>
        <p><strong>Employee:</strong> ${employeeName}</p>
        <p><strong>Decision:</strong> ${decision === 'approve' ? 'Approved' : 'Rejected'}</p>
        ${comments ? `<p><strong>Comments:</strong> ${comments}</p>` : ''}
        <p><strong>Status:</strong> ${newStatus}</p>
        ${workflowComplete ? `<p><strong>Final Decision:</strong> ${finalDecision}</p>` : ''}
      `;
      sendEmail(CONFIG.HR_EMAIL, hrSubject, hrBody);
    }
    
    // Notification to next approver (if workflow continues)
    if (!workflowComplete && decision === 'approve') {
      let nextApproverEmail = '';
      let nextApproverRole = '';
      
      if (newStatus === CONFIG.APPROVAL_STATUS.HR_APPROVED) {
        // Find Department Manager
        nextApproverRole = 'Department Manager';
        nextApproverEmail = getDepartmentManagerEmail(request.Department || request['Current Department']);
      } else if (newStatus === CONFIG.APPROVAL_STATUS.DEPT_APPROVED) {
        // Find Site Manager
        nextApproverRole = 'Site Manager';
        nextApproverEmail = getSiteManagerEmail(request['Duty Station'] || request['Current Duty Station']);
      }
      
      if (nextApproverEmail) {
        const nextSubject = `New ${requestTypeLabel} Request for Your Approval - ${requestId}`;
        const nextBody = `
          <h2>New ${requestTypeLabel} Request for Your Approval</h2>
          <p>Dear ${nextApproverRole},</p>
          <p>A ${requestTypeLabel.toLowerCase()} request has been forwarded to you for approval.</p>
          <p><strong>Request ID:</strong> ${requestId}</p>
          <p><strong>Employee:</strong> ${employeeName}</p>
          <h3>Request Details:</h3>
          <ul>
            ${requestType === 'leave' ? `
              <li><strong>Leave Type:</strong> ${request['Leave Type']}</li>
              <li><strong>Start Date:</strong> ${formatDate(request['Start Date'])}</li>
              <li><strong>End Date:</strong> ${formatDate(request['End Date'])}</li>
              <li><strong>Reason:</strong> ${request.Reason}</li>
            ` : `
              <li><strong>Transfer Type:</strong> ${request['Transfer Type']}</li>
              <li><strong>From:</strong> ${request['Current Department']} - ${request['Current Duty Station']}</li>
              <li><strong>To:</strong> ${request['Requested Department']} - ${request['Requested Duty Station']}</li>
              <li><strong>Reason:</strong> ${request.Reason}</li>
            `}
          </ul>
          <p><strong>Previous Approvals:</strong></p>
          <ul>
            <li><strong>HR:</strong> ${request['HR Decision']} ${request['HR Comments'] ? '- ' + request['HR Comments'] : ''}</li>
            ${request['Dept Manager Decision'] ? `<li><strong>Department Manager:</strong> ${request['Dept Manager Decision']}</li>` : ''}
          </ul>
          <p>Please log in to the system to review and approve/reject this request.</p>
          <p>Best regards,<br>HR System</p>
        `;
        sendEmail(nextApproverEmail, nextSubject, nextBody);
      }
    }
    
  } catch (error) {
    logError(error, 'sendApprovalNotifications');
  }
}

/**
 * Get Department Manager email
 */
function getDepartmentManagerEmail(department) {
  try {
    const sheet = getSheet(CONFIG.USER_ROLE_SHEET);
    const data = sheetToObjects(sheet);
    const manager = data.find(u => 
      u.Role === CONFIG.ROLES.DEPT_MANAGER && 
      u.Department === department && 
      u.Status === 'Active'
    );
    return manager ? manager.Email : CONFIG.HR_EMAIL;
  } catch (error) {
    logError(error, 'getDepartmentManagerEmail');
    return CONFIG.HR_EMAIL;
  }
}

/**
 * Get Site Manager email
 */
function getSiteManagerEmail(location) {
  try {
    const sheet = getSheet(CONFIG.USER_ROLE_SHEET);
    const data = sheetToObjects(sheet);
    const manager = data.find(u => 
      u.Role === CONFIG.ROLES.SITE_MANAGER && 
      u.Location === location && 
      u.Status === 'Active'
    );
    return manager ? manager.Email : CONFIG.HR_EMAIL;
  } catch (error) {
    logError(error, 'getSiteManagerEmail');
    return CONFIG.HR_EMAIL;
  }
}

/**
 * Get pending approvals for current user
 */
function getPendingApprovals(requestType = 'all') {
  try {
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (!userInfo) {
      return errorResponse('User not authenticated');
    }
    
    const pendingRequests = [];
    
    // Determine which statuses the user can approve
    let approvalStatuses = [];
    
    if (userInfo.role === CONFIG.ROLES.HR_MANAGER) {
      approvalStatuses = [CONFIG.APPROVAL_STATUS.PENDING, CONFIG.APPROVAL_STATUS.HR_REVIEW];
    } else if (userInfo.role === CONFIG.ROLES.DEPT_MANAGER) {
      approvalStatuses = [CONFIG.APPROVAL_STATUS.HR_APPROVED];
    } else if (userInfo.role === CONFIG.ROLES.SITE_MANAGER) {
      approvalStatuses = [CONFIG.APPROVAL_STATUS.DEPT_APPROVED];
    } else {
      return successResponse({ requests: [] });
    }
    
    // Get leave requests
    if (requestType === 'all' || requestType === 'leave') {
      const leaveSheet = getSheet(CONFIG.LEAVE_SHEET);
      const leaveRequests = sheetToObjects(leaveSheet);
      
      leaveRequests.forEach(req => {
        if (approvalStatuses.includes(req.Status)) {
          // For Department Manager, check department match
          if (userInfo.role === CONFIG.ROLES.DEPT_MANAGER && req.Department !== userInfo.department) {
            return;
          }
          
          pendingRequests.push({
            ...req,
            requestType: 'leave'
          });
        }
      });
    }
    
    // Get transfer requests
    if (requestType === 'all' || requestType === 'transfer') {
      const transferSheet = getSheet(CONFIG.TRANSFER_SHEET);
      const transferRequests = sheetToObjects(transferSheet);
      
      transferRequests.forEach(req => {
        if (approvalStatuses.includes(req.Status)) {
          // For Department Manager, check department match
          if (userInfo.role === CONFIG.ROLES.DEPT_MANAGER && req['Current Department'] !== userInfo.department) {
            return;
          }
          
          pendingRequests.push({
            ...req,
            requestType: 'transfer'
          });
        }
      });
    }
    
    // Sort by submission date
    pendingRequests.sort((a, b) => new Date(a['Submitted Date']) - new Date(b['Submitted Date']));
    
    return successResponse({
      requests: pendingRequests,
      count: pendingRequests.length
    });
    
  } catch (error) {
    logError(error, 'getPendingApprovals');
    return errorResponse('Failed to retrieve pending approvals', error.message);
  }
}
