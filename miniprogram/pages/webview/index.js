const app = getApp();

Page({
  data: {
    url: ""
  },
  onLoad(options) {
    const path = options.path ? decodeURIComponent(options.path) : "";
    this.setData({
      url: app.globalData.site + "/" + path
    });
  },
  onShareAppMessage() {
    return {
      title: "浦北全屋定制 · 装修设计",
      path: "/pages/webview/index"
    };
  }
});
