# HR & Employee Management System - File Structure

## 📁 Complete File Listing

---

## Backend Files (Google Apps Script - .gs)

### 1. **Code.gs** (Main Entry Point)
- **Purpose**: Main application entry point and request router
- **Functions**:
  - `doGet()` - Serves HTML interface
  - `doPost()` - Handles API requests
  - `callAPI()` - Client-side API wrapper
  - `initializeSystem()` - System initialization
  - `testSystem()` - System testing
- **Lines**: ~300

### 2. **Config.gs** (Configuration)
- **Purpose**: Central configuration and constants
- **Contains**:
  - Spreadsheet and Drive IDs
  - User roles definitions
  - Approval statuses
  - Leave and transfer types
  - System settings keys
  - Helper functions for sheet access
- **Lines**: ~200

### 3. **Utils.gs** (Utilities)
- **Purpose**: Common helper functions
- **Functions**:
  - Date formatting and parsing
  - ID generation
  - Business days calculation
  - Hours calculation
  - Relative time formatting
  - Input sanitization
  - Email validation
  - Sheet data conversion
  - QR code generation
  - File upload to Drive
  - Gregorian to Shamsi conversion
  - CSV export
- **Lines**: ~350

### 4. **Auth.gs** (Authentication & Authorization)
- **Purpose**: User authentication and role-based access control
- **Functions**:
  - `authenticateUser()` - User login
  - `getUserInfo()` - Get user details
  - `authorize()` - Check permissions
  - `isHRManager()`, `isDepartmentManager()`, etc.
  - `canViewEmployee()`, `canEditEmployee()`
  - `canApproveRequest()`
  - `getAccessibleDepartments()`
- **Lines**: ~250

### 5. **AuditService.gs** (Audit Logging)
- **Purpose**: Activity logging and audit trail
- **Functions**:
  - `logAudit()` - Log activity
  - `getAuditLogs()` - Retrieve logs with filters
  - `exportAuditLogs()` - Export to CSV
  - `getAuditStatistics()` - Audit analytics
  - `cleanOldAuditLogs()` - Retention policy
- **Lines**: ~200

### 6. **EmployeeService.gs** (Employee Management)
- **Purpose**: Employee CRUD operations
- **Functions**:
  - `getEmployees()` - List with filters
  - `getEmployee()` - Get by ID
  - `createEmployee()` - Add new
  - `updateEmployee()` - Update existing
  - `deactivateEmployee()` - Soft delete
  - `getEmployeeStatistics()` - Analytics
  - `exportEmployees()` - Export to CSV
- **Lines**: ~350

### 7. **ApprovalWorkflow.gs** (Approval Engine)
- **Purpose**: Strict 3-stage approval workflow
- **Functions**:
  - `processApproval()` - Handle approval/rejection
  - `sendApprovalNotifications()` - Email notifications
  - `getDepartmentManagerEmail()` - Find approver
  - `getSiteManagerEmail()` - Find approver
  - `getPendingApprovals()` - Get user's pending items
- **Lines**: ~400
- **Critical**: Enforces HR → Dept → Site workflow

### 8. **EmailService.gs** (Email Notifications)
- **Purpose**: All email communications
- **Functions**:
  - `sendEmail()` - Send email
  - `sendRequestSubmissionEmail()` - On request submit
  - `sendUserInvitationEmail()` - New user invite
  - `getRolePermissionsHTML()` - Permission details
  - `sendPasswordResetEmail()` - Password reset
  - `sendBulkNotification()` - Bulk emails
  - `sendSystemAnnouncement()` - Announcements
- **Lines**: ~300

### 9. **LeaveService.gs** (Leave Management)
- **Purpose**: Leave request management
- **Functions**:
  - `createLeaveRequest()` - Submit leave
  - `getLeaveRequests()` - List with filters
  - `getLeaveRequest()` - Get by ID
  - `trackLeaveRequest()` - Public tracking
  - `getLeaveStatistics()` - Analytics
  - `cancelLeaveRequest()` - Cancel request
- **Lines**: ~350
- **Special**: Supports hourly leave with time calculation

### 10. **TransferService.gs** (Transfer Management)
- **Purpose**: Transfer and rotation management
- **Functions**:
  - `createTransferRequest()` - Submit transfer
  - `getTransferRequests()` - List with filters
  - `getTransferRequest()` - Get by ID
  - `trackTransferRequest()` - Public tracking
  - `getTransferStatistics()` - Analytics
  - `cancelTransferRequest()` - Cancel request
- **Lines**: ~300

### 11. **CommunicationService.gs** (Internal Wall)
- **Purpose**: Facebook-like communication wall
- **Functions**:
  - `createPost()` - Create post with attachments
  - `createComment()` - Add comment
  - `getPosts()` - Get posts with comments
  - `updatePost()` - Edit own post
  - `deletePost()` - Soft delete (HR can delete any)
  - `toggleLike()` - Like/unlike post
- **Lines**: ~300
- **Features**: Posts, comments, likes, attachments, moderation

### 12. **UserRoleService.gs** (User Management)
- **Purpose**: User and role management
- **Functions**:
  - `createUser()` - Add new user
  - `getUsers()` - List with filters
  - `updateUser()` - Update user
  - `deactivateUser()` - Deactivate user
  - `getUserStatistics()` - User analytics
  - `getAvailableRoles()` - Role list
- **Lines**: ~250

### 13. **DashboardService.gs** (Dashboard & Analytics)
- **Purpose**: Dashboard data and reports
- **Functions**:
  - `getDashboardOverview()` - Main dashboard
  - `getEmployeeChartData()` - Employee charts
  - `getLeaveChartData()` - Leave charts
  - `getTransferChartData()` - Transfer charts
  - `getTrendData()` - Monthly trends
  - `generateReport()` - Export reports
- **Lines**: ~300

### 14. **SettingsService.gs** (System Settings)
- **Purpose**: System configuration and branding
- **Functions**:
  - `getSettings()` - Get all settings
  - `updateSetting()` - Update single setting
  - `updateSettings()` - Update multiple
  - `getAppName()` - Get app name by language
  - `backupSystemData()` - Create backup
  - `getSystemInfo()` - System information
  - `getAboutInfo()` - About/developer info
- **Lines**: ~250

### 15. **CalendarService.gs** (Afghan Calendar)
- **Purpose**: Afghan Shamsi calendar integration
- **Functions**:
  - `getCalendarMonth()` - Get month data
  - `generateGregorianMonth()` - Gregorian dates
  - `generateShamsiMonth()` - Shamsi dates
  - `shamsiToGregorian()` - Convert Shamsi to Gregorian
  - `gregorianToShamsi()` - Convert Gregorian to Shamsi
  - `isShamsiLeapYear()` - Leap year check
  - `getMonthNames()` - Month names by language
  - `getCurrentDate()` - Current date in both calendars
  - `formatShamsiDate()` - Format Shamsi date
  - `getAfghanHolidays()` - Afghan public holidays
- **Lines**: ~250

---

## Frontend Files (HTML)

### 16. **index.html** (Main Interface)
- **Purpose**: Main HTML structure and UI
- **Contains**:
  - Page layout
  - Navigation
  - Dashboard
  - Employee management UI
  - Leave management UI
  - Transfer management UI
  - Communication wall UI
  - User management UI
  - Settings UI
  - Calendar UI
  - Reports UI
- **Estimated Lines**: ~1,500

### 17. **styles.html** (CSS Styles)
- **Purpose**: All styling with RTL support
- **Contains**:
  - Base styles
  - Layout (flexbox, grid)
  - Components (buttons, forms, cards)
  - RTL support for Pashto/Dari
  - Responsive design
  - Light/Dark theme
  - Print styles
  - Animations
- **Estimated Lines**: ~800

### 18. **scripts.html** (Client-side JavaScript)
- **Purpose**: Frontend logic and API calls
- **Contains**:
  - API call functions
  - Form handling
  - Data validation
  - UI updates
  - Event handlers
  - Chart rendering (Google Charts)
  - Date pickers
  - File uploads
  - Language switching
  - Theme switching
- **Estimated Lines**: ~1,200

### 19. **translations.html** (Multi-language)
- **Purpose**: Translation strings for EN/PS/DA
- **Contains**:
  - English translations
  - Pashto translations (RTL)
  - Dari translations (RTL)
  - Translation function
  - Language switcher logic
- **Estimated Lines**: ~500

---

## Documentation Files

### 20. **README.md**
- **Purpose**: System overview and quick start
- **Sections**:
  - Overview
  - Architecture
  - User roles
  - Features
  - Quick start
  - Configuration
  - Support
- **Lines**: ~600

### 21. **DEPLOYMENT_GUIDE.md**
- **Purpose**: Complete deployment instructions
- **Sections**:
  - Prerequisites
  - Step-by-step deployment
  - Configuration
  - Initial setup
  - User management
  - Testing
  - Troubleshooting
  - Maintenance
- **Lines**: ~800

### 22. **FILE_STRUCTURE.md** (This File)
- **Purpose**: Complete file listing and structure
- **Lines**: ~400

---

## Database Sheets (Auto-created)

### 1. **Sheet6** (Employee Master Data)
- **Columns**: Dynamic (HR can add/remove)
- **Default Columns**:
  - Employee ID, Employee Name, Email
  - Department, Duty Station, Grade
  - Date of Birth, Gender, Status
  - Salary, Contact Info, Documents
  - Created By, Created At, Updated At

### 2. **Leave_Requests**
- **Columns**:
  - Request ID, Employee ID, Employee Name
  - Department, Leave Type
  - Start Date, End Date
  - From Time, To Time, Total Hours, Total Days
  - Reason, Status
  - HR Decision, HR Comments, HR Date
  - Dept Manager Decision, Comments, Date
  - Site Manager Decision, Comments, Date
  - Submitted Date, Final Decision Date
  - Created By, Created At

### 3. **Transfer_Requests**
- **Columns**:
  - Request ID, Employee ID, Employee Name
  - Current Department, Current Duty Station
  - Transfer Type
  - Requested Department, Requested Duty Station
  - Reason, Status
  - HR Decision, HR Comments, HR Date
  - Dept Manager Decision, Comments, Date
  - Site Manager Decision, Comments, Date
  - Submitted Date, Final Decision Date
  - Created By, Created At

### 4. **User Roles**
- **Columns**:
  - User ID, Email, Full Name
  - Role, Department, Location
  - Status, Created By, Created At
  - Last Login

### 5. **System_Settings**
- **Columns**:
  - Key, Value, Description
  - Updated By, Updated At

### 6. **Audit_Logs**
- **Columns**:
  - Log ID, Timestamp
  - User Email, User Role
  - Action, Entity Type, Entity ID
  - Details, IP Address, User Agent

### 7. **Communication_Posts**
- **Columns**:
  - Post ID, Parent ID
  - Author Email, Author Name
  - Content, Attachments, Likes
  - Type, Status
  - Created At, Updated At
  - Deleted At, Deleted By

### 8. **Field_Configuration**
- **Columns**:
  - Field ID, Field Name
  - Field Label EN, Field Label PS, Field Label DA
  - Field Type, Category
  - Required, Order, Options
  - Active, Created At

---

## Summary Statistics

### Code Statistics
- **Total Backend Files**: 15 (.gs files)
- **Total Frontend Files**: 4 (.html files)
- **Total Documentation**: 3 (.md files)
- **Total Database Sheets**: 8 (auto-created)

### Lines of Code (Estimated)
- **Backend (Google Apps Script)**: ~4,500 lines
- **Frontend (HTML/CSS/JS)**: ~4,000 lines
- **Documentation**: ~1,800 lines
- **Total**: ~10,300 lines

### Features Count
- **User Roles**: 6 roles
- **Leave Types**: 9 types
- **Transfer Types**: 5 types
- **Languages**: 3 languages (EN/PS/DA)
- **Approval Stages**: 3 stages
- **Email Templates**: 10+ templates
- **API Endpoints**: 60+ endpoints

---

## File Dependencies

### Core Dependencies
```
Code.gs
  ├── Config.gs (required)
  ├── Utils.gs (required)
  ├── Auth.gs (required)
  └── All Service files

All Service Files
  ├── Config.gs (required)
  ├── Utils.gs (required)
  ├── Auth.gs (required)
  └── AuditService.gs (for logging)

Frontend Files
  ├── index.html (main)
  ├── styles.html (included)
  ├── scripts.html (included)
  └── translations.html (included)
```

### Load Order
1. Config.gs (first)
2. Utils.gs (second)
3. Auth.gs (third)
4. AuditService.gs (fourth)
5. All other services (any order)
6. Code.gs (last)

---

## Deployment Checklist

### Backend Files (Upload to Apps Script)
- [ ] Config.gs
- [ ] Utils.gs
- [ ] Auth.gs
- [ ] AuditService.gs
- [ ] EmployeeService.gs
- [ ] ApprovalWorkflow.gs
- [ ] EmailService.gs
- [ ] LeaveService.gs
- [ ] TransferService.gs
- [ ] CommunicationService.gs
- [ ] UserRoleService.gs
- [ ] DashboardService.gs
- [ ] SettingsService.gs
- [ ] CalendarService.gs
- [ ] Code.gs

### Frontend Files (Upload to Apps Script)
- [ ] index.html
- [ ] styles.html
- [ ] scripts.html
- [ ] translations.html

### Post-Deployment
- [ ] Run initializeSystem()
- [ ] Authorize permissions
- [ ] Deploy as Web App
- [ ] Test authentication
- [ ] Test workflows
- [ ] Configure settings

---

## Maintenance Files

### Regular Backups
- Spreadsheet backup (weekly)
- Code backup (on changes)
- Settings backup (monthly)

### Log Files
- Audit logs (in Audit_Logs sheet)
- Execution logs (Apps Script logs)
- Email logs (in audit)

---

**End of File Structure Documentation**
