# HR & Employee Management System

## د آمو دریا نفتي پروژه د کارکوونکو د چارو مدیریت

### Production-Ready HR Management System for Amu Darya Oil Project

---

## 🎯 Overview

A comprehensive, enterprise-grade HR & Employee Management System built exclusively with Google ecosystem technologies. Designed specifically for the Amu Darya Oil Project with strong HR authority, Afghan context awareness, and full auditability.

### Key Highlights

- ✅ **HR-Centric Design**: HR Manager has supreme operational authority
- ✅ **Strict Approval Workflow**: HR → Department Manager → Site Manager
- ✅ **Afghan Context**: Shamsi calendar, Pashto/Dari support, RTL layout
- ✅ **Fully Auditable**: Complete activity logging and tracking
- ✅ **Zero External Dependencies**: 100% Google ecosystem
- ✅ **Production-Ready**: Enterprise-grade security and reliability

---

## 🏗️ Architecture

### Technology Stack

| Component | Technology |
|-----------|-----------|
| **Backend** | Google Apps Script |
| **Database** | Google Sheets |
| **File Storage** | Google Drive |
| **Email** | Gmail |
| **Frontend** | HTML5, CSS3, JavaScript |

### System Configuration

```javascript
const CONFIG = {
  SHEET_ID: '1MRbD5K_8VMPhA9VyUIs8057jbiDIKNwtE101MIR0z7U',
  DRIVE_FOLDER_ID: '11f4gAN_QOa7BbCB5MjuT0aa5S3sN3bm0',
  HR_EMAIL: 'sameemkhan.2000@gmail.com'
};
```

---

## 👥 User Roles & Authority

### 1. System Owner (Technical Admin)
- **Email**: sameemkhan.2000@gmail.com
- **Purpose**: Deployment, emergency access, system recovery
- **Authority**: ❌ No HR or business authority

### 2. HR Manager (SUPREME OPERATIONAL ROLE) ⭐
- **Authority**: Controls everything
- **Capabilities**:
  - Employee lifecycle management
  - Final authority for leave & transfer
  - User & role management
  - Field & form customization
  - Communication moderation
  - Reports, exports, backups
  - System settings

### 3. Department Manager
- View department employees
- Second-level approval (after HR)
- Department reports
- ❌ Cannot override HR

### 4. Site Manager
- Final operational approval
- Acts only after HR + Department Manager
- Location-based access

### 5. Employee
- View own profile & QR code
- Submit leave/transfer requests
- Track request status
- Internal communication

### 6. Public User (No Login)
- Submit requests
- Track via Request ID

---

## 🔄 Approval Workflow

### Strict 3-Stage Process

```
Employee Request
    ↓
┌─────────────────┐
│  HR Manager     │ ← First & Most Critical
│  (Stage 1)      │
└─────────────────┘
    ↓ Approved
┌─────────────────┐
│ Dept Manager    │ ← Second Level
│  (Stage 2)      │
└─────────────────┘
    ↓ Approved
┌─────────────────┐
│ Site Manager    │ ← Final Authority
│  (Stage 3)      │
└─────────────────┘
    ↓ Approved
  FINAL APPROVED
```

### Critical Rules

1. ⚠️ **HR Rejection = Workflow ENDS**
2. ✅ Department Manager sees request ONLY if HR approves
3. ✅ Site Manager sees request ONLY if HR + Dept Manager approve
4. 📧 Email sent at EVERY stage
5. 📝 All decisions logged for audit

---

## 🎨 Core Features

### 1. Employee Management

- **Dynamic Fields**: HR can add/remove/reorder fields
- **Complete Profile**: Personal, employment, contact, identification
- **QR Code**: Auto-generated for each employee
- **Status Tracking**: Active, Inactive, On Leave, Suspended
- **Bulk Operations**: Import, export, update

### 2. Leave Management

#### Leave Types
- Sick
- Annual
- Urgent
- Without Pay
- Shift
- Monthly
- **Hourly** ⭐ (NEW)
- Maternity/Paternity

#### Hourly Leave Feature
```
When "Hourly" is selected:
- Date picker
- From Time: 10:00
- To Time: 13:00
- Auto-calculate: 3 Hours
- Display: "Date | From 10:00 → To 13:00 (3 Hours)"
```

#### Auto-Fill
- Employee data auto-filled from Sheet6
- Department, name, ID populated automatically

### 3. Transfer & Rotation Management

#### Transfer Types
- Permanent
- Temporary
- Department Change
- Duty Station Change
- Rotation

#### Features
- Current vs. Requested comparison
- Reason tracking
- Same approval workflow
- Email notifications

### 4. Internal Communication Wall

#### Facebook-Like Features
- Posts with text & attachments
- Comments & replies
- Likes
- Relative timestamps ("Just now", "5 minutes ago")

#### Moderation
- User can edit own posts
- HR can delete any post
- Soft delete with audit trail
- File attachments stored in Drive

### 5. Dashboard & Analytics

#### Employee Analytics
- Total, active, inactive counts
- By department, duty station, grade
- Salary analytics (average, range, distribution)
- Age analytics (average, distribution)

#### Leave Analytics
- By leave type, status, department
- Total days/hours
- Approval/rejection rates
- Trends over time

#### Transfer Analytics
- By transfer type, status, department
- Approval metrics
- Monthly trends

#### Charts
- Bar charts
- Pie charts
- Line charts (trends)
- Doughnut charts

### 6. User & Role Management

#### Capabilities
- Add users by email
- Assign roles
- Limit department/location access
- Send invitation emails
- Activate/deactivate users

#### User Statistics
- Total, active, inactive
- By role, department, location
- Recent logins

### 7. Afghan Shamsi Calendar

#### Features
- Gregorian ↔ Shamsi conversion
- Month names in Pashto/Dari/English
- Leave visualization on calendar
- Afghan public holidays
- Dual calendar display

#### Month Names (Pashto/Dari)
حمل، ثور، جوزا، سرطان، اسد، سنبله، میزان، عقرب، قوس، جدی، دلو، حوت

### 8. Multi-Language Support

#### Languages
- 🇬🇧 English (LTR)
- 🇦🇫 Pashto (RTL)
- 🇦🇫 Dari (RTL)

#### Features
- Complete UI translation
- RTL layout support
- Font support for Pashto/Dari scripts
- Language switcher in header
- Per-user language preference

### 9. System Settings & Branding

#### Configurable
- App name (EN/PS/DA)
- Two logos (left & right)
- Light/Dark mode
- Default language
- Enable/disable features

#### Backup & Recovery
- One-click backup
- Export to Drive
- Restore from backup
- Scheduled backups

### 10. Email Notifications

#### Notification Points
1. **On Submission**: Employee receives confirmation
2. **HR Decision**: Employee + next approver notified
3. **Dept Manager Decision**: Employee + HR + Site Manager notified
4. **Site Manager Decision**: Employee + HR notified (final)

#### Email Features
- HTML formatted
- Professional templates
- Request details included
- Approval history shown
- All emails logged

### 11. Audit & Security

#### Audit Logging
- Every action logged
- User, timestamp, action, entity
- Details and context
- Searchable and filterable
- Export capability

#### Security Features
- Role-based access control (RBAC)
- Sheet-level protection
- Input validation & sanitization
- File type validation
- Activity monitoring

---

## 📊 Database Schema

### Sheets Structure

| Sheet Name | Purpose |
|------------|---------|
| **Sheet6** | Employee master data (dynamic fields) |
| **Leave_Requests** | Leave applications with workflow |
| **Transfer_Requests** | Transfer/rotation applications |
| **User Roles** | User authentication & permissions |
| **System_Settings** | App configuration |
| **Audit_Logs** | Activity tracking |
| **Communication_Posts** | Internal wall posts & comments |
| **Field_Configuration** | Dynamic field metadata |

---

## 🚀 Quick Start

### Prerequisites

1. Google Account with access to:
   - Google Sheets
   - Google Drive
   - Google Apps Script
   - Gmail

2. Spreadsheet ID: `1MRbD5K_8VMPhA9VyUIs8057jbiDIKNwtE101MIR0z7U`
3. Drive Folder ID: `11f4gAN_QOa7BbCB5MjuT0aa5S3sN3bm0`

### Installation Steps

1. **Open Spreadsheet**
   ```
   https://docs.google.com/spreadsheets/d/1MRbD5K_8VMPhA9VyUIs8057jbiDIKNwtE101MIR0z7U/edit
   ```

2. **Open Apps Script**
   - Extensions → Apps Script

3. **Upload Files**
   - Copy all .gs files to Apps Script editor
   - Copy all .html files to Apps Script editor

4. **Initialize System**
   ```javascript
   // Run this function
   initializeSystem()
   ```

5. **Deploy as Web App**
   - Deploy → New deployment
   - Type: Web app
   - Execute as: Me
   - Access: Anyone with Google account
   - Deploy

6. **Access System**
   - Open Web App URL
   - Sign in with Google account

### First Login

1. Login with: `sameemkhan.2000@gmail.com`
2. You'll have HR Manager role
3. Configure system settings
4. Add employees
5. Create users

---

## 📖 Documentation

### Available Guides

1. **DEPLOYMENT_GUIDE.md** - Complete deployment instructions
2. **README.md** - This file (system overview)
3. **API_REFERENCE.md** - API documentation (if needed)

### Code Documentation

All functions are documented with:
- Purpose description
- Parameters
- Return values
- Usage examples

---

## 🧪 Testing

### Test Functions

```javascript
// Test system initialization
testSystem()

// Test authentication
authenticateUser()

// Test leave request
createLeaveRequest({
  'Leave Type': 'Hourly',
  'Start Date': '2026-01-28',
  'From Time': '10:00',
  'To Time': '13:00',
  'Reason': 'Medical appointment'
})
```

### Test Scenarios

1. ✅ Employee submits leave request
2. ✅ HR approves → Dept Manager notified
3. ✅ Dept Manager approves → Site Manager notified
4. ✅ Site Manager approves → Final approval
5. ✅ All emails sent correctly
6. ✅ Audit logs created

---

## 🔧 Configuration

### Update Configuration

Edit `Config.gs`:

```javascript
const CONFIG = {
  SHEET_ID: 'YOUR_SHEET_ID',
  DRIVE_FOLDER_ID: 'YOUR_FOLDER_ID',
  HR_EMAIL: 'your-hr@email.com',
  // ... other settings
};
```

### System Settings

Configure via UI:
- Settings → System Settings
- Update app names, logos, theme
- Enable/disable features

---

## 📞 Support & Contact

### Developer Information

**صمیم خپلواک | Sameem Khpalwak Garanday**

- **Title**: Senior HR Systems Architect & SHRM-Certified HR Professional
- **Experience**: 15+ Years of HR Leadership in Regional Operations | Remote | Oil & Gas

#### Contact Details

- **WhatsApp**: 
  - +93 780 808 184
  - +93 790 117 623

- **Website**: https://sameemkhpalwak.lovable.app

- **Email**:
  - sameemullah@usa.com
  - sameemkhan.2000@gmail.com

- **LinkedIn**: https://linkedin.com/in/sameemkg

---

## 📝 License

**Proprietary** - Amu Darya Oil Project

This system is developed exclusively for the Amu Darya Oil Project and is not licensed for use by other organizations without explicit permission.

---

## 🎯 Project Goals Achieved

✅ **HR-Centric**: HR has supreme operational authority  
✅ **Strict Workflow**: 3-stage approval enforced  
✅ **Afghan Context**: Shamsi calendar, Pashto/Dari, RTL  
✅ **Fully Auditable**: Complete activity logging  
✅ **Production-Ready**: Enterprise-grade security  
✅ **Zero Dependencies**: 100% Google ecosystem  
✅ **Extensible**: Dynamic fields, configurable  
✅ **User-Friendly**: Intuitive interface, multi-language  

---

## 🚫 Non-Goals

This system does NOT include:
- ❌ Payroll processing
- ❌ Accounting/Finance
- ❌ Biometric attendance
- ❌ Oil & gas technical compliance
- ❌ External integrations

---

## 📊 System Statistics

- **Backend Files**: 15 Google Apps Script files
- **Frontend Files**: 4 HTML files
- **Total Lines of Code**: ~5,000+
- **Database Sheets**: 8 sheets
- **User Roles**: 6 roles
- **Leave Types**: 9 types
- **Transfer Types**: 5 types
- **Languages**: 3 languages
- **Email Templates**: 10+ templates

---

## 🔄 Version History

### Version 1.0.0 (January 2026)
- Initial production release
- All core features implemented
- Full documentation provided
- Tested and ready for deployment

---

## 🙏 Acknowledgments

Developed for the **Amu Darya Oil Project** with dedication to excellence in HR management systems.

Special thanks to the HR team for their requirements and feedback.

---

**End of README**

For deployment instructions, see [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)
