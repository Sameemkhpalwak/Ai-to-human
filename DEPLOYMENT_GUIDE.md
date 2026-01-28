# HR & Employee Management System - Deployment Guide

## د آمو دریا نفتي پروژه د کارکوونکو د چارو مدیریت

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Step-by-Step Deployment](#step-by-step-deployment)
3. [Configuration](#configuration)
4. [Initial Setup](#initial-setup)
5. [User Management](#user-management)
6. [Testing](#testing)
7. [Troubleshooting](#troubleshooting)
8. [Maintenance](#maintenance)

---

## 🔧 Prerequisites

Before deploying the system, ensure you have:

1. **Google Account** with access to:
   - Google Sheets
   - Google Drive
   - Google Apps Script
   - Gmail

2. **Spreadsheet Setup**:
   - Spreadsheet ID: `1MRbD5K_8VMPhA9VyUIs8057jbiDIKNwtE101MIR0z7U`
   - Drive Folder ID: `11f4gAN_QOa7BbCB5MjuT0aa5S3sN3bm0`

3. **HR Email**: `sameemkhan.2000@gmail.com`

---

## 📦 Step-by-Step Deployment

### Step 1: Access Google Sheets

1. Open the spreadsheet: https://docs.google.com/spreadsheets/d/1MRbD5K_8VMPhA9VyUIs8057jbiDIKNwtE101MIR0z7U/edit
2. Go to **Extensions** → **Apps Script**

### Step 2: Upload Script Files

In the Apps Script editor, create the following files and copy the corresponding code:

#### Backend Files (Google Apps Script - .gs files):

1. **Config.gs** - Configuration and constants
2. **Utils.gs** - Utility functions
3. **Auth.gs** - Authentication and authorization
4. **AuditService.gs** - Audit logging
5. **EmployeeService.gs** - Employee management
6. **ApprovalWorkflow.gs** - Approval workflow engine
7. **EmailService.gs** - Email notifications
8. **LeaveService.gs** - Leave management
9. **TransferService.gs** - Transfer management
10. **CommunicationService.gs** - Internal communication wall
11. **UserRoleService.gs** - User and role management
12. **DashboardService.gs** - Dashboard and analytics
13. **SettingsService.gs** - System settings
14. **CalendarService.gs** - Afghan Shamsi calendar
15. **Code.gs** - Main entry point

#### Frontend Files (HTML):

16. **index.html** - Main HTML interface
17. **styles.html** - CSS styles with RTL support
18. **scripts.html** - Client-side JavaScript
19. **translations.html** - Multi-language translations

### Step 3: Initialize the System

1. In Apps Script editor, select **Code.gs**
2. Find the function `initializeSystem()`
3. Click **Run** button
4. **Authorize** the script when prompted:
   - Review permissions
   - Click "Advanced"
   - Click "Go to [Project Name] (unsafe)"
   - Click "Allow"

5. Check the **Execution log** for success message

### Step 4: Deploy as Web App

1. Click **Deploy** → **New deployment**
2. Click the gear icon ⚙️ next to "Select type"
3. Select **Web app**
4. Configure deployment:
   - **Description**: HR Management System v1.0
   - **Execute as**: Me (your email)
   - **Who has access**: Anyone with Google account
5. Click **Deploy**
6. **Copy the Web App URL** (you'll need this for users)
7. Click **Done**

### Step 5: Test the Deployment

1. Open the Web App URL in a new browser tab
2. Sign in with your Google account
3. Verify you can access the system

---

## ⚙️ Configuration

### Update Configuration (if needed)

If you need to change the spreadsheet or folder IDs, edit **Config.gs**:

```javascript
const CONFIG = {
  SHEET_ID: 'YOUR_SPREADSHEET_ID',
  DRIVE_FOLDER_ID: 'YOUR_FOLDER_ID',
  HR_EMAIL: 'your-hr-email@gmail.com',
  // ... other settings
};
```

### Sheet Structure

The system automatically creates these sheets:

1. **Sheet6** - Employee master data
2. **Leave_Requests** - Leave applications
3. **Transfer_Requests** - Transfer applications
4. **User Roles** - User authentication
5. **System_Settings** - Configuration
6. **Audit_Logs** - Activity tracking
7. **Communication_Posts** - Internal wall
8. **Field_Configuration** - Dynamic fields

---

## 🚀 Initial Setup

### 1. Create First HR User

The system automatically creates an HR user with email: `sameemkhan.2000@gmail.com`

To add more HR users:

1. Log in as HR Manager
2. Go to **User Management**
3. Click **Add User**
4. Fill in details:
   - Email
   - Full Name
   - Role: HR Manager
   - Department
   - Location
5. Click **Save**
6. User will receive invitation email

### 2. Configure System Settings

1. Go to **Settings** → **System Settings**
2. Configure:
   - **App Name** (English, Pashto, Dari)
   - **Logos** (upload to Drive and paste URLs)
   - **Theme** (light/dark)
   - **Default Language**
   - **Enable Public Requests**
   - **Enable Communication Wall**

### 3. Add Employees

1. Go to **Employees** → **Add Employee**
2. Fill in employee details
3. Click **Save**
4. Employee data is stored in Sheet6

### 4. Create Department Managers

1. Go to **User Management**
2. Add users with role: **Department Manager**
3. Assign their department
4. They will receive invitation email

### 5. Create Site Managers

1. Go to **User Management**
2. Add users with role: **Site Manager**
3. Assign their location
4. They will receive invitation email

---

## 👥 User Management

### User Roles and Permissions

#### 1. HR Manager (Supreme Authority)
- Full employee management
- First-level approval for all requests
- User and role management
- System settings
- Reports and analytics
- Communication moderation

#### 2. Department Manager
- View department employees
- Second-level approval (after HR)
- Department reports

#### 3. Site Manager
- View location employees
- Final approval authority
- Location reports

#### 4. Employee
- View own profile
- Submit leave/transfer requests
- Track request status
- Internal communication

#### 5. Public User (No Login)
- Submit requests with Request ID
- Track status via Request ID

### Adding Users

```
1. Login as HR Manager
2. Navigate to User Management
3. Click "Add User"
4. Enter:
   - Email (must be valid Gmail)
   - Full Name
   - Role
   - Department (for Dept Managers)
   - Location (for Site Managers)
5. Save
6. User receives invitation email
```

---

## 🧪 Testing

### Test Authentication

```javascript
// In Apps Script editor
function testAuth() {
  const result = authenticateUser();
  Logger.log(result);
}
```

### Test Leave Request Flow

1. **As Employee**:
   - Submit leave request
   - Check email notification

2. **As HR Manager**:
   - View pending requests
   - Approve/Reject
   - Check email sent to employee and dept manager

3. **As Department Manager**:
   - View pending requests (only after HR approval)
   - Approve/Reject
   - Check email sent to employee and site manager

4. **As Site Manager**:
   - View pending requests (only after Dept approval)
   - Approve/Reject (Final decision)
   - Check final email sent to employee and HR

### Test Hourly Leave

1. Select Leave Type: **Hourly**
2. Enter:
   - Date
   - From Time: 10:00
   - To Time: 13:00
3. System calculates: 3 hours
4. Display: "Date | From 10:00 → To 13:00 (3 Hours)"

### Test Communication Wall

1. Create post with text
2. Add comment
3. Like post
4. Edit own post
5. As HR: Delete any post
6. Verify audit trail preserved

---

## 🔧 Troubleshooting

### Issue: "Authorization Required"

**Solution**:
1. Go to Apps Script editor
2. Run `initializeSystem()` function
3. Authorize all permissions
4. Redeploy web app

### Issue: "Sheet not found"

**Solution**:
1. Run `initializeSystem()` to create all sheets
2. Verify SHEET_ID in Config.gs is correct

### Issue: "Email not sending"

**Solution**:
1. Check Gmail quota (100 emails/day for free accounts)
2. Verify HR_EMAIL in Config.gs
3. Check spam folder
4. Verify MailApp permissions are granted

### Issue: "User not found"

**Solution**:
1. Check User Roles sheet
2. Verify user email is correct
3. Verify user Status is "Active"
4. Add user via User Management

### Issue: "Cannot approve request"

**Solution**:
1. Verify approval workflow order:
   - HR → Dept Manager → Site Manager
2. Check user role matches approval stage
3. Verify request status
4. Check department/location match

---

## 🔄 Maintenance

### Daily Tasks

1. **Monitor Pending Approvals**
   - Check dashboard for pending count
   - Follow up on delayed approvals

2. **Review Audit Logs**
   - Check for unusual activity
   - Verify all actions are logged

### Weekly Tasks

1. **Backup System Data**
   - Go to Settings → Backup
   - Download backup file
   - Store securely

2. **Review User Activity**
   - Check last login times
   - Deactivate inactive users

3. **Check Email Notifications**
   - Verify emails are being sent
   - Check for bounced emails

### Monthly Tasks

1. **Generate Reports**
   - Employee report
   - Leave report
   - Transfer report
   - Audit report

2. **Review System Settings**
   - Update app names if needed
   - Update logos
   - Review enabled features

3. **Clean Old Data**
   - Archive old requests (optional)
   - Clean audit logs older than 1 year

### Quarterly Tasks

1. **System Review**
   - Review user roles
   - Update permissions
   - Review approval workflow

2. **Performance Check**
   - Check sheet sizes
   - Optimize if needed
   - Review response times

---

## 📊 Data Management

### Export Data

```
1. Go to Dashboard
2. Select report type:
   - Employees
   - Leave Requests
   - Transfer Requests
   - Audit Logs
3. Apply filters (optional)
4. Click "Export"
5. Download CSV file from Drive
```

### Backup Data

```
1. Go to Settings → System
2. Click "Backup System Data"
3. Backup file created in Drive folder
4. Download and store securely
```

### Restore Data

```
1. Open backup spreadsheet in Drive
2. Copy data from backup sheets
3. Paste into current system sheets
4. Verify data integrity
```

---

## 🔐 Security Best Practices

1. **User Access**
   - Only grant necessary permissions
   - Review user roles regularly
   - Deactivate users when they leave

2. **Data Protection**
   - Regular backups
   - Limit spreadsheet sharing
   - Use Google Drive encryption

3. **Audit Trail**
   - Review audit logs regularly
   - Investigate suspicious activity
   - Keep logs for compliance

4. **Email Security**
   - Verify email addresses
   - Check for phishing attempts
   - Use official email templates

---

## 📞 Support

### Developer Contact

**صمیم خپلواک | Sameem Khpalwak Garanday**

- **Title**: Senior HR Systems Architect & SHRM-Certified HR Professional
- **Experience**: 15+ Years of HR Leadership in Regional Operations | Remote | Oil & Gas
- **WhatsApp**: +93 780 808 184 | +93 790 117 623
- **Website**: https://sameemkhpalwak.lovable.app
- **Email**: 
  - sameemullah@usa.com
  - sameemkhan.2000@gmail.com
- **LinkedIn**: https://linkedin.com/in/sameemkg

### System Information

- **Version**: 1.0.0
- **Technology**: Google Apps Script, Google Sheets, Google Drive
- **License**: Proprietary - Amu Darya Oil Project

---

## 📝 Change Log

### Version 1.0.0 (Initial Release)

**Features**:
- ✅ Employee Management with Dynamic Fields
- ✅ Leave Management (including Hourly Leave)
- ✅ Transfer & Rotation Management
- ✅ Strict 3-Stage Approval Workflow
- ✅ Internal Communication Wall
- ✅ Dashboard & Analytics
- ✅ User & Role Management
- ✅ Afghan Shamsi Calendar Integration
- ✅ Multi-language Support (EN/PS/DA)
- ✅ Email Notifications
- ✅ Audit Logs & Security
- ✅ Backup & Recovery

---

## 🎯 Next Steps

After deployment:

1. ✅ Initialize system
2. ✅ Create HR users
3. ✅ Configure settings
4. ✅ Add employees
5. ✅ Create managers
6. ✅ Test workflows
7. ✅ Train users
8. ✅ Go live!

---

**End of Deployment Guide**
