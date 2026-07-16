// app.js
App({
  globalData: {
    checklistDate: '',
    reviewDate: '',
    reviewAuth: false,
  },

  onLaunch() {
    const { getToday, isDateInRange, DATE_RANGE_START, DATE_RANGE_END } = require('./utils/data');
    const today = getToday();
    let checklistDate = today;
    if (today < DATE_RANGE_START) checklistDate = DATE_RANGE_START;
    else if (today > DATE_RANGE_END) checklistDate = DATE_RANGE_END;
    this.globalData.checklistDate = checklistDate;
    this.globalData.reviewDate = checklistDate;
  }
});
