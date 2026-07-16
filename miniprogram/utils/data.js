// 作业数据（来自工作簿1.xlsx）
// 日期范围: 2026-07-09(周四) ~ 2026-08-25(周二) 共48天

const DATE_RANGE_START = '2026-07-09';
const DATE_RANGE_END = '2026-08-25';

// 每天都需要打卡的任务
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
  { id: 'tiyu-yinti', category: '体育锻炼', name: '引体向上破0行动', freq: '每两天' },
];

// 每周选一天的任务（周四）
const WEEKLY_TASKS = [
  { id: 'dili-richu', category: '地理', name: '日出日落时间记录', freq: '每周选一天', dayOfWeek: 4 },
];

// 一次性/持续任务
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

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

// 生成所有日期
function getDates() {
  const dates = [];
  const start = new Date(DATE_RANGE_START + 'T00:00:00');
  const end = new Date(DATE_RANGE_END + 'T00:00:00');
  const cur = new Date(start);
  while (cur <= end) {
    dates.push(cur.toISOString().split('T')[0]);
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

const ALL_DATES = getDates();

// 每两天任务的日期集合
const TWO_DAY_SET = new Set([
  '2026-07-10', '2026-07-12', '2026-07-15', '2026-07-17', '2026-07-19',
  '2026-07-21', '2026-07-23', '2026-07-25', '2026-07-27', '2026-07-29',
  '2026-07-31', '2026-08-02', '2026-08-04', '2026-08-06', '2026-08-08',
  '2026-08-10', '2026-08-12', '2026-08-14', '2026-08-16', '2026-08-18',
  '2026-08-20', '2026-08-22', '2026-08-24'
]);

// 获取某一天应该打卡的任务
function getTasksForDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const dayOfWeek = d.getDay();
  const tasks = [];

  DAILY_TASKS.forEach(t => {
    if (t.startDate && dateStr < t.startDate) return;
    if (t.deadlineDate && dateStr > t.deadlineDate) return;
    tasks.push({ ...t, taskId: dateStr + '-' + t.id });
  });

  if (TWO_DAY_SET.has(dateStr)) {
    EVERY_TWO_DAYS_TASKS.forEach(t => {
      tasks.push({ ...t, taskId: dateStr + '-' + t.id });
    });
  }

  WEEKLY_TASKS.forEach(t => {
    if (dayOfWeek === t.dayOfWeek) {
      tasks.push({ ...t, taskId: dateStr + '-' + t.id });
    }
  });

  return tasks;
}

function isDateInRange(dateStr) {
  return dateStr >= DATE_RANGE_START && dateStr <= DATE_RANGE_END;
}

function formatDateCN(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
}

function getDayOfWeekCN(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return WEEKDAYS[d.getDay()];
}

function getToday() {
  return new Date().toISOString().split('T')[0];
}

module.exports = {
  DATE_RANGE_START,
  DATE_RANGE_END,
  ALL_DATES,
  DAILY_TASKS,
  EVERY_TWO_DAYS_TASKS,
  WEEKLY_TASKS,
  ONE_TIME_TASKS,
  WEEKDAYS,
  getTasksForDate,
  isDateInRange,
  formatDateCN,
  getDayOfWeekCN,
  getToday,
};
