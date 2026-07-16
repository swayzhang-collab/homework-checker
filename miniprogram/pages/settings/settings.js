// 设置页面
const storage = require('../../utils/storage');

Page({
  data: {
    pwd1: '',
    pwd2: '',
  },

  onPwd1Input(e) {
    this.setData({ pwd1: e.detail.value });
  },

  onPwd2Input(e) {
    this.setData({ pwd2: e.detail.value });
  },

  savePassword() {
    const { pwd1, pwd2 } = this.data;
    if (!pwd1 || !pwd2) {
      wx.showToast({ title: '请填写密码', icon: 'none' });
      return;
    }
    if (pwd1 !== pwd2) {
      wx.showToast({ title: '两次密码不一致', icon: 'none' });
      return;
    }
    if (pwd1.length < 4) {
      wx.showToast({ title: '密码至少4位', icon: 'none' });
      return;
    }
    storage.setParentPwd(pwd1);
    wx.showToast({ title: '密码设置成功！', icon: 'success' });
    this.setData({ pwd1: '', pwd2: '' });
  },

  clearData() {
    wx.showModal({
      title: '确认清除',
      content: '确定要清除所有作业记录吗？此操作不可恢复！',
      success: (res) => {
        if (res.confirm) {
          storage.setRecords([]);
          wx.showToast({ title: '所有记录已清除', icon: 'success' });
        }
      },
    });
  },
});
