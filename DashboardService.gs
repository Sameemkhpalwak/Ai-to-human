/**
 * Dashboard Service Module
 * Handles analytics, reports, and dashboard data
 */

/**
 * Get dashboard overview
 */
function getDashboardOverview() {
  try {
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (!userInfo) {
      return errorResponse('User not authenticated');
    }
    
    const overview = {
      employee: {},
      leave: {},
      transfer: {},
      pending: {},
      recent: {}
    };
    
    // Employee statistics
    const empStats = getEmployeeStatistics();
    if (empStats.success) {
      overview.employee = empStats.data;
    }
    
    // Leave statistics
    const leaveStats = getLeaveStatistics();
    if (leaveStats.success) {
      overview.leave = leaveStats.data;
    }
    
    // Transfer statistics
    const transferStats = getTransferStatistics();
    if (transferStats.success) {
      overview.transfer = transferStats.data;
    }
    
    // Pending approvals
    const pendingApprovals = getPendingApprovals();
    if (pendingApprovals.success) {
      overview.pending = {
        count: pendingApprovals.data.count,
        requests: pendingApprovals.data.requests.slice(0, 5) // Top 5
      };
    }
    
    // Recent activity (from audit logs)
    const recentActivity = getAuditLogs({ pageSize: 10 });
    if (recentActivity.success) {
      overview.recent = {
        activities: recentActivity.data.logs.map(log => ({
          timestamp: log.Timestamp,
          user: log['User Email'],
          action: log.Action,
          entityType: log['Entity Type'],
          details: log.Details,
          relativeTime: getRelativeTime(log.Timestamp)
        }))
      };
    }
    
    return successResponse(overview);
    
  } catch (error) {
    logError(error, 'getDashboardOverview');
    return errorResponse('Failed to retrieve dashboard overview', error.message);
  }
}

/**
 * Get chart data for employees
 */
function getEmployeeChartData() {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER, CONFIG.ROLES.DEPT_MANAGER, CONFIG.ROLES.SITE_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const empStats = getEmployeeStatistics();
    if (!empStats.success) {
      return empStats;
    }
    
    const data = empStats.data;
    
    const charts = {
      byDepartment: {
        labels: Object.keys(data.byDepartment),
        values: Object.values(data.byDepartment),
        type: 'bar'
      },
      byDutyStation: {
        labels: Object.keys(data.byDutyStation),
        values: Object.values(data.byDutyStation),
        type: 'pie'
      },
      byStatus: {
        labels: ['Active', 'Inactive', 'On Leave'],
        values: [data.active, data.inactive, data.onLeave],
        type: 'doughnut'
      },
      ageDistribution: {
        labels: Object.keys(data.ageDistribution),
        values: Object.values(data.ageDistribution),
        type: 'bar'
      }
    };
    
    return successResponse(charts);
    
  } catch (error) {
    logError(error, 'getEmployeeChartData');
    return errorResponse('Failed to retrieve employee chart data', error.message);
  }
}

/**
 * Get chart data for leave requests
 */
function getLeaveChartData(startDate = null, endDate = null) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER, CONFIG.ROLES.DEPT_MANAGER, CONFIG.ROLES.SITE_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const leaveStats = getLeaveStatistics({ startDate, endDate });
    if (!leaveStats.success) {
      return leaveStats;
    }
    
    const data = leaveStats.data;
    
    const charts = {
      byLeaveType: {
        labels: Object.keys(data.byLeaveType),
        values: Object.values(data.byLeaveType),
        type: 'pie'
      },
      byStatus: {
        labels: Object.keys(data.byStatus),
        values: Object.values(data.byStatus),
        type: 'bar'
      },
      byDepartment: {
        labels: Object.keys(data.byDepartment),
        values: Object.values(data.byDepartment),
        type: 'bar'
      },
      approvalMetrics: {
        labels: ['Approved', 'Rejected', 'Pending'],
        values: [
          Math.round(data.total * data.approvalRate / 100),
          Math.round(data.total * data.rejectionRate / 100),
          data.pendingCount
        ],
        type: 'doughnut'
      }
    };
    
    return successResponse(charts);
    
  } catch (error) {
    logError(error, 'getLeaveChartData');
    return errorResponse('Failed to retrieve leave chart data', error.message);
  }
}

/**
 * Get chart data for transfer requests
 */
function getTransferChartData(startDate = null, endDate = null) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER, CONFIG.ROLES.DEPT_MANAGER, CONFIG.ROLES.SITE_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const transferStats = getTransferStatistics({ startDate, endDate });
    if (!transferStats.success) {
      return transferStats;
    }
    
    const data = transferStats.data;
    
    const charts = {
      byTransferType: {
        labels: Object.keys(data.byTransferType),
        values: Object.values(data.byTransferType),
        type: 'pie'
      },
      byStatus: {
        labels: Object.keys(data.byStatus),
        values: Object.values(data.byStatus),
        type: 'bar'
      },
      byDepartment: {
        labels: Object.keys(data.byDepartment),
        values: Object.values(data.byDepartment),
        type: 'bar'
      },
      approvalMetrics: {
        labels: ['Approved', 'Rejected', 'Pending'],
        values: [
          Math.round(data.total * data.approvalRate / 100),
          Math.round(data.total * data.rejectionRate / 100),
          data.pendingCount
        ],
        type: 'doughnut'
      }
    };
    
    return successResponse(charts);
    
  } catch (error) {
    logError(error, 'getTransferChartData');
    return errorResponse('Failed to retrieve transfer chart data', error.message);
  }
}

/**
 * Get trend data (monthly)
 */
function getTrendData(months = 6) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER, CONFIG.ROLES.DEPT_MANAGER, CONFIG.ROLES.SITE_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const leaveSheet = getSheet(CONFIG.LEAVE_SHEET);
    const transferSheet = getSheet(CONFIG.TRANSFER_SHEET);
    
    const leaveRequests = sheetToObjects(leaveSheet);
    const transferRequests = sheetToObjects(transferSheet);
    
    // Generate month labels
    const monthLabels = [];
    const leaveData = [];
    const transferData = [];
    
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthYear = `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
      monthLabels.push(monthYear);
      
      // Count leave requests for this month
      const leaveCount = leaveRequests.filter(req => {
        const reqDate = new Date(req['Submitted Date']);
        return reqDate.getMonth() === date.getMonth() && reqDate.getFullYear() === date.getFullYear();
      }).length;
      leaveData.push(leaveCount);
      
      // Count transfer requests for this month
      const transferCount = transferRequests.filter(req => {
        const reqDate = new Date(req['Submitted Date']);
        return reqDate.getMonth() === date.getMonth() && reqDate.getFullYear() === date.getFullYear();
      }).length;
      transferData.push(transferCount);
    }
    
    const trends = {
      labels: monthLabels,
      datasets: [
        {
          label: 'Leave Requests',
          data: leaveData,
          type: 'line'
        },
        {
          label: 'Transfer Requests',
          data: transferData,
          type: 'line'
        }
      ]
    };
    
    return successResponse(trends);
    
  } catch (error) {
    logError(error, 'getTrendData');
    return errorResponse('Failed to retrieve trend data', error.message);
  }
}

/**
 * Generate comprehensive report
 */
function generateReport(reportType, filters = {}) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER, CONFIG.ROLES.DEPT_MANAGER, CONFIG.ROLES.SITE_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    let reportData = {};
    let filename = '';
    
    switch (reportType) {
      case 'employees':
        const empResult = getEmployees(filters);
        if (!empResult.success) return empResult;
        reportData = empResult.data.employees;
        filename = `employee_report_${formatDate(new Date(), 'YYYY-MM-DD')}.csv`;
        break;
        
      case 'leave':
        const leaveResult = getLeaveRequests(filters);
        if (!leaveResult.success) return leaveResult;
        reportData = leaveResult.data.requests;
        filename = `leave_report_${formatDate(new Date(), 'YYYY-MM-DD')}.csv`;
        break;
        
      case 'transfer':
        const transferResult = getTransferRequests(filters);
        if (!transferResult.success) return transferResult;
        reportData = transferResult.data.requests;
        filename = `transfer_report_${formatDate(new Date(), 'YYYY-MM-DD')}.csv`;
        break;
        
      default:
        return errorResponse('Invalid report type');
    }
    
    if (!reportData || reportData.length === 0) {
      return errorResponse('No data available for report');
    }
    
    // Export to CSV
    const csvBlob = exportToCSV(reportData, filename);
    if (!csvBlob) {
      return errorResponse('Failed to generate report');
    }
    
    // Upload to Drive
    const uploadResult = uploadFileToDrive(csvBlob, filename);
    if (!uploadResult.success) {
      return errorResponse('Failed to upload report', uploadResult.error);
    }
    
    // Log audit
    logAudit(
      getCurrentUserEmail(),
      'Generate Report',
      'Report',
      reportType,
      `Generated ${reportType} report with ${reportData.length} records`
    );
    
    return successResponse({
      fileUrl: uploadResult.fileUrl,
      fileName: uploadResult.fileName,
      recordCount: reportData.length
    }, 'Report generated successfully');
    
  } catch (error) {
    logError(error, 'generateReport');
    return errorResponse('Failed to generate report', error.message);
  }
}
