Page({
  data: {
    webUrl: '',
    loadError: false
  },
  onLoad() {
    const app = getApp();
    const url = app.globalData.webUrl;
    if (!url || url === 'https://你的域名/app.html') {
      this.setData({ loadError: true });
      wx.showModal({
        title: '请先配置网页地址',
        content: '在 miniprogram/app.js 中修改 webUrl 为你的线上地址',
        showCancel: false
      });
      return;
    }
    this.setData({ webUrl: url });
  },
  onMessage(e) {
    console.log('网页消息:', e.detail);
  },
  onError(e) {
    console.error('web-view 加载失败:', e.detail);
    this.setData({ loadError: true });
  },
  onWebViewLoad() {
    this.setData({ loadError: false });
  },
  retry() {
    const app = getApp();
    this.setData({ loadError: false, webUrl: '' });
    setTimeout(() => {
      this.setData({ webUrl: app.globalData.webUrl });
    }, 200);
  }
});