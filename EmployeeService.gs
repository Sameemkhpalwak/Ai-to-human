/**
 * Employee Service Module
 * Handles employee management with dynamic fields
 */

/**
 * Get all employees with filters
 */
function getEmployees(filters = {}) {
  try {
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (!userInfo) {
      return errorResponse('User not authenticated');
    }
    
    const sheet = getSheet(CONFIG.MAIN_EMPLOYEE_SHEET);
    let employees = sheetToObjects(sheet);
    
    // Apply role-based filtering
    if (userInfo.role === CONFIG.ROLES.DEPT_MANAGER) {
      employees = employees.filter(emp => emp.Department === userInfo.department);
    } else if (userInfo.role === CONFIG.ROLES.SITE_MANAGER) {
      employees = employees.filter(emp => emp['Duty Station'] === userInfo.location);
    } else if (userInfo.role === CONFIG.ROLES.EMPLOYEE) {
      employees = employees.filter(emp => emp.Email === userEmail);
    }
    
    // Apply additional filters
    if (filters.department) {
      employees = employees.filter(emp => emp.Department === filters.department);
    }
    
    if (filters.status) {
      employees = employees.filter(emp => emp.Status === filters.status);
    }
    
    if (filters.dutyStation) {
      employees = employees.filter(emp => emp['Duty Station'] === filters.dutyStation);
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      employees = employees.filter(emp => 
        (emp['Employee Name'] && emp['Employee Name'].toLowerCase().includes(searchLower)) ||
        (emp['Employee ID'] && emp['Employee ID'].toLowerCase().includes(searchLower)) ||
        (emp.Email && emp.Email.toLowerCase().includes(searchLower))
      );
    }
    
    // Pagination
    const page = filters.page || 1;
    const pageSize = filters.pageSize || CONFIG.DEFAULT_PAGE_SIZE;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    
    const paginatedEmployees = employees.slice(startIndex, endIndex);
    
    return successResponse({
      employees: paginatedEmployees,
      total: employees.length,
      page: page,
      pageSize: pageSize,
      totalPages: Math.ceil(employees.length / pageSize)
    });
    
  } catch (error) {
    logError(error, 'getEmployees');
    return errorResponse('Failed to retrieve employees', error.message);
  }
}

/**
 * Get employee by ID
 */
function getEmployee(employeeId) {
  try {
    if (!canViewEmployee(employeeId)) {
      return errorResponse('Insufficient permissions to view this employee');
    }
    
    const sheet = getSheet(CONFIG.MAIN_EMPLOYEE_SHEET);
    const idCol = getColumnIndex(sheet, 'Employee ID');
    
    if (idCol === 0) {
      return errorResponse('Employee ID column not found');
    }
    
    const employee = getRowById(sheet, idCol, employeeId);
    
    if (!employee) {
      return errorResponse('Employee not found');
    }
    
    // Generate QR code
    const qrData = JSON.stringify({
      id: employee['Employee ID'],
      name: employee['Employee Name'],
      department: employee.Department,
      email: employee.Email
    });
    employee.qrCodeUrl = generateQRCodeUrl(qrData);
    
    return successResponse(employee);
    
  } catch (error) {
    logError(error, 'getEmployee');
    return errorResponse('Failed to retrieve employee', error.message);
  }
}

/**
 * Create new employee
 */
function createEmployee(employeeData) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    // Validate required fields
    if (!employeeData['Employee Name']) {
      return errorResponse('Employee name is required');
    }
    
    const sheet = getSheet(CONFIG.MAIN_EMPLOYEE_SHEET);
    
    // Generate Employee ID if not provided
    if (!employeeData['Employee ID']) {
      employeeData['Employee ID'] = generateUniqueId('EMP');
    }
    
    // Check if Employee ID already exists
    const idCol = getColumnIndex(sheet, 'Employee ID');
    if (idCol > 0) {
      const existingRow = findRowByValue(sheet, idCol, employeeData['Employee ID']);
      if (existingRow > 0) {
        return errorResponse('Employee ID already exists');
      }
    }
    
    // Set default values
    employeeData.Status = employeeData.Status || CONFIG.EMPLOYEE_STATUS.ACTIVE;
    employeeData['Created By'] = getCurrentUserEmail();
    employeeData['Created At'] = new Date();
    
    // Sanitize inputs
    Object.keys(employeeData).forEach(key => {
      if (typeof employeeData[key] === 'string') {
        employeeData[key] = sanitizeInput(employeeData[key]);
      }
    });
    
    // Append to sheet
    appendRowToSheet(sheet, employeeData);
    
    // Log audit
    logAudit(
      getCurrentUserEmail(),
      CONFIG.AUDIT_ACTIONS.CREATE_EMPLOYEE,
      'Employee',
      employeeData['Employee ID'],
      `Created employee: ${employeeData['Employee Name']}`
    );
    
    return successResponse(employeeData, 'Employee created successfully');
    
  } catch (error) {
    logError(error, 'createEmployee');
    return errorResponse('Failed to create employee', error.message);
  }
}

/**
 * Update employee
 */
function updateEmployee(employeeId, employeeData) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const sheet = getSheet(CONFIG.MAIN_EMPLOYEE_SHEET);
    const idCol = getColumnIndex(sheet, 'Employee ID');
    
    if (idCol === 0) {
      return errorResponse('Employee ID column not found');
    }
    
    // Check if employee exists
    const existingEmployee = getRowById(sheet, idCol, employeeId);
    if (!existingEmployee) {
      return errorResponse('Employee not found');
    }
    
    // Sanitize inputs
    Object.keys(employeeData).forEach(key => {
      if (typeof employeeData[key] === 'string') {
        employeeData[key] = sanitizeInput(employeeData[key]);
      }
    });
    
    // Add update metadata
    employeeData['Updated By'] = getCurrentUserEmail();
    employeeData['Updated At'] = new Date();
    
    // Update row
    const updated = updateRowById(sheet, idCol, employeeId, employeeData);
    
    if (!updated) {
      return errorResponse('Failed to update employee');
    }
    
    // Log audit
    logAudit(
      getCurrentUserEmail(),
      CONFIG.AUDIT_ACTIONS.UPDATE_EMPLOYEE,
      'Employee',
      employeeId,
      `Updated employee: ${existingEmployee['Employee Name']}`
    );
    
    return successResponse(employeeData, 'Employee updated successfully');
    
  } catch (error) {
    logError(error, 'updateEmployee');
    return errorResponse('Failed to update employee', error.message);
  }
}

/**
 * Deactivate employee (soft delete)
 */
function deactivateEmployee(employeeId) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const updateData = {
      Status: CONFIG.EMPLOYEE_STATUS.INACTIVE,
      'Deactivated By': getCurrentUserEmail(),
      'Deactivated At': new Date()
    };
    
    const result = updateEmployee(employeeId, updateData);
    
    if (result.success) {
      logAudit(
        getCurrentUserEmail(),
        CONFIG.AUDIT_ACTIONS.DELETE_EMPLOYEE,
        'Employee',
        employeeId,
        'Deactivated employee'
      );
    }
    
    return result;
    
  } catch (error) {
    logError(error, 'deactivateEmployee');
    return errorResponse('Failed to deactivate employee', error.message);
  }
}

/**
 * Get employee statistics
 */
function getEmployeeStatistics() {
  try {
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (!userInfo) {
      return errorResponse('User not authenticated');
    }
    
    const sheet = getSheet(CONFIG.MAIN_EMPLOYEE_SHEET);
    let employees = sheetToObjects(sheet);
    
    // Apply role-based filtering
    if (userInfo.role === CONFIG.ROLES.DEPT_MANAGER) {
      employees = employees.filter(emp => emp.Department === userInfo.department);
    } else if (userInfo.role === CONFIG.ROLES.SITE_MANAGER) {
      employees = employees.filter(emp => emp['Duty Station'] === userInfo.location);
    }
    
    const stats = {
      total: employees.length,
      active: employees.filter(emp => emp.Status === CONFIG.EMPLOYEE_STATUS.ACTIVE).length,
      inactive: employees.filter(emp => emp.Status === CONFIG.EMPLOYEE_STATUS.INACTIVE).length,
      onLeave: employees.filter(emp => emp.Status === CONFIG.EMPLOYEE_STATUS.ON_LEAVE).length,
      byDepartment: {},
      byDutyStation: {},
      byGrade: {},
      averageSalary: 0,
      salaryRange: { min: 0, max: 0 },
      averageAge: 0,
      ageDistribution: { '18-25': 0, '26-35': 0, '36-45': 0, '46-55': 0, '56+': 0 }
    };
    
    let totalSalary = 0;
    let salaryCount = 0;
    let totalAge = 0;
    let ageCount = 0;
    let minSalary = Infinity;
    let maxSalary = 0;
    
    employees.forEach(emp => {
      // By department
      if (emp.Department) {
        stats.byDepartment[emp.Department] = (stats.byDepartment[emp.Department] || 0) + 1;
      }
      
      // By duty station
      if (emp['Duty Station']) {
        stats.byDutyStation[emp['Duty Station']] = (stats.byDutyStation[emp['Duty Station']] || 0) + 1;
      }
      
      // By grade
      if (emp.Grade) {
        stats.byGrade[emp.Grade] = (stats.byGrade[emp.Grade] || 0) + 1;
      }
      
      // Salary statistics
      if (emp.Salary && !isNaN(emp.Salary)) {
        const salary = parseFloat(emp.Salary);
        totalSalary += salary;
        salaryCount++;
        minSalary = Math.min(minSalary, salary);
        maxSalary = Math.max(maxSalary, salary);
      }
      
      // Age statistics
      if (emp['Date of Birth']) {
        const dob = new Date(emp['Date of Birth']);
        const age = Math.floor((new Date() - dob) / (365.25 * 24 * 60 * 60 * 1000));
        totalAge += age;
        ageCount++;
        
        if (age >= 18 && age <= 25) stats.ageDistribution['18-25']++;
        else if (age >= 26 && age <= 35) stats.ageDistribution['26-35']++;
        else if (age >= 36 && age <= 45) stats.ageDistribution['36-45']++;
        else if (age >= 46 && age <= 55) stats.ageDistribution['46-55']++;
        else if (age >= 56) stats.ageDistribution['56+']++;
      }
    });
    
    stats.averageSalary = salaryCount > 0 ? Math.round(totalSalary / salaryCount) : 0;
    stats.salaryRange.min = minSalary !== Infinity ? minSalary : 0;
    stats.salaryRange.max = maxSalary;
    stats.averageAge = ageCount > 0 ? Math.round(totalAge / ageCount) : 0;
    
    return successResponse(stats);
    
  } catch (error) {
    logError(error, 'getEmployeeStatistics');
    return errorResponse('Failed to retrieve employee statistics', error.message);
  }
}

/**
 * Export employees to CSV
 */
function exportEmployees(filters = {}) {
  try {
    const authResult = authorize([CONFIG.ROLES.HR_MANAGER, CONFIG.ROLES.DEPT_MANAGER, CONFIG.ROLES.SITE_MANAGER]);
    if (!authResult.success) {
      return authResult;
    }
    
    const employeesResult = getEmployees(filters);
    if (!employeesResult.success) {
      return employeesResult;
    }
    
    const employees = employeesResult.data.employees;
    const filename = `employees_${formatDate(new Date(), 'YYYY-MM-DD')}.csv`;
    const csvBlob = exportToCSV(employees, filename);
    
    if (!csvBlob) {
      return errorResponse('No data to export');
    }
    
    const uploadResult = uploadFileToDrive(csvBlob, filename);
    
    if (!uploadResult.success) {
      return errorResponse('Failed to upload export file', uploadResult.error);
    }
    
    logAudit(
      getCurrentUserEmail(),
      'Export Employees',
      'Employee',
      'ALL',
      `Exported ${employees.length} employees`
    );
    
    return successResponse({
      fileUrl: uploadResult.fileUrl,
      fileName: uploadResult.fileName,
      recordCount: employees.length
    }, 'Employees exported successfully');
    
  } catch (error) {
    logError(error, 'exportEmployees');
    return errorResponse('Failed to export employees', error.message);
  }
}
