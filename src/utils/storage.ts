import { DailyCompletionRecord, TaskCompletionRecord, DailyHomeworkPlan, AppConfig } from '../types';

const STORAGE_KEYS = {
  COMPLETION_RECORDS: 'homework-completion-records',
  HOMEWORK_PLANS: 'homework-plans',
  APP_CONFIG: 'homework-app-config',
};

// ==================== 完成记录存储 ====================

export function saveCompletionRecords(records: DailyCompletionRecord[]): void {
  localStorage.setItem(STORAGE_KEYS.COMPLETION_RECORDS, JSON.stringify(records));
}

export function loadCompletionRecords(): DailyCompletionRecord[] {
  const data = localStorage.getItem(STORAGE_KEYS.COMPLETION_RECORDS);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export function getDailyRecord(date: string): DailyCompletionRecord | null {
  const records = loadCompletionRecords();
  return records.find(r => r.date === date) || null;
}

export function saveDailyRecord(record: DailyCompletionRecord): void {
  const records = loadCompletionRecords();
  const index = records.findIndex(r => r.date === record.date);
  if (index >= 0) {
    records[index] = record;
  } else {
    records.push(record);
  }
  saveCompletionRecords(records);
}

/**
 * 更新单个任务状态
 */
export function updateTaskStatus(date: string, taskId: string, status: 'pending' | 'done' | 'verified'): void {
  let record = getDailyRecord(date);
  if (!record) {
    record = {
      date,
      tasks: [],
      allVerified: false,
    };
  }

  const taskIndex = record.tasks.findIndex(t => t.taskId === taskId);
  const now = new Date().toISOString();

  if (taskIndex >= 0) {
    record.tasks[taskIndex].status = status;
    if (status === 'done') {
      record.tasks[taskIndex].completedAt = now;
    }
    if (status === 'verified') {
      record.tasks[taskIndex].verifiedAt = now;
    }
  } else {
    record.tasks.push({
      taskId,
      status,
      completedAt: status === 'done' ? now : undefined,
      verifiedAt: status === 'verified' ? now : undefined,
    });
  }

  // 检查是否所有任务都已审核
  record.allVerified = record.tasks.length > 0 && record.tasks.every(t => t.status === 'verified');

  saveDailyRecord(record);
}

/**
 * 批量验证当天所有已完成任务
 */
export function verifyAllDoneTasks(date: string): void {
  const record = getDailyRecord(date);
  if (!record) return;

  const now = new Date().toISOString();
  for (const task of record.tasks) {
    if (task.status === 'done') {
      task.status = 'verified';
      task.verifiedAt = now;
    }
  }

  record.allVerified = record.tasks.every(t => t.status === 'verified');
  saveDailyRecord(record);
}

// ==================== 作业计划存储 ====================

export function saveHomeworkPlans(plans: DailyHomeworkPlan[]): void {
  localStorage.setItem(STORAGE_KEYS.HOMEWORK_PLANS, JSON.stringify(plans));
}

export function loadHomeworkPlans(): DailyHomeworkPlan[] {
  const data = localStorage.getItem(STORAGE_KEYS.HOMEWORK_PLANS);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// ==================== 应用配置 ====================

export function saveAppConfig(config: AppConfig): void {
  localStorage.setItem(STORAGE_KEYS.APP_CONFIG, JSON.stringify(config));
}

export function loadAppConfig(): AppConfig {
  const data = localStorage.getItem(STORAGE_KEYS.APP_CONFIG);
  if (!data) {
    return { parentPassword: '' };
  }
  try {
    return JSON.parse(data);
  } catch {
    return { parentPassword: '' };
  }
}

/**
 * 简单密码哈希（仅用于本地校验，非安全级别）
 */
export function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return hash.toString(16);
}

export function verifyParentPassword(input: string): boolean {
  const config = loadAppConfig();
  if (!config.parentPassword) return false;
  return hashPassword(input) === config.parentPassword;
}

export function setParentPassword(password: string): void {
  const config = loadAppConfig();
  config.parentPassword = hashPassword(password);
  saveAppConfig(config);
}
