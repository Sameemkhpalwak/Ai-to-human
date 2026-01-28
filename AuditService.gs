/**
 * Audit Service Module
 * Handles audit logging and activity tracking
 */

/**
 * Log audit entry
 */
function logAudit(userEmail, action, entityType, entityId, details = '') {
  try {
    const sheet = getSheet(CONFIG.AUDIT_LOG_SHEET);
    const userInfo = getUserInfo(userEmail);
    
    const logEntry = {
      'Log ID': generateUniqueId('LOG'),
      'Timestamp': new Date(),
      'User Email': userEmail,
      'User Role': userInfo ? userInfo.role : 'Unknown',
      'Action': action,
      'Entity Type': entityType,
      'Entity ID': entityId,
      'Details': sanitizeInput(details),
      'IP Address': '', // Not available in Apps Script
      'User Agent': '' // Not available in Apps Script
    };
    
    appendRowToSheet(sheet, logEntry);
    
  } catch (error) {
    logError(error, 'logAudit');
  }
}

/**
 * Get audit logs with filters
 */
function getAuditLogs(filters = {}) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER, CONFIG.ROLES.SYSTEM_OWNER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const sheet = getSheet(CONFIG.AUDIT_LOG_SHEET);
    let logs = sheetToObjects(sheet);
    
    // Apply filters
    if (filters.userEmail) {
      logs = logs.filter(log => log['User Email'] === filters.userEmail);
    }
    
    if (filters.action) {
      logs = logs.filter(log => log.Action === filters.action);
    }
    
    if (filters.entityType) {
      logs = logs.filter(log => log['Entity Type'] === filters.entityType);
    }
    
    if (filters.entityId) {
      logs = logs.filter(log => log['Entity ID'] === filters.entityId);
    }
    
    if (filters.startDate) {
      const startDate = new Date(filters.startDate);
      logs = logs.filter(log => new Date(log.Timestamp) >= startDate);
    }
    
    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      logs = logs.filter(log => new Date(log.Timestamp) <= endDate);
    }
    
    // Sort by timestamp descending
    logs.sort((a, b) => new Date(b.Timestamp) - new Date(a.Timestamp));
    
    // Pagination
    const page = filters.page || 1;
    const pageSize = filters.pageSize || CONFIG.DEFAULT_PAGE_SIZE;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    
    const paginatedLogs = logs.slice(startIndex, endIndex);
    
    return successResponse({
      logs: paginatedLogs,
      total: logs.length,
      page: page,
      pageSize: pageSize,
      totalPages: Math.ceil(logs.length / pageSize)
    });
    
  } catch (error) {
    logError(error, 'getAuditLogs');
    return errorResponse('Failed to retrieve audit logs', error.message);
  }
}

/**
 * Export audit logs
 */
function exportAuditLogs(filters = {}) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER, CONFIG.ROLES.SYSTEM_OWNER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const logsResult = getAuditLogs(filters);
    if (!logsResult.success) {
      return logsResult;
    }
    
    const logs = logsResult.data.logs;
    const filename = `audit_logs_${formatDate(new Date(), 'YYYY-MM-DD')}.csv`;
    const csvBlob = exportToCSV(logs, filename);
    
    if (!csvBlob) {
      return errorResponse('No data to export');
    }
    
    const uploadResult = uploadFileToDrive(csvBlob, filename);
    
    if (!uploadResult.success) {
      return errorResponse('Failed to upload export file', uploadResult.error);
    }
    
    logAudit(
      getCurrentUserEmail(),
      CONFIG.AUDIT_ACTIONS.BACKUP_DATA,
      'Audit Logs',
      'ALL',
      `Exported ${logs.length} audit log entries`
    );
    
    return successResponse({
      fileUrl: uploadResult.fileUrl,
      fileName: uploadResult.fileName,
      recordCount: logs.length
    }, 'Audit logs exported successfully');
    
  } catch (error) {
    logError(error, 'exportAuditLogs');
    return errorResponse('Failed to export audit logs', error.message);
  }
}

/**
 * Get audit statistics
 */
function getAuditStatistics(startDate = null, endDate = null) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER, CONFIG.ROLES.SYSTEM_OWNER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const sheet = getSheet(CONFIG.AUDIT_LOG_SHEET);
    let logs = sheetToObjects(sheet);
    
    // Filter by date range
    if (startDate) {
      const start = new Date(startDate);
      logs = logs.filter(log => new Date(log.Timestamp) >= start);
    }
    
    if (endDate) {
      const end = new Date(endDate);
      logs = logs.filter(log => new Date(log.Timestamp) <= end);
    }
    
    // Calculate statistics
    const stats = {
      totalLogs: logs.length,
      actionCounts: {},
      userCounts: {},
      entityTypeCounts: {},
      recentActivity: []
    };
    
    logs.forEach(log => {
      // Count by action
      stats.actionCounts[log.Action] = (stats.actionCounts[log.Action] || 0) + 1;
      
      // Count by user
      stats.userCounts[log['User Email']] = (stats.userCounts[log['User Email']] || 0) + 1;
      
      // Count by entity type
      stats.entityTypeCounts[log['Entity Type']] = (stats.entityTypeCounts[log['Entity Type']] || 0) + 1;
    });
    
    // Get recent activity (last 10)
    stats.recentActivity = logs
      .sort((a, b) => new Date(b.Timestamp) - new Date(a.Timestamp))
      .slice(0, 10)
      .map(log => ({
        timestamp: log.Timestamp,
        user: log['User Email'],
        action: log.Action,
        entityType: log['Entity Type'],
        details: log.Details
      }));
    
    return successResponse(stats);
    
  } catch (error) {
    logError(error, 'getAuditStatistics');
    return errorResponse('Failed to retrieve audit statistics', error.message);
  }
}

/**
 * Clean old audit logs (retention policy)
 */
function cleanOldAuditLogs(retentionDays = 365) {
  try {
    const authResult = authorize([CONFIG.ROLES.SYSTEM_OWNER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const sheet = getSheet(CONFIG.AUDIT_LOG_SHEET);
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const timestampCol = headers.indexOf('Timestamp');
    
    if (timestampCol === -1) {
      return errorResponse('Timestamp column not found');
    }
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);
    
    let deletedCount = 0;
    
    // Iterate from bottom to top to avoid index shifting
    for (let i = data.length - 1; i > 0; i--) {
      const timestamp = new Date(data[i][timestampCol]);
      if (timestamp < cutoffDate) {
        sheet.deleteRow(i + 1);
        deletedCount++;
      }
    }
    
    logAudit(
      getCurrentUserEmail(),
      'Clean Audit Logs',
      'Audit Logs',
      'ALL',
      `Deleted ${deletedCount} logs older than ${retentionDays} days`
    );
    
    return successResponse({
      deletedCount: deletedCount,
      retentionDays: retentionDays
    }, `Cleaned ${deletedCount} old audit logs`);
    
  } catch (error) {
    logError(error, 'cleanOldAuditLogs');
    return errorResponse('Failed to clean old audit logs', error.message);
  }
}
