const app = getApp();

// 允许通过 path 参数直达的页面白名单（与站点 sitemap 对齐，避免任意跳转）
const PAGES = {
  "index.html": "浦北全屋定制",
  "products.html": "全屋定制",
  "design.html": "装修设计",
  "showroom.html": "720 展厅",
  "measure.html": "在线测量",
  "quote.html": "智能报价",
  "cases.html": "完工案例",
  "reviews.html": "客户评价",
  "about.html": "关于我们",
  "contact.html": "联系我们",
  "faq.html": "常见问题",
  "privacy.html": "隐私政策",
  "terms.html": "服务条款",
  "sitemap.html": "网站地图"
};
// 案例详情页 case-1 ~ case-12
for (let i = 1; i <= 12; i++) PAGES["case-" + i + ".html"] = "案例详情";

function resolvePath(raw) {
  if (!raw) return "";
  let p = String(raw);
  try {
    p = decodeURIComponent(p);
  } catch (e) {}
  p = p.split("?")[0].split("#")[0].replace(/^\/+/, "").toLowerCase();
  if (!p || p === "index.html" || p === "home") return "";
  if (!/^[a-z0-9-]+\.html$/.test(p)) return "";
  return PAGES[p] ? p : "";
}

Page({
  data: {
    url: "",
    displayUrl: "",
    failed: false
  },

  onLoad(options) {
    this.pagePath = resolvePath(options && options.path);
    this.baseUrl = app.globalData.site + (this.pagePath ? "/" + this.pagePath : "/");
    this.shareTitle = this.pagePath
      ? PAGES[this.pagePath] + " · 浦北全屋定制"
      : "浦北全屋定制 · 装修设计";

    if (this.pagePath) wx.setNavigationBarTitle({ title: PAGES[this.pagePath] });

    this.setData({
      url: this.baseUrl + "?utm_source=miniprogram",
      displayUrl: this.baseUrl
    });
    wx.showLoading({ title: "加载中", mask: false });
  },

  onWebLoad() {
    wx.hideLoading();
    if (this.data.failed) this.setData({ failed: false });
  },

  onWebError() {
    wx.hideLoading();
    this.setData({ failed: true });
  },

  // 重试：加时间戳强制 web-view 重新发起请求
  retry() {
    wx.showLoading({ title: "重新加载", mask: false });
    this.setData({
      failed: false,
      url: this.baseUrl + "?utm_source=miniprogram&_r=" + Date.now()
    });
  },

  copy() {
    wx.setClipboardData({
      data: this.baseUrl,
      success() {
        wx.showToast({ title: "地址已复制", icon: "none" });
      }
    });
  },

  onShareAppMessage() {
    return {
      title: this.shareTitle,
      path: "/pages/webview/index" + (this.pagePath ? "?path=" + encodeURIComponent(this.pagePath) : ""),
      imageUrl: "/assets/share.jpg"
    };
  },

  onShareTimeline() {
    return {
      title: this.shareTitle,
      query: this.pagePath ? "path=" + encodeURIComponent(this.pagePath) : "",
      imageUrl: "/assets/share.jpg"
    };
  }
});
