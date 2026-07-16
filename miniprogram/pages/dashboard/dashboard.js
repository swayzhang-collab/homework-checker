// 完成情况页面
const app = getApp();
const data = require('../../utils/data');
const storage = require('../../utils/storage');

Page({
  data: {
    hasData: false,
    view: 'overview',
    compRate: 0,
    verifRate: 0,
    verified: 0,
    recordDays: 0,
    doneOnly: 0,
    pending: 0,
    catBars: [],
    weekBars: [],
    trendBars: [],
    recentRecords: [],
    oneTimeTasks: [],
  },

  onShow() {
    this.loadData();
  },

  loadData() {
    const records = storage.getRecords();

    if (records.length === 0) {
      this.setData({ hasData: false });
      return;
    }

    const totalTasks = records.reduce((s, r) => s + r.tasks.length, 0);
    const completed = records.reduce((s, r) => s + r.tasks.filter(t => t.status === 'done' || t.status === 'verified').length, 0);
    const verified = records.reduce((s, r) => s + r.tasks.filter(t => t.status === 'verified').length, 0);
    const compRate = totalTasks > 0 ? Math.round(completed / totalTasks * 100) : 0;
    const verifRate = completed > 0 ? Math.round(verified / completed * 100) : 0;
    const pending = totalTasks - completed;
    const doneOnly = completed - verified;

    // 类别统计
    const catMap = new Map();
    records.forEach(r => r.tasks.forEach(t => {
      const parts = t.taskId.split('-');
      let cat = parts.length >= 2 ? parts.slice(1, -1).join('-') : '其他';
      if (parts.length === 2) cat = parts[1];
      if (!catMap.has(cat)) catMap.set(cat, { done: 0, total: 0 });
      const c = catMap.get(cat);
      c.total++;
      if (t.status === 'done' || t.status === 'verified') c.done++;
    }));

    const cats = Array.from(catMap.entries());
    const maxTotal = Math.max(...cats.map(([, d]) => d.total), 1);
    const catBars = cats.map(([name, d]) => ({
      name,
      shortName: name.length > 4 ? name.slice(0, 4) + '..' : name,
      doneH: d.done / maxTotal * 170,
      undH: (d.total - d.done) / maxTotal * 170,
      stackH: d.total / maxTotal * 170,
    }));

    // 周报统计
    const weekMap = new Map();
    records.forEach(r => {
      const d = new Date(r.date + 'T00:00:00');
      const day = d.getDay();
      const mon = new Date(d);
      mon.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
      const wk = mon.toISOString().split('T')[0];
      if (!weekMap.has(wk)) weekMap.set(wk, { done: 0, total: 0, verified: 0 });
      const w = weekMap.get(wk);
      w.total += r.tasks.length;
      w.done += r.tasks.filter(t => t.status === 'done' || t.status === 'verified').length;
      w.verified += r.tasks.filter(t => t.status === 'verified').length;
    });

    const weeks = Array.from(weekMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    const maxW = Math.max(...weeks.map(([, d]) => d.total), 1);
    const weekBars = weeks.map(([wk, d]) => ({
      wk,
      label: wk.slice(5),
      doneH: d.done / maxW * 170,
      verH: d.verified / maxW * 170,
      maxH: d.total / maxW * 170,
    }));

    // 趋势统计
    const dailyData = data.ALL_DATES.map(date => {
      const r = records.find(rec => rec.date === date);
      if (!r) return { date, done: 0, total: data.getTasksForDate(date).length };
      const done = r.tasks.filter(t => t.status === 'done' || t.status === 'verified').length;
      return { date, done, total: r.tasks.length };
    }).filter(d => d.total > 0);

    const trendBars = dailyData.map(d => {
      const rate = d.total > 0 ? Math.round(d.done / d.total * 100) : 0;
      return {
        date: d.date,
        dateLabel: d.date.slice(5),
        rate,
        barH: Math.max(rate / 100 * 140, 2),
      };
    });

    // 最近记录
    const recentRecords = records
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 7)
      .map(r => {
        const done = r.tasks.filter(t => t.status === 'done' || t.status === 'verified').length;
        const total = r.tasks.length;
        return {
          date: r.date,
          done,
          total,
          percent: total > 0 ? Math.round(done / total * 100) : 0,
          allVerified: r.allVerified,
        };
      });

    // 一次性/持续任务
    const oneTimeTasks = data.ONE_TIME_TASKS.map(t => {
      const record = records.find(r => r.tasks.find(rt => rt.taskId && rt.taskId.includes(t.id)));
      let status = 'pending';
      if (record) {
        const rt = record.tasks.find(rt => rt.taskId && rt.taskId.includes(t.id));
        if (rt) status = rt.status;
      }
      return { ...t, status };
    });

    this.setData({
      hasData: true,
      compRate,
      verifRate,
      verified,
      recordDays: records.length,
      doneOnly,
      pending,
      catBars,
      weekBars,
      trendBars,
      recentRecords,
      oneTimeTasks,
    });
  },

  switchView(e) {
    this.setData({ view: e.currentTarget.dataset.view });
  },

  toggleOneTime(e) {
    const { id, status } = e.currentTarget.dataset;
    const records = storage.getRecords();
    const today = data.getToday();
    let record = records.find(r => r.date === today);
    if (!record) {
      record = { date: today, tasks: [], allVerified: false };
      records.push(record);
    }
    const existing = record.tasks.find(t => t.taskId === today + '-' + id);
    if (existing) {
      if (existing.status === 'pending') existing.status = 'done';
      else if (existing.status === 'done') existing.status = 'pending';
    } else {
      record.tasks.push({ taskId: today + '-' + id, status: 'done' });
    }
    storage.setRecords(records);
    this.loadData();
  },
});
