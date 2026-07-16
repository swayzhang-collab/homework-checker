import * as XLSX from 'xlsx';
import { DailyHomeworkPlan, HomeworkTask } from '../types';

/**
 * 解析 Excel 作业计划文件
 * Excel 格式要求:
 * - 第一行是表头: 日期 | 星期 | 分类 | 作业名称 | 作业描述
 * - 数据行按日期排列
 */
export function parseHomeworkExcel(filePathOrBuffer: string | ArrayBuffer): DailyHomeworkPlan[] {
  let workbook: XLSX.WorkBook;

  if (typeof filePathOrBuffer === 'string') {
    workbook = XLSX.readFile(filePathOrBuffer);
  } else {
    workbook = XLSX.read(filePathOrBuffer, { type: 'array' });
  }

  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json<Record<string, string>>(worksheet);

  const planMap = new Map<string, DailyHomeworkPlan>();

  for (const row of data) {
    const date = row['日期'] || row['date'] || '';
    const dayOfWeek = row['星期'] || row['dayOfWeek'] || '';
    const category = row['分类'] || row['category'] || '';
    const name = row['作业名称'] || row['name'] || '';
    const description = row['作业描述'] || row['description'] || '';

    if (!date || !name) continue;

    // 格式化日期为 YYYY-MM-DD
    const formattedDate = formatDate(date);

    if (!planMap.has(formattedDate)) {
      planMap.set(formattedDate, {
        date: formattedDate,
        dayOfWeek,
        tasks: [],
      });
    }

    const plan = planMap.get(formattedDate)!;
    const taskId = `${formattedDate}-${category}-${name}`.replace(/\s+/g, '-');

    plan.tasks.push({
      id: taskId,
      category: category || '其他',
      name,
      description,
    });
  }

  return Array.from(planMap.values()).sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * 将 Excel 日期序列号或字符串转为 YYYY-MM-DD
 */
function formatDate(dateValue: string | number): string {
  if (typeof dateValue === 'number') {
    // Excel 日期序列号
    const excelEpoch = new Date(1899, 11, 30);
    const date = new Date(excelEpoch.getTime() + dateValue * 86400000);
    return date.toISOString().split('T')[0];
  }

  // 尝试解析各种日期格式
  const cleaned = dateValue.replace(/[年月]/g, '-').replace(/日/g, '');
  const parsed = new Date(cleaned);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().split('T')[0];
  }

  // 如果格式已经是 YYYY-MM-DD 或 YYYY/MM/DD
  const match = cleaned.match(/(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
  if (match) {
    const [, year, month, day] = match;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  return dateValue;
}

/**
 * 获取今天的作业计划
 */
export function getTodayPlan(plans: DailyHomeworkPlan[]): DailyHomeworkPlan | null {
  const today = new Date().toISOString().split('T')[0];
  return plans.find(p => p.date === today) || null;
}

/**
 * 根据日期获取作业计划
 */
export function getPlanByDate(plans: DailyHomeworkPlan[], date: string): DailyHomeworkPlan | null {
  return plans.find(p => p.date === date) || null;
}

/**
 * 加载示例数据（用于没有Excel文件时）
 */
export function getSamplePlans(): DailyHomeworkPlan[] {
  const today = new Date();
  const plans: DailyHomeworkPlan[] = [];

  for (let i = 0; i < 30; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - 15 + i);
    const dateStr = date.toISOString().split('T')[0];
    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

    const tasks: HomeworkTask[] = [
      {
        id: `${dateStr}-语文-课文朗读`,
        category: '语文',
        name: '课文朗读',
        description: '朗读当天课文3遍',
      },
      {
        id: `${dateStr}-语文-生字抄写`,
        category: '语文',
        name: '生字抄写',
        description: '抄写当天生字各5遍',
      },
      {
        id: `${dateStr}-数学-口算练习`,
        category: '数学',
        name: '口算练习',
        description: '完成20道口算题',
      },
      {
        id: `${dateStr}-数学-课本习题`,
        category: '数学',
        name: '课本习题',
        description: '完成课本练习题',
      },
      {
        id: `${dateStr}-英语-单词背诵`,
        category: '英语',
        name: '单词背诵',
        description: '背诵当天5个新单词',
      },
      {
        id: `${dateStr}-英语-课文跟读`,
        category: '英语',
        name: '课文跟读',
        description: '跟读课文2遍',
      },
      {
        id: `${dateStr}-综合-阅读`,
        category: '综合',
        name: '课外阅读',
        description: '阅读课外书30分钟',
      },
      {
        id: `${dateStr}-综合-运动`,
        category: '综合',
        name: '体育锻炼',
        description: '跳绳200个或跑步15分钟',
      },
    ];

    plans.push({
      date: dateStr,
      dayOfWeek: days[date.getDay()],
      tasks,
    });
  }

  return plans;
}
