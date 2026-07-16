// 存储工具函数
const RECORDS_KEY = 'hw-records';
const CONFIG_KEY = 'hw-config';

function getRecords() {
  try {
    return wx.getStorageSync(RECORDS_KEY) || [];
  } catch (e) {
    return [];
  }
}

function setRecords(records) {
  wx.setStorageSync(RECORDS_KEY, records);
}

function getDailyRecord(date) {
  return getRecords().find(r => r.date === date) || null;
}

function updateTaskStatus(date, taskId, status) {
  let records = getRecords();
  let record = records.find(r => r.date === date);
  if (!record) {
    record = { date, tasks: [], allVerified: false };
    records.push(record);
  }
  const idx = record.tasks.findIndex(t => t.taskId === taskId);
  const now = new Date().toISOString();
  if (idx >= 0) {
    record.tasks[idx].status = status;
    if (status === 'done') record.tasks[idx].completedAt = now;
    if (status === 'verified') record.tasks[idx].verifiedAt = now;
  } else {
    record.tasks.push({
      taskId, status,
      completedAt: status === 'done' ? now : undefined,
      verifiedAt: status === 'verified' ? now : undefined
    });
  }
  record.allVerified = record.tasks.length > 0 && record.tasks.every(t => t.status === 'verified');
  setRecords(records);
}

function verifyAllDone(date) {
  const records = getRecords();
  const record = records.find(r => r.date === date);
  if (!record) return;
  const now = new Date().toISOString();
  record.tasks.forEach(t => {
    if (t.status === 'done') {
      t.status = 'verified';
      t.verifiedAt = now;
    }
  });
  record.allVerified = record.tasks.every(t => t.status === 'verified');
  setRecords(records);
}

// 密码管理
function hashPwd(p) {
  let h = 0;
  for (let i = 0; i < p.length; i++) {
    h = ((h << 5) - h) + p.charCodeAt(i);
    h |= 0;
  }
  return h.toString(16);
}

function getConfig() {
  try {
    return wx.getStorageSync(CONFIG_KEY) || {};
  } catch (e) {
    return {};
  }
}

function setConfig(config) {
  wx.setStorageSync(CONFIG_KEY, config);
}

function getParentPwd() {
  return getConfig().parentPassword || '';
}

function setParentPwd(p) {
  const c = getConfig();
  c.parentPassword = hashPwd(p);
  setConfig(c);
}

function verifyPwd(input) {
  const h = getParentPwd();
  return h && hashPwd(input) === h;
}

module.exports = {
  getRecords,
  setRecords,
  getDailyRecord,
  updateTaskStatus,
  verifyAllDone,
  getConfig,
  setConfig,
  getParentPwd,
  setParentPwd,
  verifyPwd,
};
