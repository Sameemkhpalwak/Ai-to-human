/**
 * Calendar Service Module
 * Handles Afghan Shamsi (Solar Hijri) calendar integration
 */

/**
 * Get calendar data for a month
 */
function getCalendarMonth(year, month, calendarType = 'gregorian') {
  try {
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (!userInfo) {
      return errorResponse('User not authenticated');
    }
    
    let dates = [];
    
    if (calendarType === 'shamsi') {
      // Generate Shamsi calendar dates
      dates = generateShamsiMonth(year, month);
    } else {
      // Generate Gregorian calendar dates
      dates = generateGregorianMonth(year, month);
    }
    
    // Get leave requests for this month
    const leaveSheet = getSheet(CONFIG.LEAVE_SHEET);
    const leaveRequests = sheetToObjects(leaveSheet);
    
    // Filter approved leaves
    const approvedLeaves = leaveRequests.filter(req => 
      req.Status === CONFIG.APPROVAL_STATUS.SITE_APPROVED || 
      req.Status === CONFIG.APPROVAL_STATUS.FINAL_APPROVED
    );
    
    // Mark dates with leaves
    dates.forEach(date => {
      const leavesOnDate = approvedLeaves.filter(leave => {
        const startDate = new Date(leave['Start Date']);
        const endDate = new Date(leave['End Date']);
        const currentDate = new Date(date.gregorianDate);
        
        return currentDate >= startDate && currentDate <= endDate;
      });
      
      date.leaves = leavesOnDate.map(leave => ({
        employeeName: leave['Employee Name'],
        leaveType: leave['Leave Type'],
        requestId: leave['Request ID']
      }));
      
      date.hasLeave = leavesOnDate.length > 0;
    });
    
    return successResponse({
      year: year,
      month: month,
      calendarType: calendarType,
      dates: dates
    });
    
  } catch (error) {
    logError(error, 'getCalendarMonth');
    return errorResponse('Failed to retrieve calendar data', error.message);
  }
}

/**
 * Generate Gregorian month dates
 */
function generateGregorianMonth(year, month) {
  const dates = [];
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const daysInMonth = lastDay.getDate();
  
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month - 1, day);
    dates.push({
      day: day,
      dayOfWeek: date.getDay(),
      dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
      gregorianDate: formatDate(date, 'YYYY-MM-DD'),
      shamsiDate: gregorianToShamsi(date),
      isWeekend: date.getDay() === 0 || date.getDay() === 6,
      isToday: formatDate(date, 'YYYY-MM-DD') === formatDate(new Date(), 'YYYY-MM-DD')
    });
  }
  
  return dates;
}

/**
 * Generate Shamsi month dates (approximation)
 */
function generateShamsiMonth(year, month) {
  const dates = [];
  
  // Determine days in Shamsi month
  let daysInMonth = 31;
  if (month >= 7 && month <= 11) {
    daysInMonth = 30;
  } else if (month === 12) {
    // Check for leap year (simplified)
    daysInMonth = isShamsiLeapYear(year) ? 30 : 29;
  }
  
  for (let day = 1; day <= daysInMonth; day++) {
    // Approximate Gregorian conversion
    const gregorianDate = shamsiToGregorian(year, month, day);
    const date = new Date(gregorianDate);
    
    dates.push({
      day: day,
      dayOfWeek: date.getDay(),
      dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
      gregorianDate: formatDate(date, 'YYYY-MM-DD'),
      shamsiDate: `${year}/${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}`,
      isWeekend: date.getDay() === 0 || date.getDay() === 6,
      isToday: formatDate(date, 'YYYY-MM-DD') === formatDate(new Date(), 'YYYY-MM-DD')
    });
  }
  
  return dates;
}

/**
 * Convert Shamsi to Gregorian (simplified approximation)
 */
function shamsiToGregorian(sYear, sMonth, sDay) {
  // This is a simplified conversion
  // For production, use a proper Persian calendar library
  
  let gYear = sYear + 621;
  if (sMonth > 10 || (sMonth === 10 && sDay > 10)) {
    gYear++;
  }
  
  // Approximate day of year
  let dayOfYear = 0;
  for (let m = 1; m < sMonth; m++) {
    if (m <= 6) {
      dayOfYear += 31;
    } else if (m <= 11) {
      dayOfYear += 30;
    } else {
      dayOfYear += isShamsiLeapYear(sYear) ? 30 : 29;
    }
  }
  dayOfYear += sDay;
  
  // Convert to Gregorian
  const gDate = new Date(gYear, 0, 1);
  gDate.setDate(gDate.getDate() + dayOfYear + 79); // Approximate offset
  
  return formatDate(gDate, 'YYYY-MM-DD');
}

/**
 * Check if Shamsi year is leap year
 */
function isShamsiLeapYear(year) {
  // 33-year cycle algorithm (simplified)
  const breaks = [1, 5, 9, 13, 17, 22, 26, 30];
  const cycle = year % 33;
  return breaks.includes(cycle);
}

/**
 * Get month names
 */
function getMonthNames(calendarType = 'gregorian', language = 'en') {
  if (calendarType === 'shamsi') {
    return getAfghanMonthNames(language);
  } else {
    const months = {
      en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      ps: ['جنوري', 'فبروري', 'مارچ', 'اپریل', 'می', 'جون', 'جولای', 'اګست', 'سپتمبر', 'اکتوبر', 'نومبر', 'دسمبر'],
      da: ['جنوری', 'فبروری', 'مارچ', 'اپریل', 'می', 'جون', 'جولای', 'اگست', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر']
    };
    return months[language] || months.en;
  }
}

/**
 * Get current date in both calendars
 */
function getCurrentDate() {
  const now = new Date();
  return successResponse({
    gregorian: {
      date: formatDate(now, 'YYYY-MM-DD'),
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      formatted: now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    },
    shamsi: {
      date: gregorianToShamsi(now),
      formatted: formatShamsiDate(now, 'ps')
    }
  });
}

/**
 * Format Shamsi date
 */
function formatShamsiDate(date, language = 'ps') {
  const shamsiDate = gregorianToShamsi(date);
  const parts = shamsiDate.split('/');
  const year = parts[0];
  const month = parseInt(parts[1]);
  const day = parts[2];
  
  const monthNames = getAfghanMonthNames(language);
  const monthName = monthNames[month - 1];
  
  if (language === 'ps' || language === 'da') {
    return `${day} ${monthName} ${year}`;
  } else {
    return `${monthName} ${day}, ${year}`;
  }
}

/**
 * Get holidays (Afghan public holidays)
 */
function getAfghanHolidays(year) {
  // This is a simplified list - should be updated annually
  const holidays = [
    { date: `${year}-01-01`, name: 'New Year\'s Day', namePashto: 'د نوي کال ورځ', nameDari: 'روز سال نو' },
    { date: `${year}-03-21`, name: 'Nowruz (Afghan New Year)', namePashto: 'نوروز', nameDari: 'نوروز' },
    { date: `${year}-04-28`, name: 'Victory Day', namePashto: 'د بریا ورځ', nameDari: 'روز پیروزی' },
    { date: `${year}-08-19`, name: 'Independence Day', namePashto: 'د خپلواکۍ ورځ', nameDari: 'روز استقلال' }
    // Add more holidays as needed
  ];
  
  return successResponse(holidays);
}
