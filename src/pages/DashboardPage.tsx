import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';
import { DashboardStats } from '../types';
import { loadCompletionRecords } from '../utils/storage';
import './DashboardPage.css';

const COLORS = ['#22c55e', '#f59e0b', '#ef4444', '#6366f1'];
const STATUS_LABELS: Record<string, string> = { done: '已完成', verified: '已审核', pending: '未完成' };

const DashboardPage: React.FC = () => {
  const [stats] = useState<DashboardStats | null>(() => {
    const records = loadCompletionRecords();
    if (records.length === 0) return null;

    const totalTasks = records.reduce((sum, r) => sum + r.tasks.length, 0);
    const completedTasks = records.reduce((sum, r) => sum + r.tasks.filter(t => t.status === 'done' || t.status === 'verified').length, 0);
    const verifiedTasks = records.reduce((sum, r) => sum + r.tasks.filter(t => t.status === 'verified').length, 0);

    return {
      totalTasks,
      completedTasks,
      verifiedTasks,
      completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      verificationRate: completedTasks > 0 ? Math.round((verifiedTasks / completedTasks) * 100) : 0,
      dailyRecords: records.sort((a, b) => a.date.localeCompare(b.date)),
    };
  });
  const [viewMode, setViewMode] = useState<'overview' | 'weekly' | 'monthly'>('overview');

  // 每日完成趋势数据（最近14天）
  const dailyTrendData = useMemo(() => {
    if (!stats) return [];
    const last14 = stats.dailyRecords.slice(-14);
    return last14.map(r => {
      const done = r.tasks.filter(t => t.status === 'done' || t.status === 'verified').length;
      const verified = r.tasks.filter(t => t.status === 'verified').length;
      const total = r.tasks.length;
      return {
        date: r.date.slice(5), // MM-DD
        done,
        verified,
        total,
        rate: total > 0 ? Math.round((done / total) * 100) : 0,
      };
    });
  }, [stats]);

  // 分类统计
  const categoryData = useMemo(() => {
    if (!stats) return [];
    const catMap = new Map<string, { done: number; total: number }>();
    stats.dailyRecords.forEach(record => {
      record.tasks.forEach(task => {
        // 从 taskId 提取分类: date-category-name
        const parts = task.taskId.split('-');
        if (parts.length >= 3) {
          const category = parts[1];
          if (!catMap.has(category)) {
            catMap.set(category, { done: 0, total: 0 });
          }
          const c = catMap.get(category)!;
          c.total++;
          if (task.status === 'done' || task.status === 'verified') c.done++;
        }
      });
    });
    return Array.from(catMap.entries()).map(([name, data]) => ({
      name,
      完成: data.done,
      未完成: data.total - data.done,
    }));
  }, [stats]);

  // 周统计
  const weeklyData = useMemo(() => {
    if (!stats) return [];
    const weekMap = new Map<string, { done: number; total: number; verified: number }>();
    stats.dailyRecords.forEach(r => {
      const d = new Date(r.date);
      // 获取该日期所在周的周一日期
      const day = d.getDay();
      const monday = new Date(d);
      monday.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
      const weekKey = monday.toISOString().split('T')[0];

      if (!weekMap.has(weekKey)) {
        weekMap.set(weekKey, { done: 0, total: 0, verified: 0 });
      }
      const w = weekMap.get(weekKey)!;
      w.total += r.tasks.length;
      w.done += r.tasks.filter(t => t.status === 'done' || t.status === 'verified').length;
      w.verified += r.tasks.filter(t => t.status === 'verified').length;
    });
    return Array.from(weekMap.entries()).map(([week, data]) => ({
      name: `第${week.slice(5)}周`,
      week,
      ...data,
    }));
  }, [stats]);

  // 总体状态分布
  const statusDistribution = useMemo(() => {
    if (!stats) return [];
    let done = 0, verified = 0, pending = 0;
    stats.dailyRecords.forEach(r => {
      r.tasks.forEach(t => {
        if (t.status === 'verified') verified++;
        else if (t.status === 'done') done++;
        else pending++;
      });
    });
    return [
      { name: '已审核', value: verified, color: '#6366f1' },
      { name: '已完成', value: done, color: '#22c55e' },
      { name: '未完成', value: pending, color: '#f59e0b' },
    ];
  }, [stats]);

  if (!stats) {
    return <div className="page-loading">加载中...</div>;
  }

  return (
    <div className="dashboard-page">
      <div className="dash-header">
        <h2>作业完成情况</h2>
        <div className="view-tabs">
          <button className={`tab-btn ${viewMode === 'overview' ? 'active' : ''}`} onClick={() => setViewMode('overview')}>总览</button>
          <button className={`tab-btn ${viewMode === 'weekly' ? 'active' : ''}`} onClick={() => setViewMode('weekly')}>周报</button>
          <button className={`tab-btn ${viewMode === 'monthly' ? 'active' : ''}`} onClick={() => setViewMode('monthly')}>趋势</button>
        </div>
      </div>

      {/* 总览卡片 */}
      <div className="overview-cards">
        <div className="overview-card">
          <div className="card-value green">{stats.completionRate}%</div>
          <div className="card-label">完成率</div>
        </div>
        <div className="overview-card">
          <div className="card-value blue">{stats.verificationRate}%</div>
          <div className="card-label">审核率</div>
        </div>
        <div className="overview-card">
          <div className="card-value purple">{stats.verifiedTasks}</div>
          <div className="card-label">已审核任务</div>
        </div>
        <div className="overview-card">
          <div className="card-value orange">{stats.dailyRecords.length}</div>
          <div className="card-label">记录天数</div>
        </div>
      </div>

      {viewMode === 'overview' && (
        <>
          {/* 状态分布饼图 */}
          <div className="chart-section">
            <h3>任务状态分布</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, value, percent }) => `${name} ${value}个 (${(percent * 100).toFixed(0)}%)`}
                  >
                    {statusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 分类统计 */}
          {categoryData.length > 0 && (
            <div className="chart-section">
              <h3>各科目完成情况</h3>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={categoryData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" />
                    <YAxis type="category" dataKey="name" width={50} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="完成" stackId="a" fill="#22c55e" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="未完成" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </>
      )}

      {viewMode === 'weekly' && (
        <div className="chart-section">
          <h3>每周完成统计</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="done" name="已完成" fill="#22c55e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="verified" name="已审核" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {viewMode === 'monthly' && (
        <div className="chart-section">
          <h3>每日完成趋势（近14天）</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={dailyTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} />
                <Tooltip formatter={(value: number) => `${value}%`} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="rate"
                  name="完成率"
                  stroke="#667eea"
                  strokeWidth={3}
                  dot={{ fill: '#667eea', r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* 最近记录列表 */}
      <div className="chart-section">
        <h3>最近完成记录</h3>
        <div className="recent-records">
          {stats.dailyRecords.slice(-7).reverse().map(record => {
            const done = record.tasks.filter(t => t.status === 'done' || t.status === 'verified').length;
            const total = record.tasks.length;
            return (
              <div key={record.date} className="record-row">
                <span className="record-date">{record.date}</span>
                <div className="record-bar-container">
                  <div className="record-bar">
                    <div
                      className="record-bar-fill"
                      style={{ width: total > 0 ? `${(done / total) * 100}%` : '0%' }}
                    />
                  </div>
                </div>
                <span className="record-text">{done}/{total}</span>
                {record.allVerified && <span className="record-badge verified">已审核</span>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
