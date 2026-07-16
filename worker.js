export default {
  async fetch(request) {
    return new Response(`<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<meta name="theme-color" content="#667eea">
<title>点点作业打卡</title>
<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
:root {
  --primary: #667eea; --primary-dark: #764ba2;
  --success: #22c55e; --warning: #f59e0b; --danger: #ef4444;
  --bg: #f5f5fa; --card: #ffffff; --text: #333; --text2: #888;
}
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background: var(--bg); color: var(--text);
  -webkit-font-smoothing: antialiased; overflow-x: hidden; min-height: 100vh;
}
#app { min-height: 100vh; display: flex; flex-direction: column; }
.main { flex: 1; padding-bottom: 75px; }

/* Bottom Nav */
.bottom-nav {
  position: fixed; bottom: 0; left: 0; right: 0; z-index: 100;
  display: flex; justify-content: space-around; align-items: center;
  background: rgba(255,255,255,0.94); backdrop-filter: blur(20px);
  border-top: 1px solid rgba(0,0,0,0.06);
  padding: 8px 0 calc(8px + env(safe-area-inset-bottom, 0px));
}
.nav-item {
  display: flex; flex-direction: column; align-items: center; gap: 3px;
  padding: 4px 12px; cursor: pointer; color: #aaa; transition: all 0.2s;
  background: none; border: none; font-family: inherit; font-size: 11px;
  position: relative;
}
.nav-item.active { color: var(--primary); font-weight: 600; }
.nav-item .nav-icon { font-size: 22px; transition: transform 0.2s; }
.nav-item.active .nav-icon { transform: scale(1.15); }
.nav-item.active::before {
  content: ''; position: absolute; top: -1px; left: 50%; transform: translateX(-50%);
  width: 24px; height: 3px; background: var(--primary); border-radius: 0 0 3px 3px;
}

/* Page Common */
.page { display: none; max-width: 720px; margin: 0 auto; padding: 20px 16px 60px; }
.page.active { display: block; animation: pageIn 0.3s ease; }
@keyframes pageIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

/* Checklist */
.page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 10px; }
.app-title { font-size: 26px; font-weight: 800; background: linear-gradient(135deg, #667eea, #764ba2); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.date-nav { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
.date-nav-arrow { width: 36px; height: 36px; border-radius: 50%; border: 2px solid #e0e0e8; background: #fff; font-size: 16px; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #666; transition: all 0.2s; }
.date-nav-arrow:hover { border-color: #667eea; color: #667eea; }
.date-nav-arrow:disabled { opacity: 0.3; cursor: default; }
.date-text { font-size: 18px; font-weight: 700; color: #333; min-width: 140px; text-align: center; }
.weekday { font-size: 13px; color: #fff; background: linear-gradient(135deg, #667eea, #764ba2); padding: 3px 10px; border-radius: 20px; font-weight: 600; margin-left: 8px; }
.progress-row { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; }
.progress-bar { flex: 1; height: 10px; background: #e8e8f0; border-radius: 10px; overflow: hidden; }
.progress-fill { height: 100%; background: linear-gradient(90deg, #43e97b, #38f9d7); border-radius: 10px; transition: width 0.4s ease; }
.progress-text { font-size: 13px; color: #888; white-space: nowrap; font-weight: 500; }
.all-done-banner { background: linear-gradient(135deg, #f6d365, #fda085); color: #fff; padding: 14px 18px; border-radius: 16px; font-size: 16px; font-weight: 700; text-align: center; margin-bottom: 16px; box-shadow: 0 4px 15px rgba(253,160,133,0.4); }

/* Category Group */
.cat-group { margin-bottom: 20px; }
.cat-header { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; padding: 0 4px; }
.cat-icon { font-size: 20px; }
.cat-name { font-size: 15px; font-weight: 700; color: #555; }
.cat-freq { font-size: 11px; color: #999; background: #f0f0f5; padding: 2px 8px; border-radius: 10px; margin-left: auto; }

.task-list { display: flex; flex-direction: column; gap: 8px; }
.task-item { display: flex; align-items: center; gap: 12px; padding: 14px 16px; background: #fff; border-radius: 14px; cursor: pointer; transition: all 0.25s; border: 2px solid transparent; box-shadow: 0 2px 8px rgba(0,0,0,0.04); user-select: none; }
.task-item:hover { transform: translateY(-1px); box-shadow: 0 4px 16px rgba(0,0,0,0.08); }
.task-item.done { background: #f0fdf4; border-color: #86efac; }
.task-item.verified { background: #f0f4ff; border-color: #a5b4fc; cursor: default; }
.checkbox { width: 30px; height: 30px; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; transition: all 0.25s; font-weight: 700; }
.checkbox.pending { border: 2.5px solid #d0d0dd; background: #fafafa; }
.checkbox.done { background: #22c55e; color: #fff; }
.checkbox.verified { background: #6366f1; color: #fff; }
.task-info { flex: 1; min-width: 0; }
.task-name { font-size: 15px; font-weight: 600; color: #333; }
.task-desc { font-size: 12px; color: #999; margin-top: 2px; }
.badge { font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 20px; white-space: nowrap; flex-shrink: 0; }
.badge.pending { background: #fef3c7; color: #d97706; }
.badge.done { background: #dcfce7; color: #16a34a; }
.badge.verified { background: #e0e7ff; color: #4f46e5; }
.footer-hint { text-align: center; margin-top: 24px; font-size: 13px; color: #bbb; }

/* Parent Review */
.login-card { display: flex; flex-direction: column; align-items: center; padding: 60px 20px; text-align: center; }
.login-card h2 { font-size: 24px; color: #333; margin: 12px 0 8px; }
.login-hint { color: #888; font-size: 14px; margin-bottom: 28px; }
.pwd-group { display: flex; gap: 10px; width: 100%; max-width: 340px; }
.pwd-input { flex: 1; padding: 12px 16px; border: 2px solid #e0e0e8; border-radius: 12px; font-size: 16px; outline: none; transition: border-color 0.2s; }
.pwd-input:focus { border-color: #667eea; }
.login-btn { padding: 12px 28px; background: linear-gradient(135deg, #667eea, #764ba2); color: #fff; border: none; border-radius: 12px; font-size: 16px; font-weight: 600; cursor: pointer; font-family: inherit; }
.login-btn:hover { opacity: 0.9; }
.error-msg { color: #ef4444; font-size: 14px; margin-top: 12px; }
.review-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 8px; }
.review-header h2 { font-size: 24px; font-weight: 700; color: #333; }
.review-date-nav { display: flex; align-items: center; gap: 6px; }
.review-date { font-size: 14px; color: #888; font-weight: 500; }
.review-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; }
.stat-card { display: flex; flex-direction: column; align-items: center; padding: 18px 12px; border-radius: 16px; background: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
.stat-num { font-size: 32px; font-weight: 800; }
.stat-label { font-size: 13px; color: #888; margin-top: 4px; }
.review-section { margin-bottom: 18px; }
.section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; padding: 0 4px; }
.section-header h3 { font-size: 15px; color: #555; }
.verify-all-btn { padding: 8px 16px; background: linear-gradient(135deg, #22c55e, #16a34a); color: #fff; border: none; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit; }
.verify-all-btn:hover { opacity: 0.9; }
.task-review-list { display: flex; flex-direction: column; gap: 6px; }
.review-item { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-radius: 12px; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,0.04); }
.review-item.done { border-left: 4px solid #22c55e; }
.review-item.verified { border-left: 4px solid #6366f1; background: #f8f9ff; }
.review-item.pending { border-left: 4px solid #f59e0b; opacity: 0.7; }
.review-name { flex: 1; font-size: 14px; font-weight: 500; color: #333; }
.review-time { font-size: 12px; color: #aaa; white-space: nowrap; }
.review-status-tag { font-size: 11px; padding: 2px 8px; border-radius: 10px; background: #fef3c7; color: #d97706; font-weight: 600; }

/* Dashboard */
.dash-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; flex-wrap: wrap; gap: 10px; }
.dash-header h2 { font-size: 24px; font-weight: 700; color: #333; }
.view-tabs { display: flex; gap: 4px; background: #f0f0f5; padding: 3px; border-radius: 12px; }
.tab-btn { padding: 7px 14px; border: none; border-radius: 10px; font-size: 13px; font-weight: 500; color: #888; background: transparent; cursor: pointer; transition: all 0.2s; font-family: inherit; }
.tab-btn.active { background: #fff; color: #667eea; font-weight: 600; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
.overview-cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
.overview-card { background: #fff; border-radius: 14px; padding: 18px 12px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
.card-value { font-size: 26px; font-weight: 800; margin-bottom: 4px; }
.card-label { font-size: 12px; color: #999; }
.chart-section { background: #fff; border-radius: 14px; padding: 18px; margin-bottom: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
.chart-section h3 { font-size: 15px; font-weight: 600; color: #444; margin: 0 0 14px; }
.bar-chart { display: flex; align-items: flex-end; gap: 3px; height: 180px; padding: 0 4px; border-bottom: 2px solid #e0e0e8; overflow-x: auto; }
.bar-col { flex: 1; min-width: 28px; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.bar-stack { width: 80%; display: flex; flex-direction: column; justify-content: flex-end; border-radius: 5px 5px 0 0; overflow: hidden; }
.bar-done { background: #22c55e; transition: height 0.5s; }
.bar-undone { background: #f59e0b; transition: height 0.5s; }
.bar-label { font-size: 10px; color: #888; margin-top: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 60px; text-align: center; }
.pie-legend { display: flex; justify-content: center; gap: 20px; margin-top: 14px; flex-wrap: wrap; }
.legend-item { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #555; }
.legend-dot { width: 12px; height: 12px; border-radius: 3px; }
.trend-chart { display: flex; align-items: flex-end; gap: 3px; height: 160px; padding: 0 4px; border-bottom: 2px solid #e0e0e8; overflow-x: auto; }
.trend-col { flex: 1; min-width: 32px; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.trend-bar { width: 70%; background: linear-gradient(180deg, #667eea, #a5b4fc); border-radius: 4px 4px 0 0; transition: height 0.5s; min-height: 2px; }
.trend-val { font-size: 10px; color: #888; font-weight: 600; }
.trend-date { font-size: 9px; color: #aaa; margin-top: 4px; white-space: nowrap; }
.recent-records { display: flex; flex-direction: column; gap: 8px; }
.record-row { display: flex; align-items: center; gap: 10px; }
.record-date { font-size: 12px; color: #888; width: 80px; flex-shrink: 0; font-weight: 500; }
.record-bar-container { flex: 1; }
.record-bar { height: 8px; background: #f0f0f5; border-radius: 8px; overflow: hidden; }
.record-bar-fill { height: 100%; background: linear-gradient(90deg, #43e97b, #38f9d7); border-radius: 8px; transition: width 0.3s; }
.record-text { font-size: 12px; color: #555; font-weight: 600; width: 30px; text-align: right; }
.record-badge { font-size: 10px; padding: 2px 8px; border-radius: 10px; font-weight: 600; }
.record-badge.verified { background: #e0e7ff; color: #4f46e5; }

/* Settings */
.settings-section { background: #fff; border-radius: 14px; padding: 18px; margin-bottom: 14px; box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
.settings-section h3 { font-size: 15px; font-weight: 600; color: #444; margin: 0 0 6px; }
.settings-desc { font-size: 13px; color: #999; margin: 0 0 14px; line-height: 1.5; }
.settings-form { display: flex; flex-direction: column; gap: 8px; }
.settings-input { padding: 11px 14px; border: 2px solid #e0e0e8; border-radius: 12px; font-size: 15px; outline: none; font-family: inherit; }
.settings-input:focus { border-color: #667eea; }
.settings-btn { padding: 11px 22px; border: none; border-radius: 12px; font-size: 14px; font-weight: 600; cursor: pointer; align-self: flex-start; font-family: inherit; }
.settings-btn:hover { opacity: 0.9; }
.settings-btn.primary { background: linear-gradient(135deg, #667eea, #764ba2); color: #fff; }
.settings-btn.danger { background: #fff; color: #ef4444; border: 2px solid #fecaca; }
.settings-btn.danger:hover { background: #fef2f2; }
.toast { position: fixed; bottom: 100px; left: 50%; transform: translateX(-50%); padding: 12px 24px; border-radius: 12px; font-size: 14px; font-weight: 600; z-index: 200; animation: toastIn 0.3s ease; white-space: nowrap; }
.toast.success { background: #dcfce7; color: #16a34a; }
.toast.error { background: #fef2f2; color: #ef4444; }
@keyframes toastIn { from { opacity: 0; transform: translateX(-50%) translateY(20px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }

@media (max-width: 480px) {
  .page { padding: 14px 10px 40px; }
  .app-title { font-size: 22px; }
  .overview-cards { grid-template-columns: repeat(2, 1fr); }
  .card-value { font-size: 22px; }
  .task-item { padding: 11px 12px; gap: 8px; }
  .task-name { font-size: 14px; }
  .review-stats { gap: 8px; }
  .stat-num { font-size: 26px; }
  .nav-item { padding: 4px 8px; font-size: 10px; }
}
</style>
</head>
<body>
<div id="app">
  <div class="main">
    <div id="page-checklist" class="page active"></div>
    <div id="page-review" class="page"></div>
    <div id="page-dashboard" class="page"></div>
    <div id="page-settings" class="page"></div>
  </div>
  <nav class="bottom-nav">
    <button class="nav-item active" data-page="checklist"><span class="nav-icon">✅</span>今日打卡</button>
    <button class="nav-item" data-page="review"><span class="nav-icon">👨‍👩‍👧</span>家长审核</button>
    <button class="nav-item" data-page="dashboard"><span class="nav-icon">📊</span>完成情况</button>
    <button class="nav-item" data-page="settings"><span class="nav-icon">⚙️</span>设置</button>
  </nav>
</div>

<script>
// ==================== 作业数据（来自 Excel 工作簿1.xlsx） ====================
// 日期范围: 2026-07-09(周四) ~ 2026-08-25(周二) 共48天
const DATE_RANGE_START = '2026-07-09';
const DATE_RANGE_END = '2026-08-25';

// 每天都需要打卡的任务（从7/9到8/25，如果中途有截止则到截止日）
const DAILY_TASKS = [
  { id: 'yuwen-gushi', category: '语文-古诗', name: '古诗背诵默写', freq: '每天', deadlineDate: '2026-07-29' },
  { id: 'yuwen-yuedu-xiyouji', category: '语文-阅读', name: '西游记阅读&概览总结', freq: '每天', deadlineDate: '2026-08-09' },
  { id: 'shuxue-jisuan', category: '数学-计算', name: '计算题', freq: '每天', deadlineDate: '2026-08-11' },
  { id: 'yingyu-yuedu', category: '英语-阅读', name: '阅读完成reading log', freq: '每天', deadlineDate: '2026-07-29' },
  { id: 'yingyu-zitie', category: '英语-字帖', name: '英文字帖，每天3页', freq: '每天', deadlineDate: '2026-08-11' },
  { id: 'yingyu-yinbiao', category: '英语-音标', name: '音标课（8月开始）', freq: '每天', startDate: '2026-08-01' },
  { id: 'tiyu-guangbo', category: '体育锻炼', name: '广播体操', freq: '每天' },
  { id: 'tiyu-junzi', category: '体育锻炼', name: '站军姿', freq: '每天' },
  { id: 'tiyu-paobu', category: '体育锻炼', name: '跑步1公里', freq: '每天' },
  { id: 'tiyu-fuwocheng', category: '体育锻炼', name: '30秒俯卧撑15次×3组', freq: '每天' },
  { id: 'tiyu-qiu', category: '体育锻炼', name: '球类', freq: '每天' },
  { id: 'xes-yuwen', category: 'XES作业', name: '语文-课前测', freq: '每天' },
  { id: 'xes-gushi', category: 'XES作业', name: '古诗背诵', freq: '每天' },
  { id: 'xes-shuxue', category: 'XES作业', name: '数学-课后作业', freq: '每天' },
];

// 每两天一次的任务
const EVERY_TWO_DAYS_TASKS = [
  { id: 'tiyu-yinti', category: '体育锻炼', name: '引体向上破0行动', freq: '每两天', startDates: ['2026-07-10','2026-07-12','2026-07-15'] },
];

// 每周选一天的任务
const WEEKLY_TASKS = [
  { id: 'dili-richu', category: '地理', name: '日出日落时间记录', freq: '每周选一天', dayOfWeek: 4 }, // 周四
];

// 一次性/持续任务（不按天打卡，但需要在总体dashboard中体现）
const ONE_TIME_TASKS = [
  { id: 'yuwen-biaoyan', category: '语文-表演视频', name: '西游记拍摄视频', freq: '一次性' },
  { id: 'yuwen-guozhijiliang', category: '语文-阅读', name: '国之脊梁-完成阅读指导作业', freq: '持续' },
  { id: 'yuwen-kunchongji', category: '语文-阅读', name: '昆虫记', freq: '持续' },
  { id: 'yuwen-balanpai', category: '语文-阅读', name: '推荐阅读-把栏杆拍遍', freq: '持续' },
  { id: 'yuwen-shijianyimin', category: '语文-阅读', name: '推荐阅读-时间移民', freq: '持续' },
  { id: 'yuwen-woyuditan', category: '语文-阅读', name: '推荐阅读-我与地坛', freq: '持续' },
  { id: 'yuwen-bowuguan', category: '语文-社会课堂', name: '参观博物馆/名人故居-A4手抄报', freq: '一次性' },
  { id: 'shuxue-yuedu', category: '数学-阅读', name: '自主阅读-收获展示', freq: '一次性' },
  { id: 'shuxue-pingjiabiao', category: '数学-评价表', name: '自我评价量表(8.20-8.23)', freq: '一次性' },
  { id: 'dili-yuxili', category: '地理', name: '预则立-对地理学科的理解', freq: '一次性' },
  { id: 'dili-guangying', category: '地理', name: '完成1日光影卡', freq: '一次性' },
  { id: 'lishi-kaocha', category: '历史', name: '历史遗址考察报告', freq: '一次性' },
  { id: 'shengwu-biji', category: '生物', name: '原创自然笔记', freq: '一次性' },
];

const WEEKDAYS = ['周日','周一','周二','周三','周四','周五','周六'];
const WEEKDAY_NUM = { '周日':0,'周一':1,'周二':2,'周三':3,'周四':4,'周五':5,'周六':6 };

function getDates() {
  const dates = [];
  const start = new Date(DATE_RANGE_START);
  const end = new Date(DATE_RANGE_END);
  const cur = new Date(start);
  while (cur <= end) {
    dates.push(cur.toISOString().split('T')[0]);
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}
const ALL_DATES = getDates();

// 获取某一天应该打卡的任务列表
function getTasksForDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const dayOfWeek = d.getDay();
  const tasks = [];

  // 每天任务
  DAILY_TASKS.forEach(t => {
    if (t.startDate && dateStr < t.startDate) return;
    if (t.deadlineDate && dateStr > t.deadlineDate) return;
    tasks.push({ ...t, taskId: dateStr + '-' + t.id });
  });

  // 每两天任务 - 根据原始标记的日期
  const twoDaySet = new Set(['2026-07-10','2026-07-12','2026-07-15','2026-07-17','2026-07-19','2026-07-21','2026-07-23','2026-07-25','2026-07-27','2026-07-29','2026-07-31','2026-08-02','2026-08-04','2026-08-06','2026-08-08','2026-08-10','2026-08-12','2026-08-14','2026-08-16','2026-08-18','2026-08-20','2026-08-22','2026-08-24']);
  if (twoDaySet.has(dateStr)) {
    EVERY_TWO_DAYS_TASKS.forEach(t => {
      tasks.push({ ...t, taskId: dateStr + '-' + t.id });
    });
  }

  // 每周选一天（周四）
  WEEKLY_TASKS.forEach(t => {
    if (dayOfWeek === t.dayOfWeek) {
      tasks.push({ ...t, taskId: dateStr + '-' + t.id });
    }
  });

  return tasks;
}

// 获取某一天是否在日期范围内
function isDateInRange(dateStr) {
  return dateStr >= DATE_RANGE_START && dateStr <= DATE_RANGE_END;
}

// ==================== Storage ====================
const STORE = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch(e) { return null; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
};

// ==================== Password ====================
function hashPwd(p) { let h=0; for(let i=0;i<p.length;i++){h=((h<<5)-h)+p.charCodeAt(i);h|=0;} return h.toString(16); }
function getParentPwd() { return STORE.get('hw-config')?.parentPassword || ''; }
function setParentPwd(p) { const c = STORE.get('hw-config') || {}; c.parentPassword = hashPwd(p); STORE.set('hw-config', c); }
function verifyPwd(input) { const h = getParentPwd(); return h && hashPwd(input) === h; }

// ==================== Records ====================
function getRecords() { return STORE.get('hw-records') || []; }
function setRecords(r) { STORE.set('hw-records', r); }
function getDailyRecord(date) { return getRecords().find(r => r.date === date) || null; }

function updateTaskStatus(date, taskId, status) {
  let records = getRecords();
  let record = records.find(r => r.date === date);
  if (!record) { record = { date, tasks: [], allVerified: false }; records.push(record); }
  const idx = record.tasks.findIndex(t => t.taskId === taskId);
  const now = new Date().toISOString();
  if (idx >= 0) {
    record.tasks[idx].status = status;
    if (status === 'done') record.tasks[idx].completedAt = now;
    if (status === 'verified') record.tasks[idx].verifiedAt = now;
  } else {
    record.tasks.push({ taskId, status, completedAt: status==='done'?now:undefined, verifiedAt: status==='verified'?now:undefined });
  }
  record.allVerified = record.tasks.length > 0 && record.tasks.every(t => t.status === 'verified');
  setRecords(records);
}

function verifyAllDone(date) {
  const records = getRecords();
  const record = records.find(r => r.date === date);
  if (!record) return;
  const now = new Date().toISOString();
  record.tasks.forEach(t => { if (t.status === 'done') { t.status = 'verified'; t.verifiedAt = now; } });
  record.allVerified = record.tasks.every(t => t.status === 'verified');
  setRecords(records);
}

// ==================== Navigation ====================
let currentPage = 'checklist';
let checklistDate = new Date().toISOString().split('T')[0]; // 当前查看的打卡日期

function navigateTo(page) {
  currentPage = page;
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelector(\`.nav-item[data-page="\${page}"]\`).classList.add('active');
  renderPage(page);
}

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => navigateTo(btn.dataset.page));
});

// ==================== Render: Checklist ====================
function formatDateCN(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.getFullYear()+'年'+(d.getMonth()+1)+'月'+d.getDate()+'日';
}

function getDayOfWeekCN(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return WEEKDAYS[d.getDay()];
}

function renderChecklist() {
  const el = document.getElementById('page-checklist');
  if (!isDateInRange(checklistDate)) {
    el.innerHTML = \`<div class="page-header"><h1 class="app-title">点点作业打卡</h1></div>
      <div style="text-align:center;padding:60px 20px"><div style="font-size:56px">📋</div>
      <h2 style="color:#555;margin-top:12px">今天没有作业计划</h2>
      <p style="color:#999;margin-top:8px">作业计划日期范围：7月9日 ~ 8月25日</p></div>\`;
    return;
  }

  const tasks = getTasksForDate(checklistDate);
  if (tasks.length === 0) {
    el.innerHTML = \`<div class="page-header"><h1 class="app-title">点点作业打卡</h1></div>
      <div style="text-align:center;padding:60px 20px"><div style="font-size:56px">🎉</div>
      <h2 style="color:#555;margin-top:12px">\${formatDateCN(checklistDate)} 没有作业</h2>
      <p style="color:#999;margin-top:8px">休息一下，或者查看其他日期的作业~</p></div>\`;
    return;
  }

  const record = getDailyRecord(checklistDate);
  const taskRecords = record?.tasks || [];
  const getStatus = tid => { const r = taskRecords.find(t => t.taskId === tid); return r?.status || 'pending'; };

  const doneCount = tasks.filter(t => { const s = getStatus(t.taskId); return s === 'done' || s === 'verified'; }).length;
  const total = tasks.length;
  const allDone = doneCount === total;
  const isToday = checklistDate === new Date().toISOString().split('T')[0];

  // 按类别分组
  const catOrder = ['语文-古诗','语文-阅读','语文-表演视频','语文-社会课堂','数学-计算','数学-阅读','数学-评价表','英语-阅读','英语-字帖','英语-音标','地理','历史','生物','体育锻炼','XES作业'];
  const groups = new Map();
  tasks.forEach(t => {
    if (!groups.has(t.category)) groups.set(t.category, []);
    groups.get(t.category).push(t);
  });

  const dateIdx = ALL_DATES.indexOf(checklistDate);
  const canPrev = dateIdx > 0;
  const canNext = dateIdx < ALL_DATES.length - 1;

  let html = \`<div class="page-header"><h1 class="app-title">点点作业打卡</h1></div>
  <div class="date-nav">
    <button class="date-nav-arrow" id="prev-date" \${canPrev?'':'disabled'}>◀</button>
    <span class="date-text">\${formatDateCN(checklistDate)}<span class="weekday">\${getDayOfWeekCN(checklistDate)}</span>\${isToday?' <span style="font-size:12px;color:#667eea;">今天</span>':''}</span>
    <button class="date-nav-arrow" id="next-date" \${canNext?'':'disabled'}>▶</button>
  </div>
  <div class="progress-row">
    <div class="progress-bar"><div class="progress-fill" style="width:\${total>0?(doneCount/total*100):0}%"></div></div>
    <span class="progress-text">\${doneCount}/\${total} 已完成</span>
  </div>\`;

  if (allDone) html += \`<div class="all-done-banner">🎉 太棒了！今天所有作业都完成啦！等待家长审核中...</div>\`;

  // 按类别渲染
  const renderedCats = new Set();
  catOrder.forEach(cat => {
    if (groups.has(cat) && !renderedCats.has(cat)) {
      renderedCats.add(cat);
      const items = groups.get(cat);
      const freq = items[0].freq || '每天';
      const catIcons = { '语文-古诗':'📖','语文-阅读':'📚','语文-表演视频':'🎬','语文-社会课堂':'🏛️','数学-计算':'🔢','数学-阅读':'📐','数学-评价表':'📝','英语-阅读':'📰','英语-字帖':'✍️','英语-音标':'🔊','地理':'🌍','历史':'🏺','生物':'🌿','体育锻炼':'🏃','XES作业':'📋' };
      html += \`<div class="cat-group"><div class="cat-header"><span class="cat-icon">\${catIcons[cat]||'📌'}</span><span class="cat-name">\${cat}</span><span class="cat-freq">\${freq}</span></div><div class="task-list">\`;
      items.forEach(task => {
        const s = getStatus(task.taskId);
        const icon = s === 'verified' ? '✓✓' : s === 'done' ? '✓' : '';
        const badge = s === 'verified' ? '<span class="badge verified">已审核</span>' : s === 'done' ? '<span class="badge done">已完成</span>' : '<span class="badge pending">待完成</span>';
        html += \`<div class="task-item \${s}" data-task-id="\${task.taskId}">
          <div class="checkbox \${s}"><span class="check-icon">\${icon}</span></div>
          <div class="task-info"><div class="task-name">\${task.name}</div></div>\${badge}</div>\`;
      });
      html += \`</div></div>\`;
    }
  });

  // 渲染未在 catOrder 中的类别
  groups.forEach((items, cat) => {
    if (!renderedCats.has(cat)) {
      renderedCats.add(cat);
      html += \`<div class="cat-group"><div class="cat-header"><span class="cat-icon">📌</span><span class="cat-name">\${cat}</span></div><div class="task-list">\`;
      items.forEach(task => {
        const s = getStatus(task.taskId);
        const icon = s === 'verified' ? '✓✓' : s === 'done' ? '✓' : '';
        const badge = s === 'verified' ? '<span class="badge verified">已审核</span>' : s === 'done' ? '<span class="badge done">已完成</span>' : '<span class="badge pending">待完成</span>';
        html += \`<div class="task-item \${s}" data-task-id="\${task.taskId}">
          <div class="checkbox \${s}"><span class="check-icon">\${icon}</span></div>
          <div class="task-info"><div class="task-name">\${task.name}</div></div>\${badge}</div>\`;
      });
      html += \`</div></div>\`;
    }
  });

  html += \`<div class="footer-hint">💡 点击任务即可切换完成状态 | 已审核的任务无法修改 | 可左右切换日期</div>\`;

  el.innerHTML = html;

  // Bind events
  el.querySelectorAll('.task-item').forEach(item => {
    item.addEventListener('click', () => {
      if (item.classList.contains('verified')) return;
      const taskId = item.dataset.taskId;
      const curStatus = getStatus(taskId);
      const newStatus = curStatus === 'pending' ? 'done' : 'pending';
      updateTaskStatus(checklistDate, taskId, newStatus);
      renderChecklist();
    });
  });

  el.querySelector('#prev-date').addEventListener('click', () => {
    if (canPrev) { checklistDate = ALL_DATES[dateIdx - 1]; renderChecklist(); }
  });
  el.querySelector('#next-date').addEventListener('click', () => {
    if (canNext) { checklistDate = ALL_DATES[dateIdx + 1]; renderChecklist(); }
  });
}

// ==================== Render: Parent Review ====================
let reviewAuth = false;
let reviewDate = new Date().toISOString().split('T')[0];

function renderReview() {
  const el = document.getElementById('page-review');

  if (!reviewAuth) {
    el.innerHTML = \`<div class="login-card">
      <div style="font-size:56px">🔐</div><h2>家长审核</h2>
      <p class="login-hint">请输入家长密码以查看作业完成情况</p>
      <div class="pwd-group">
        <input type="password" id="review-pwd" class="pwd-input" placeholder="请输入密码" autocomplete="off">
        <button id="review-login-btn" class="login-btn">验证</button>
      </div>
      <div id="review-error" class="error-msg" style="display:none"></div>
    </div>\`;
    el.querySelector('#review-login-btn').addEventListener('click', doReviewLogin);
    el.querySelector('#review-pwd').addEventListener('keydown', e => { if(e.key==='Enter') doReviewLogin(); });
    return;
  }

  const tasks = getTasksForDate(reviewDate);
  const record = getDailyRecord(reviewDate);
  const dateIdx = ALL_DATES.indexOf(reviewDate);

  if (tasks.length === 0) {
    el.innerHTML = \`<div class="login-card"><div style="font-size:56px">📭</div><h3>\${formatDateCN(reviewDate)} 没有作业计划</h3><p>选择其他日期查看</p></div>\`;
    return;
  }

  if (!record) {
    el.innerHTML = \`<div class="review-header">
      <h2>家长审核</h2>
      <div class="review-date-nav">
        <button class="date-nav-arrow" id="rev-prev" \${dateIdx>0?'':'disabled'}>◀</button>
        <span class="review-date">\${formatDateCN(reviewDate)}</span>
        <button class="date-nav-arrow" id="rev-next" \${dateIdx<ALL_DATES.length-1?'':'disabled'}>▶</button>
      </div></div>
      <div class="login-card"><div style="font-size:56px">📭</div><h3>暂无完成记录</h3><p>点点还没有完成任何作业哦~</p></div>\`;
    bindReviewNav(el);
    return;
  }

  const doneTasks = record.tasks.filter(t => t.status === 'done');
  const verifiedTasks = record.tasks.filter(t => t.status === 'verified');
  const pendingTasks = tasks.filter(task => {
    const r = record.tasks.find(t => t.taskId === task.taskId);
    return !r || r.status === 'pending';
  });

  let html = \`<div class="review-header">
    <h2>家长审核</h2>
    <div class="review-date-nav">
      <button class="date-nav-arrow" id="rev-prev" \${dateIdx>0?'':'disabled'}>◀</button>
      <span class="review-date">\${formatDateCN(reviewDate)} \${getDayOfWeekCN(reviewDate)}</span>
      <button class="date-nav-arrow" id="rev-next" \${dateIdx<ALL_DATES.length-1?'':'disabled'}>▶</button>
    </div></div>
  <div class="review-stats">
    <div class="stat-card"><span class="stat-num" style="color:#22c55e">\${doneTasks.length+verifiedTasks.length}</span><span class="stat-label">已完成</span></div>
    <div class="stat-card"><span class="stat-num" style="color:#f59e0b">\${pendingTasks.length}</span><span class="stat-label">未完成</span></div>
    <div class="stat-card"><span class="stat-num" style="color:#6366f1">\${verifiedTasks.length}</span><span class="stat-label">已审核</span></div>
  </div>\`;

  if (doneTasks.length > 0) {
    html += \`<div class="review-section"><div class="section-header"><h3>✅ 已完成待审核</h3><button class="verify-all-btn" id="verify-all-btn">一键审核全部</button></div><div class="task-review-list">\`;
    doneTasks.forEach(t => {
      const pt = tasks.find(x => x.taskId === t.taskId);
      const time = t.completedAt ? new Date(t.completedAt).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}) : '';
      html += \`<div class="review-item done"><span class="review-name">\${pt?.name||t.taskId}</span><span class="review-time">\${time}</span></div>\`;
    });
    html += \`</div></div>\`;
  }

  if (verifiedTasks.length > 0) {
    html += \`<div class="review-section"><h3>🔵 已审核通过</h3><div class="task-review-list">\`;
    verifiedTasks.forEach(t => {
      const pt = tasks.find(x => x.taskId === t.taskId);
      html += \`<div class="review-item verified"><span class="review-name">\${pt?.name||t.taskId}</span></div>\`;
    });
    html += \`</div></div>\`;
  }

  if (pendingTasks.length > 0) {
    html += \`<div class="review-section"><h3>⏳ 尚未完成</h3><div class="task-review-list">\`;
    pendingTasks.forEach(t => {
      html += \`<div class="review-item pending"><span class="review-name">\${t.name}</span><span class="review-status-tag">未完成</span></div>\`;
    });
    html += \`</div></div>\`;
  }

  el.innerHTML = html;

  const verifyBtn = el.querySelector('#verify-all-btn');
  if (verifyBtn) {
    verifyBtn.addEventListener('click', () => {
      verifyAllDone(reviewDate);
      showToast('全部已完成的作业已审核通过！');
      renderReview();
    });
  }
  bindReviewNav(el);
}

function bindReviewNav(el) {
  const prev = el.querySelector('#rev-prev');
  const next = el.querySelector('#rev-next');
  if (prev) prev.addEventListener('click', () => {
    const idx = ALL_DATES.indexOf(reviewDate);
    if (idx > 0) { reviewDate = ALL_DATES[idx - 1]; renderReview(); }
  });
  if (next) next.addEventListener('click', () => {
    const idx = ALL_DATES.indexOf(reviewDate);
    if (idx < ALL_DATES.length - 1) { reviewDate = ALL_DATES[idx + 1]; renderReview(); }
  });
}

function doReviewLogin() {
  const pwd = document.getElementById('review-pwd').value;
  if (verifyPwd(pwd)) {
    reviewAuth = true;
    renderReview();
  } else {
    const errEl = document.getElementById('review-error');
    errEl.textContent = '密码错误，请重试';
    errEl.style.display = 'block';
  }
}

// ==================== Render: Dashboard ====================
let dashView = 'overview';

function renderDashboard() {
  const el = document.getElementById('page-dashboard');
  const records = getRecords();

  if (records.length === 0) {
    el.innerHTML = \`<div style="text-align:center;padding:80px 20px"><div style="font-size:56px">📊</div><h2 style="color:#555;margin-top:12px">暂无完成记录</h2><p style="color:#999;margin-top:8px">开始打卡后这里会显示数据分析</p></div>\`;
    return;
  }

  const totalTasks = records.reduce((s,r) => s+r.tasks.length, 0);
  const completed = records.reduce((s,r) => s+r.tasks.filter(t=>t.status==='done'||t.status==='verified').length, 0);
  const verified = records.reduce((s,r) => s+r.tasks.filter(t=>t.status==='verified').length, 0);
  const compRate = totalTasks > 0 ? Math.round(completed/totalTasks*100) : 0;
  const verifRate = completed > 0 ? Math.round(verified/completed*100) : 0;

  let html = \`<div class="dash-header"><h2>作业完成情况</h2>
    <div class="view-tabs">
      <button class="tab-btn \${dashView==='overview'?'active':''}" data-view="overview">总览</button>
      <button class="tab-btn \${dashView==='weekly'?'active':''}" data-view="weekly">周报</button>
      <button class="tab-btn \${dashView==='trend'?'active':''}" data-view="trend">趋势</button>
    </div></div>
    <div class="overview-cards">
      <div class="overview-card"><div class="card-value" style="color:#22c55e">\${compRate}%</div><div class="card-label">完成率</div></div>
      <div class="overview-card"><div class="card-value" style="color:#3b82f6">\${verifRate}%</div><div class="card-label">审核率</div></div>
      <div class="overview-card"><div class="card-value" style="color:#8b5cf6">\${verified}</div><div class="card-label">已审核</div></div>
      <div class="overview-card"><div class="card-value" style="color:#f59e0b">\${records.length}</div><div class="card-label">记录天数</div></div>
    </div>\`;

  if (dashView === 'overview') {
    // 按类别统计
    const catMap = new Map();
    records.forEach(r => r.tasks.forEach(t => {
      const parts = t.taskId.split('-');
      // taskId 格式: date-category-id
      let cat = parts.length >= 2 ? parts.slice(1, -1).join('-') : '其他';
      if (parts.length === 2) cat = parts[1];
      if (!catMap.has(cat)) catMap.set(cat, { done:0, total:0 });
      const c = catMap.get(cat);
      c.total++;
      if (t.status==='done'||t.status==='verified') c.done++;
    }));
    const cats = Array.from(catMap.entries());
    const maxTotal = Math.max(...cats.map(([,d]) => d.total), 1);

    html += \`<div class="chart-section"><h3>各科目完成情况</h3><div class="bar-chart" style="overflow-x:auto">\`;
    cats.forEach(([name, data]) => {
      const doneH = (data.done/maxTotal*170);
      const undH = ((data.total-data.done)/maxTotal*170);
      html += \`<div class="bar-col" style="min-width:36px">
        <div class="bar-stack" style="height:\${Math.max(doneH+undH,4)}px">
          <div class="bar-done" style="height:\${Math.max(doneH,0)}px"></div>
          <div class="bar-undone" style="height:\${Math.max(undH,0)}px"></div>
        </div>
        <div class="bar-label">\${name.length>4?name.slice(0,4)+'..':name}</div>
      </div>\`;
    });
    html += \`</div><div class="pie-legend"><div class="legend-item"><div class="legend-dot" style="background:#22c55e"></div>已完成</div><div class="legend-item"><div class="legend-dot" style="background:#f59e0b"></div>未完成</div></div></div>\`;

    const pending = totalTasks - completed;
    const doneOnly = completed - verified;
    html += \`<div class="chart-section"><h3>任务状态分布</h3>
      <div style="display:flex;justify-content:center;gap:40px;flex-wrap:wrap;padding:16px 0">
        <div style="text-align:center"><div style="font-size:36px;font-weight:800;color:#6366f1">\${verified}</div><div style="font-size:13px;color:#999">已审核</div></div>
        <div style="text-align:center"><div style="font-size:36px;font-weight:800;color:#22c55e">\${doneOnly}</div><div style="font-size:13px;color:#999">已完成</div></div>
        <div style="text-align:center"><div style="font-size:36px;font-weight:800;color:#f59e0b">\${pending}</div><div style="font-size:13px;color:#999">未完成</div></div>
      </div></div>\`;
  }

  if (dashView === 'weekly') {
    const weekMap = new Map();
    records.forEach(r => {
      const d = new Date(r.date + 'T00:00:00');
      const day = d.getDay();
      const mon = new Date(d); mon.setDate(d.getDate() - (day===0?6:day-1));
      const wk = mon.toISOString().split('T')[0];
      if (!weekMap.has(wk)) weekMap.set(wk, { done:0, total:0, verified:0 });
      const w = weekMap.get(wk);
      w.total += r.tasks.length;
      w.done += r.tasks.filter(t=>t.status==='done'||t.status==='verified').length;
      w.verified += r.tasks.filter(t=>t.status==='verified').length;
    });
    const weeks = Array.from(weekMap.entries()).sort((a,b)=>a[0].localeCompare(b[0]));
    const maxW = Math.max(...weeks.map(([,d]) => d.total), 1);

    html += \`<div class="chart-section"><h3>每周完成统计</h3><div class="bar-chart" style="overflow-x:auto">\`;
    weeks.forEach(([wk, data]) => {
      const dH = data.done/maxW*170, vH = data.verified/maxW*170;
      html += \`<div class="bar-col" style="min-width:44px">
        <div style="display:flex;gap:2px;height:\${Math.max(dH,4)}px;align-items:flex-end">
          <div style="width:14px;height:\${Math.max(dH,0)}px;background:#22c55e;border-radius:4px 4px 0 0"></div>
          <div style="width:14px;height:\${Math.max(vH,0)}px;background:#6366f1;border-radius:4px 4px 0 0"></div>
        </div>
        <div class="bar-label">\${wk.slice(5)}</div>
      </div>\`;
    });
    html += \`</div><div class="pie-legend"><div class="legend-item"><div class="legend-dot" style="background:#22c55e"></div>已完成</div><div class="legend-item"><div class="legend-dot" style="background:#6366f1"></div>已审核</div></div></div>\`;
  }

  if (dashView === 'trend') {
    // 显示全部日期的趋势
    const dailyData = ALL_DATES.map(date => {
      const r = records.find(rec => rec.date === date);
      if (!r) return { date, done: 0, total: getTasksForDate(date).length };
      const done = r.tasks.filter(t=>t.status==='done'||t.status==='verified').length;
      return { date, done, total: r.tasks.length };
    }).filter(d => d.total > 0);

    const maxR = Math.max(...dailyData.map(d => d.total), 1);

    html += \`<div class="chart-section"><h3>每日完成趋势</h3><div class="trend-chart" style="overflow-x:auto">\`;
    dailyData.forEach(d => {
      const rate = d.total > 0 ? Math.round(d.done/d.total*100) : 0;
      html += \`<div class="trend-col" style="min-width:30px">
        <div class="trend-val">\${rate}%</div>
        <div class="trend-bar" style="height:\${Math.max(rate/100*140,2)}px"></div>
        <div class="trend-date">\${d.date.slice(5)}</div>
      </div>\`;
    });
    html += \`</div></div>\`;
  }

  // 最近记录
  const recentRecords = records.sort((a,b) => b.date.localeCompare(a.date)).slice(0, 7);
  html += \`<div class="chart-section"><h3>最近完成记录</h3><div class="recent-records">\`;
  recentRecords.forEach(r => {
    const done = r.tasks.filter(t=>t.status==='done'||t.status==='verified').length;
    const total = r.tasks.length;
    html += \`<div class="record-row">
      <span class="record-date">\${r.date}</span>
      <div class="record-bar-container"><div class="record-bar"><div class="record-bar-fill" style="width:\${total>0?done/total*100:0}%"></div></div></div>
      <span class="record-text">\${done}/\${total}</span>
      \${r.allVerified?'<span class="record-badge verified">已审核</span>':''}
    </div>\`;
  });
  html += \`</div></div>\`;

  // 一次性/持续任务列表
  html += \`<div class="chart-section"><h3>📋 一次性/持续任务清单</h3><div style="display:flex;flex-direction:column;gap:8px">\`;
  ONE_TIME_TASKS.forEach(t => {
    const record = getRecords().find(r => r.tasks.find(rt => rt.taskId && rt.taskId.includes(t.id)));
    let status = 'pending';
    if (record) {
      const rt = record.tasks.find(rt => rt.taskId && rt.taskId.includes(t.id));
      if (rt) status = rt.status;
    }
    const badge = status === 'verified' ? '<span class="badge verified">已完成</span>' : status === 'done' ? '<span class="badge done">进行中</span>' : '<span class="badge pending">未开始</span>';
    html += \`<div class="review-item \${status}" style="cursor:pointer" data-onetime-id="\${t.id}">
      <span class="review-name">\${t.name}</span><span style="font-size:11px;color:#999;margin-right:8px">\${t.category}</span>\${badge}</div>\`;
  });
  html += \`</div></div>\`;

  el.innerHTML = html;

  el.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      dashView = btn.dataset.view;
      renderDashboard();
    });
  });

  // 一次性任务可切换状态
  el.querySelectorAll('[data-onetime-id]').forEach(item => {
    item.addEventListener('click', () => {
      const tid = item.dataset.onetimeId;
      const records = getRecords();
      const today = new Date().toISOString().split('T')[0];
      let record = records.find(r => r.date === today);
      if (!record) { record = { date: today, tasks: [], allVerified: false }; records.push(record); }
      const existing = record.tasks.find(t => t.taskId === today + '-' + tid);
      if (existing) {
        if (existing.status === 'pending') existing.status = 'done';
        else if (existing.status === 'done') existing.status = 'pending';
      } else {
        record.tasks.push({ taskId: today + '-' + tid, status: 'done' });
      }
      setRecords(records);
      renderDashboard();
    });
  });
}

// ==================== Render: Settings ====================
function renderSettings() {
  const el = document.getElementById('page-settings');
  el.innerHTML = \`
    <h2 style="font-size:24px;font-weight:700;color:#333;margin-bottom:20px">设置</h2>
    <div class="settings-section">
      <h3>🔐 家长密码</h3>
      <p class="settings-desc">设置密码后，家长审核功能需要密码验证</p>
      <div class="settings-form">
        <input type="password" id="set-pwd1" class="settings-input" placeholder="新密码（至少4位）" autocomplete="off">
        <input type="password" id="set-pwd2" class="settings-input" placeholder="确认密码" autocomplete="off">
        <button id="save-pwd-btn" class="settings-btn primary">保存密码</button>
      </div>
    </div>
    <div class="settings-section">
      <h3>📦 数据管理</h3>
      <p class="settings-desc">清除所有作业完成记录（作业计划不受影响）</p>
      <button id="clear-data-btn" class="settings-btn danger">清除所有记录</button>
    </div>
    <div class="settings-section">
      <h3>ℹ️ 关于</h3>
      <p class="settings-desc">点点作业打卡系统 v2.0<br>
      作业计划日期：2026年7月9日 ~ 8月25日（共48天）<br>
      涵盖科目：语文、数学、英语、地理、历史、生物、体育锻炼、XES作业<br>
      数据来源：工作簿1.xlsx</p>
    </div>\`;

  el.querySelector('#save-pwd-btn').addEventListener('click', () => {
    const p1 = document.getElementById('set-pwd1').value;
    const p2 = document.getElementById('set-pwd2').value;
    if (!p1 || !p2) { showToast('请填写密码', 'error'); return; }
    if (p1 !== p2) { showToast('两次密码不一致', 'error'); return; }
    if (p1.length < 4) { showToast('密码至少4位', 'error'); return; }
    setParentPwd(p1);
    showToast('密码设置成功！');
    document.getElementById('set-pwd1').value = '';
    document.getElementById('set-pwd2').value = '';
  });

  el.querySelector('#clear-data-btn').addEventListener('click', () => {
    if (confirm('确定要清除所有作业记录吗？此操作不可恢复！')) {
      STORE.set('hw-records', []);
      showToast('所有记录已清除');
    }
  });
}

// ==================== Toast ====================
function showToast(msg, type = 'success') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const t = document.createElement('div');
  t.className = \`toast \${type}\`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}

// ==================== Page Render ====================
function renderPage(page) {
  switch(page) {
    case 'checklist': renderChecklist(); break;
    case 'review': renderReview(); break;
    case 'dashboard': renderDashboard(); break;
    case 'settings': renderSettings(); break;
  }
}

// ==================== Init ====================
function init() {
  // 确保 checklistDate 在今天对应的日期范围内
  const today = new Date().toISOString().split('T')[0];
  if (today >= DATE_RANGE_START && today <= DATE_RANGE_END) {
    checklistDate = today;
  } else if (today < DATE_RANGE_START) {
    checklistDate = DATE_RANGE_START;
  } else {
    checklistDate = DATE_RANGE_END;
  }
  reviewDate = checklistDate;
  renderChecklist();
}

init();
</script>
</body>
</html>
`, {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
};
