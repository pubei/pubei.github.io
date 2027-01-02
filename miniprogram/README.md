# 微信小程序（web-view 套壳）

## 前置条件（缺一不可）
1. 小程序 AppID（个人或企业主体均可，web-view 需企业主体才完全可用）
2. 域名**已备案**（当前 `zhangw.eu.cc` 若未备案，web-view 会被拒绝加载）
3. 小程序后台 → 开发管理 → 开发设置 → **业务域名** 添加 `zhangw.eu.cc`，并下载校验文件
4. 把校验文件（形如 `xxxxxxxxxxxx.txt`）放到网站根目录，确保 `https://zhangw.eu.cc/xxxx.txt` 可访问

## 使用步骤
1. 微信开发者工具 → 导入项目 → 目录选择本 `miniprogram/` 文件夹
2. 把 `project.config.json` 里的 `appid` 改成你的真实 AppID
3. 编译预览，即可看到整站（web-view 加载 https://zhangw.eu.cc）

## 说明
- 这是「套壳」方案：小程序内直接展示现有网站，功能与网站完全一致（含 720 展厅、报价、测量）
- 微信不支持 web-view 内的文件上传下载、部分支付能力受限
- 若后续要原生小程序体验（原生页面 + 分包），需要把 15 个页面重写为 WXML，工作量远大于套壳
