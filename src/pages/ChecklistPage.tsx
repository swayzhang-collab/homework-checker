import React, { useState, useEffect, useCallback, useRef } from 'react';
import { DailyHomeworkPlan, TaskCompletionRecord } from '../types';
import { getTodayPlan, getSamplePlans, parseHomeworkExcel } from '../utils/excelParser';
import { loadHomeworkPlans, saveHomeworkPlans, loadCompletionRecords, getDailyRecord, updateTaskStatus } from '../utils/storage';
import './ChecklistPage.css';

const ChecklistPage: React.FC = () => {
  const [todayPlan, setTodayPlan] = useState<DailyHomeworkPlan | null>(null);
  const [taskRecords, setTaskRecords] = useState<TaskCompletionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [allDone, setAllDone] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadTodayPlan = useCallback(() => {
    const plans = loadHomeworkPlans();
    const todayPlanData = plans.length > 0 ? getTodayPlan(plans) : null;

    if (todayPlanData) {
      setTodayPlan(todayPlanData);
      const record = getDailyRecord(todayPlanData.date);
      setTaskRecords(record?.tasks || []);
      return;
    }

    // 没有数据时使用示例数据
    const samplePlans = getSamplePlans();
    saveHomeworkPlans(samplePlans);
    const sampleToday = getTodayPlan(samplePlans);
    setTodayPlan(sampleToday);
    if (sampleToday) {
      const record = getDailyRecord(sampleToday.date);
      setTaskRecords(record?.tasks || []);
    }
  }, []);

  useEffect(() => {
    loadTodayPlan();
    setLoading(false);
  }, [loadTodayPlan]);

  // 检查是否全部完成
  useEffect(() => {
    if (!todayPlan || todayPlan.tasks.length === 0) {
      setAllDone(false);
      return;
    }
    const allCompleted = todayPlan.tasks.every(task => {
      const record = taskRecords.find(r => r.taskId === task.id);
      return record && (record.status === 'done' || record.status === 'verified');
    });
    setAllDone(allCompleted);
  }, [todayPlan, taskRecords]);

  const handleToggleTask = (taskId: string) => {
    if (!todayPlan) return;

    const existing = taskRecords.find(r => r.taskId === taskId);
    const currentStatus = existing?.status || 'pending';

    let newStatus: 'pending' | 'done' | 'verified';
    if (currentStatus === 'pending') {
      newStatus = 'done';
    } else if (currentStatus === 'done') {
      newStatus = 'pending';
    } else {
      // verified 状态不能由孩子端修改
      return;
    }

    updateTaskStatus(todayPlan.date, taskId, newStatus);

    // 更新本地状态
    setTaskRecords(prev => {
      const updated = [...prev];
      const idx = updated.findIndex(r => r.taskId === taskId);
      if (idx >= 0) {
        updated[idx] = { ...updated[idx], status: newStatus, completedAt: newStatus === 'done' ? new Date().toISOString() : undefined };
      } else {
        updated.push({ taskId, status: newStatus, completedAt: newStatus === 'done' ? new Date().toISOString() : undefined });
      }
      return updated;
    });
  };

  const getTaskStatus = (taskId: string): 'pending' | 'done' | 'verified' => {
    const record = taskRecords.find(r => r.taskId === taskId);
    return record?.status || 'pending';
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const buffer = await file.arrayBuffer();
      const plans = parseHomeworkExcel(buffer);
      saveHomeworkPlans(plans);
      loadTodayPlan();
    } catch (err) {
      alert('Excel文件解析失败，请检查文件格式。\n\n格式要求：日期 | 星期 | 分类 | 作业名称 | 作业描述');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const completedCount = todayPlan?.tasks.filter(t => {
    const record = taskRecords.find(r => r.taskId === t.id);
    return record && (record.status === 'done' || record.status === 'verified');
  }).length || 0;

  const totalCount = todayPlan?.tasks.length || 0;

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
  };

  if (loading) {
    return <div className="page-loading">加载中...</div>;
  }

  return (
    <div className="checklist-page">
      <div className="page-header">
        <h1 className="app-title">点点作业打卡</h1>
        <div className="upload-section">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileUpload}
            id="excel-upload"
            className="file-input"
          />
          <label htmlFor="excel-upload" className="upload-btn">
            {uploading ? '上传中...' : '📁 导入作业Excel'}
          </label>
        </div>
      </div>

      {!todayPlan ? (
        <div className="no-plan">
          <div className="no-plan-icon">📋</div>
          <h2>今天没有作业计划</h2>
          <p>请导入作业Excel文件，或今天是休息日~</p>
        </div>
      ) : (
        <>
          <div className="date-header">
            <div className="date-badge">
              <span className="date-text">{formatDate(todayPlan.date)}</span>
              <span className="weekday">{todayPlan.dayOfWeek}</span>
            </div>
            <div className="progress-bar-container">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: totalCount > 0 ? `${(completedCount / totalCount) * 100}%` : '0%' }}
                />
              </div>
              <span className="progress-text">{completedCount}/{totalCount} 已完成</span>
            </div>
          </div>

          {allDone && (
            <div className="all-done-banner">
              🎉 太棒了！今天所有作业都完成啦！等待家长审核中...
            </div>
          )}

          <div className="task-list">
            {todayPlan.tasks.map(task => {
              const status = getTaskStatus(task.id);
              return (
                <div
                  key={task.id}
                  className={`task-item ${status}`}
                  onClick={() => handleToggleTask(task.id)}
                >
                  <div className={`checkbox ${status}`}>
                    {status === 'verified' && <span className="check-icon">✓✓</span>}
                    {status === 'done' && <span className="check-icon">✓</span>}
                    {status === 'pending' && <span className="check-icon empty" />}
                  </div>
                  <div className="task-info">
                    <div className="task-header">
                      <span className="task-category">{task.category}</span>
                      <span className="task-name">{task.name}</span>
                    </div>
                    {task.description && (
                      <div className="task-desc">{task.description}</div>
                    )}
                  </div>
                  <div className="task-status-badge">
                    {status === 'verified' && <span className="badge verified">已审核</span>}
                    {status === 'done' && <span className="badge done">已完成</span>}
                    {status === 'pending' && <span className="badge pending">待完成</span>}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="checklist-footer">
            <p className="footer-hint">💡 点击任务即可切换完成状态 | 已审核的任务无法修改</p>
          </div>
        </>
      )}
    </div>
  );
};

export default ChecklistPage;
