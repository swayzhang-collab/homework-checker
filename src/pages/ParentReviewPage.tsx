import React, { useState, useEffect } from 'react';
import { DailyHomeworkPlan, DailyCompletionRecord } from '../types';
import { getTodayPlan } from '../utils/excelParser';
import { loadHomeworkPlans, loadCompletionRecords, getDailyRecord, verifyAllDoneTasks, verifyParentPassword } from '../utils/storage';
import './ParentReviewPage.css';

const ParentReviewPage: React.FC = () => {
  const [todayPlan, setTodayPlan] = useState<DailyHomeworkPlan | null>(null);
  const [record, setRecord] = useState<DailyCompletionRecord | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const plans = loadHomeworkPlans();
    const today = getTodayPlan(plans);
    setTodayPlan(today);
    if (today) {
      setRecord(getDailyRecord(today.date));
    }
  }, []);

  const handleLogin = () => {
    if (verifyParentPassword(password)) {
      setAuthenticated(true);
      setError('');
    } else {
      setError('密码错误，请重试');
    }
    setPassword('');
  };

  const handleVerifyAll = () => {
    if (!todayPlan) return;
    verifyAllDoneTasks(todayPlan.date);
    setRecord(getDailyRecord(todayPlan.date));
    setSuccessMsg('全部已完成的作业已审核通过！');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
  };

  if (!authenticated) {
    return (
      <div className="parent-review-page">
        <div className="login-card">
          <div className="login-icon">🔐</div>
          <h2>家长审核</h2>
          <p className="login-hint">请输入家长密码以查看作业完成情况</p>
          <div className="password-input-group">
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="请输入密码"
              className="password-input"
              autoFocus
            />
            <button onClick={handleLogin} className="login-btn">
              验证
            </button>
          </div>
          {error && <p className="error-msg">{error}</p>}
        </div>
      </div>
    );
  }

  if (!todayPlan || !record) {
    return (
      <div className="parent-review-page">
        <div className="no-data">
          <div className="no-data-icon">📭</div>
          <h3>暂无今天的完成记录</h3>
          <p>点点还没有完成任何作业哦~</p>
        </div>
      </div>
    );
  }

  const doneTasks = record.tasks.filter(t => t.status === 'done');
  const verifiedTasks = record.tasks.filter(t => t.status === 'verified');
  const pendingTasks = todayPlan.tasks.filter(task => {
    const r = record.tasks.find(t => t.taskId === task.id);
    return !r || r.status === 'pending';
  });

  return (
    <div className="parent-review-page">
      <div className="review-header">
        <h2>家长审核</h2>
        <span className="review-date">{formatDate(todayPlan.date)} {todayPlan.dayOfWeek}</span>
      </div>

      {successMsg && <div className="success-msg">{successMsg}</div>}

      <div className="review-stats">
        <div className="stat-card done-card">
          <span className="stat-num">{doneTasks.length + verifiedTasks.length}</span>
          <span className="stat-label">已完成</span>
        </div>
        <div className="stat-card pending-card">
          <span className="stat-num">{pendingTasks.length}</span>
          <span className="stat-label">未完成</span>
        </div>
        <div className="stat-card verified-card">
          <span className="stat-num">{verifiedTasks.length}</span>
          <span className="stat-label">已审核</span>
        </div>
      </div>

      {/* 已完成待审核 */}
      {doneTasks.length > 0 && (
        <div className="review-section">
          <div className="section-header">
            <h3>✅ 已完成待审核</h3>
            <button onClick={handleVerifyAll} className="verify-all-btn">
              一键审核全部
            </button>
          </div>
          <div className="task-review-list">
            {doneTasks.map(task => {
              const planTask = todayPlan.tasks.find(t => t.id === task.taskId);
              return (
                <div key={task.taskId} className="review-item done">
                  <span className="review-category">{planTask?.category || ''}</span>
                  <span className="review-name">{planTask?.name || task.taskId}</span>
                  <span className="review-time">
                    {task.completedAt ? new Date(task.completedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 已审核 */}
      {verifiedTasks.length > 0 && (
        <div className="review-section">
          <h3>🔵 已审核通过</h3>
          <div className="task-review-list">
            {verifiedTasks.map(task => {
              const planTask = todayPlan.tasks.find(t => t.id === task.taskId);
              return (
                <div key={task.taskId} className="review-item verified">
                  <span className="review-category">{planTask?.category || ''}</span>
                  <span className="review-name">{planTask?.name || task.taskId}</span>
                  <span className="review-time">
                    {task.verifiedAt ? new Date(task.verifiedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 未完成 */}
      {pendingTasks.length > 0 && (
        <div className="review-section">
          <h3>⏳ 尚未完成</h3>
          <div className="task-review-list">
            {pendingTasks.map(task => (
              <div key={task.id} className="review-item pending">
                <span className="review-category">{task.category}</span>
                <span className="review-name">{task.name}</span>
                <span className="review-status-tag">未完成</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ParentReviewPage;
