import React, { useState } from 'react';
import { setParentPassword } from '../utils/storage';
import './SettingsPage.css';

const SettingsPage: React.FC = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState<'success' | 'error'>('success');

  const handleSetPassword = () => {
    if (!newPassword || !confirmPassword) {
      setMsg('请填写密码');
      setMsgType('error');
      return;
    }
    if (newPassword !== confirmPassword) {
      setMsg('两次输入的密码不一致');
      setMsgType('error');
      return;
    }
    if (newPassword.length < 4) {
      setMsg('密码至少需要4位');
      setMsgType('error');
      return;
    }

    setParentPassword(newPassword);
    setMsg('家长密码设置成功！');
    setMsgType('success');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleClearData = () => {
    if (window.confirm('确定要清除所有作业记录吗？此操作不可恢复！')) {
      localStorage.removeItem('homework-completion-records');
      setMsg('所有记录已清除');
      setMsgType('success');
    }
  };

  return (
    <div className="settings-page">
      <h2>设置</h2>

      {/* 家长密码 */}
      <div className="settings-section">
        <h3>🔐 家长密码</h3>
        <p className="settings-desc">设置密码后，家长审核功能需要密码验证</p>
        <div className="settings-form">
          <input
            type="password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            placeholder="新密码（至少4位）"
            className="settings-input"
          />
          <input
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            placeholder="确认密码"
            className="settings-input"
          />
          <button onClick={handleSetPassword} className="settings-btn primary">
            保存密码
          </button>
        </div>
      </div>

      {/* 数据管理 */}
      <div className="settings-section">
        <h3>📦 数据管理</h3>
        <p className="settings-desc">清除所有作业完成记录（作业计划不受影响）</p>
        <button onClick={handleClearData} className="settings-btn danger">
          清除所有记录
        </button>
      </div>

      {/* 关于 */}
      <div className="settings-section">
        <h3>ℹ️ 关于</h3>
        <p className="settings-desc">
          点点作业打卡系统 v1.0<br />
          帮助小朋友养成每天完成作业的好习惯！
        </p>
      </div>

      {msg && (
        <div className={`settings-toast ${msgType}`}>
          {msg}
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
