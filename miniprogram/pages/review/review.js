// 家长审核页面
const app = getApp();
const data = require('../../utils/data');
const storage = require('../../utils/storage');

Page({
  data: {
    auth: false,
    password: '',
    errorMsg: '',
    dateText: '',
    weekdayText: '',
    canPrev: false,
    canNext: false,
    doneCount: 0,
    pendingCount: 0,
    verifiedCount: 0,
    doneTasks: [],
    verifiedTasks: [],
    pendingTasks: [],
    noRecords: false,
  },

  onShow() {
    this.loadData();
  },

  loadData() {
    const date = app.globalData.reviewDate || data.getToday();
    app.globalData.reviewDate = date;
    const auth = app.globalData.reviewAuth || false;

    if (!auth) {
      this.setData({ auth: false });
      return;
    }

    const tasks = data.getTasksForDate(date);
    const record = storage.getDailyRecord(date);
    const dateIdx = data.ALL_DATES.indexOf(date);

    if (tasks.length === 0) {
      this.setData({
        auth: true,
        dateText: data.formatDateCN(date),
        noRecords: true,
        canPrev: dateIdx > 0,
        canNext: dateIdx < data.ALL_DATES.length - 1,
      });
      return;
    }

    if (!record) {
      this.setData({
        auth: true,
        dateText: data.formatDateCN(date),
        weekdayText: data.getDayOfWeekCN(date),
        noRecords: true,
        canPrev: dateIdx > 0,
        canNext: dateIdx < data.ALL_DATES.length - 1,
      });
      return;
    }

    const doneTasks = record.tasks.filter(t => t.status === 'done').map(t => {
      const pt = tasks.find(x => x.taskId === t.taskId);
      const time = t.completedAt
        ? new Date(t.completedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
        : '';
      return { ...t, name: pt ? pt.name : t.taskId, time };
    });

    const verifiedTasks = record.tasks.filter(t => t.status === 'verified').map(t => {
      const pt = tasks.find(x => x.taskId === t.taskId);
      return { ...t, name: pt ? pt.name : t.taskId };
    });

    const pendingTasks = tasks.filter(task => {
      const r = record.tasks.find(t => t.taskId === task.taskId);
      return !r || r.status === 'pending';
    });

    this.setData({
      auth: true,
      dateText: data.formatDateCN(date),
      weekdayText: data.getDayOfWeekCN(date),
      canPrev: dateIdx > 0,
      canNext: dateIdx < data.ALL_DATES.length - 1,
      doneCount: doneTasks.length + verifiedTasks.length,
      pendingCount: pendingTasks.length,
      verifiedCount: verifiedTasks.length,
      doneTasks,
      verifiedTasks,
      pendingTasks,
      noRecords: false,
    });
  },

  onPwdInput(e) {
    this.setData({ password: e.detail.value, errorMsg: '' });
  },

  doLogin() {
    if (storage.verifyPwd(this.data.password)) {
      app.globalData.reviewAuth = true;
      this.setData({ auth: true, errorMsg: '' });
      this.loadData();
    } else {
      this.setData({ errorMsg: '密码错误，请重试' });
    }
  },

  verifyAll() {
    storage.verifyAllDone(app.globalData.reviewDate);
    wx.showToast({ title: '全部审核通过！', icon: 'success' });
    this.loadData();
  },

  goPrev() {
    const dateIdx = data.ALL_DATES.indexOf(app.globalData.reviewDate);
    if (dateIdx > 0) {
      app.globalData.reviewDate = data.ALL_DATES[dateIdx - 1];
      this.loadData();
    }
  },

  goNext() {
    const dateIdx = data.ALL_DATES.indexOf(app.globalData.reviewDate);
    if (dateIdx < data.ALL_DATES.length - 1) {
      app.globalData.reviewDate = data.ALL_DATES[dateIdx + 1];
      this.loadData();
    }
  },
});
