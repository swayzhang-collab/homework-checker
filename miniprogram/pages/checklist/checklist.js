// 今日打卡页面
const app = getApp();
const data = require('../../utils/data');
const storage = require('../../utils/storage');

const CAT_ICONS = {
  '语文-古诗': '📖', '语文-阅读': '📚', '语文-表演视频': '🎬', '语文-社会课堂': '🏛️',
  '数学-计算': '🔢', '数学-阅读': '📐', '数学-评价表': '📝',
  '英语-阅读': '📰', '英语-字帖': '✍️', '英语-音标': '🔊',
  '地理': '🌍', '历史': '🏺', '生物': '🌿', '体育锻炼': '🏃', 'XES作业': '📋'
};

const CAT_ORDER = [
  '语文-古诗', '语文-阅读', '语文-表演视频', '语文-社会课堂',
  '数学-计算', '数学-阅读', '数学-评价表',
  '英语-阅读', '英语-字帖', '英语-音标',
  '地理', '历史', '生物', '体育锻炼', 'XES作业'
];

Page({
  data: {
    dateText: '',
    weekdayText: '',
    isToday: false,
    outOfRange: false,
    canPrev: false,
    canNext: false,
    progressPercent: 0,
    doneCount: 0,
    totalCount: 0,
    allDone: false,
    groupedTasks: [],
    tasks: [],
  },

  onShow() {
    this.loadData();
  },

  loadData() {
    const date = app.globalData.checklistDate || data.getToday();
    app.globalData.checklistDate = date;

    if (!data.isDateInRange(date)) {
      this.setData({
        outOfRange: true,
        dateText: data.formatDateCN(date),
      });
      return;
    }

    const tasks = data.getTasksForDate(date);
    if (tasks.length === 0) {
      this.setData({
        tasks: [],
        dateText: data.formatDateCN(date),
        weekdayText: data.getDayOfWeekCN(date),
        isToday: date === data.getToday(),
        canPrev: data.ALL_DATES.indexOf(date) > 0,
        canNext: data.ALL_DATES.indexOf(date) < data.ALL_DATES.length - 1,
        outOfRange: false,
        groupedTasks: [],
        doneCount: 0,
        totalCount: 0,
      });
      return;
    }

    const record = storage.getDailyRecord(date);
    const taskRecords = record ? record.tasks : [];

    const getStatus = (tid) => {
      const r = taskRecords.find(t => t.taskId === tid);
      return r ? r.status : 'pending';
    };

    const doneCount = tasks.filter(t => {
      const s = getStatus(t.taskId);
      return s === 'done' || s === 'verified';
    }).length;
    const total = tasks.length;

    // 按类别分组
    const groups = new Map();
    tasks.forEach(t => {
      if (!groups.has(t.category)) groups.set(t.category, []);
      groups.get(t.category).push({
        ...t,
        status: getStatus(t.taskId),
      });
    });

    const groupedTasks = [];
    const renderedCats = new Set();

    CAT_ORDER.forEach(cat => {
      if (groups.has(cat) && !renderedCats.has(cat)) {
        renderedCats.add(cat);
        const items = groups.get(cat);
        groupedTasks.push({
          category: cat,
          icon: CAT_ICONS[cat] || '📌',
          freq: items[0].freq || '每天',
          tasks: items,
        });
      }
    });

    groups.forEach((items, cat) => {
      if (!renderedCats.has(cat)) {
        renderedCats.add(cat);
        groupedTasks.push({
          category: cat,
          icon: CAT_ICONS[cat] || '📌',
          freq: items[0].freq || '每天',
          tasks: items,
        });
      }
    });

    const dateIdx = data.ALL_DATES.indexOf(date);

    this.setData({
      dateText: data.formatDateCN(date),
      weekdayText: data.getDayOfWeekCN(date),
      isToday: date === data.getToday(),
      outOfRange: false,
      canPrev: dateIdx > 0,
      canNext: dateIdx < data.ALL_DATES.length - 1,
      progressPercent: total > 0 ? Math.round(doneCount / total * 100) : 0,
      doneCount,
      totalCount: total,
      allDone: doneCount === total,
      groupedTasks,
      tasks,
    });
  },

  toggleTask(e) {
    const { taskid, status } = e.currentTarget.dataset;
    if (status === 'verified') return;
    const newStatus = status === 'pending' ? 'done' : 'pending';
    storage.updateTaskStatus(app.globalData.checklistDate, taskid, newStatus);
    this.loadData();
  },

  goPrev() {
    const dateIdx = data.ALL_DATES.indexOf(app.globalData.checklistDate);
    if (dateIdx > 0) {
      app.globalData.checklistDate = data.ALL_DATES[dateIdx - 1];
      this.loadData();
    }
  },

  goNext() {
    const dateIdx = data.ALL_DATES.indexOf(app.globalData.checklistDate);
    if (dateIdx < data.ALL_DATES.length - 1) {
      app.globalData.checklistDate = data.ALL_DATES[dateIdx + 1];
      this.loadData();
    }
  },
});
