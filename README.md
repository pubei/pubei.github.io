# 浦北全屋定制 · 装修设计官网

液态玻璃（Liquid Glass）× Google Material 3 模块风格的全屋定制与装修设计企业站，纯静态、零构建、零依赖。

线上地址：<https://zhangw.eu.cc/>

## 技术栈

- 纯 HTML + CSS + 原生 JavaScript，无框架、无打包步骤
- `backdrop-filter` 磨砂玻璃 + conic-gradient 高光描边
- Canvas 实现 720° 全景（`assets/js/pano.js`）
- SVG 实现衣柜安装分解动画（`assets/js/wardrobe.js`）
- 数据仅存浏览器 `localStorage`，无后端依赖

## 目录结构

```
.
├── index.html            首页（Hero / 服务矩阵 / 安装动画 / 产品矩阵 / 流程 / 评价 / 预约）
├── products.html         全屋定制（6 大空间 + 板材工艺对比）
├── design.html           装修设计（风格库 / 三档服务 / 设计流程）
├── showroom.html         720° 全景展厅
├── measure.html          在线测量（尺寸计算 + 测量单导出）
├── quote.html            智能报价（品类×板材×五金×安装实时计算）
├── cases.html            实景案例（风格筛选）
├── reviews.html          客户评价（评分统计 + 提交）
├── about.html            关于我们
├── contact.html          在线预约
├── faq.html              常见问题（折叠面板）
├── privacy.html          隐私政策
├── terms.html            服务条款
├── sitemap.html          HTML 网站地图
├── 404.html              404 页面
├── assets/css/glass.css  设计系统（令牌 / 玻璃基元 / 组件 / 响应式）
├── assets/js/app.js      公共脚本（导航 / 滚动揭示 / 数字滚动 / 提示 / 表单校验）
├── assets/js/pano.js     720° 全景引擎
├── assets/js/wardrobe.js 衣柜安装动画时序
├── assets/js/measure.js  在线测量计算
├── assets/js/quote.js    智能报价计算
├── assets/js/reviews.js  评价系统
├── sitemap.xml           XML 站点地图
├── robots.txt            爬虫规则
└── CNAME                 GitHub Pages 自定义域名
```

`app/`、`components/`、`lib/`、`middleware.ts`、`next.config.js`、`package.json`、`vercel.json` 为早期 Next.js 版本源码，不参与 GitHub Pages 静态发布，保留备用。

## 功能模块

| 模块 | 说明 |
|---|---|
| 在线测量 | 多房间长宽高录入，自动算地面/墙面/投影面积、延米、板材张数、工期，可导出 `.txt` 测量单 |
| 智能报价 | 10 类柜体 × 4 种板材 × 3 档五金 × 3 种安装，实时明细与总价，满 15000 免设计费，可导出报价单 |
| 720° 展厅 | 拖拽环视、滚轮缩放、6 个热点、自动旋转、视角快捷键、全屏 |
| 衣柜安装动画 | 6 步时序播放（底板→侧板→层板→抽屉→门板→五金） |
| 评价系统 | 星级提交、均分与分布统计、筛选排序，单浏览器限一次 |
| 预约表单 | 11 位手机号校验、蜜罐反垃圾、成功提示 |

## 本地预览

```bash
python3 -m http.server 8787
# 打开 http://127.0.0.1:8787/
```

## 部署与维护

- 推送到 `main` 即由 GitHub Pages 自动发布（分支 `main`、目录 `/`）
- 自定义域名由 `CNAME` 指定，根域走 Cloudflare（DNS only，避免证书续期失败）
- **修改 CSS/JS 后请递增版本号**：页面引用形如 `assets/css/glass.css?v=2`，改为 `?v=3` 可避开浏览器缓存

## 联系方式

- 咨询热线：134-1227-7880
- 服务区域：广西钦州市浦北县
