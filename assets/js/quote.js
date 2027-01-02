/* ============================================================
   智能报价：品类 × 板材 × 五金 × 安装 实时计算
   ============================================================ */
(function () {
  "use strict";
  const host = document.getElementById("items");
  if (!host) return;

  const CATS = [
    { id: "wardrobe", name: "通顶衣柜", unit: "㎡", price: 980, qty: 6, on: true },
    { id: "kitchen", name: "橱柜（地柜+吊柜）", unit: "延米", price: 1280, qty: 4, on: true },
    { id: "bookcase", name: "书柜 / 展示柜", unit: "㎡", price: 860, qty: 4, on: false },
    { id: "shoe", name: "玄关鞋柜", unit: "㎡", price: 760, qty: 2, on: false },
    { id: "tv", name: "电视柜 / 电视墙", unit: "㎡", price: 720, qty: 3, on: false },
    { id: "tatami", name: "榻榻米一体柜", unit: "㎡", price: 820, qty: 4, on: false },
    { id: "balcony", name: "阳台家政柜", unit: "㎡", price: 700, qty: 2, on: false },
    { id: "desk", name: "书桌 / 梳妆台", unit: "延米", price: 650, qty: 2, on: false },
    { id: "panel", name: "护墙板", unit: "㎡", price: 420, qty: 12, on: false },
    { id: "light", name: "柜内灯带", unit: "米", price: 60, qty: 10, on: false }
  ];

  const BOARD = { particle: { k: 1, label: "ENF 颗粒板" }, eco: { k: 1.18, label: "生态板" }, plywood: { k: 1.28, label: "多层实木" }, solid: { k: 1.6, label: "实木指接" } };
  const HW = { basic: { k: 1, label: "国产静音五金" }, import: { k: 1.12, label: "进口阻尼五金" }, top: { k: 1.26, label: "百隆/海蒂诗" } };
  const INSTALL = { standard: { k: 0, label: "标准安装" }, express: { k: 0.08, label: "加急交付" }, demolish: { k: 0.05, label: "含拆旧清运" } };

  const state = { board: "particle", hw: "basic", install: "standard" };
  let lastQuote = null;

  /* ---------- 渲染品类 ---------- */
  const PHOTO = {
    wardrobe: "real-19.jpg", kitchen: "real-04.jpg", bookcase: "real-08.jpg",
    shoe: "real-14.jpg", tv: "real-18.jpg", tatami: "real-05.jpg",
    balcony: "real-11.jpg", desk: "real-02.jpg", panel: "real-03.jpg", light: "real-07.jpg"
  };

  function renderCats() {
    host.innerHTML = CATS.map(function (c) {
      return '<div class="q-item' + (c.on ? " on" : "") + '" data-id="' + c.id + '">' +
        '<label class="nm"><input type="checkbox" ' + (c.on ? "checked" : "") + ' data-check="' + c.id + '">' +
          '<span class="q-th"><img src="assets/images/real/' + (PHOTO[c.id] || "real-19.jpg") + '" alt="" loading="lazy" decoding="async"></span>' +
          c.name + '<span class="price">¥' + c.price + " / " + c.unit + "</span></label>" +
        '<div class="qty"><input type="number" min="0" step="0.5" value="' + c.qty + '" data-qty="' + c.id + '"><span>' + c.unit + "</span></div>" +
      "</div>";
    }).join("");
  }

  /* ---------- 交互 ---------- */
  host.addEventListener("input", function (e) {
    const t = e.target;
    if (t.dataset.check) {
      const c = CATS.find(function (x) { return x.id === t.dataset.check; });
      c.on = t.checked;
      t.closest(".q-item").classList.toggle("on", c.on);
    } else if (t.dataset.qty) {
      const c = CATS.find(function (x) { return x.id === t.dataset.qty; });
      c.qty = Math.max(0, parseFloat(t.value) || 0);
    }
    calc();
  });

  document.querySelectorAll(".opts").forEach(function (group) {
    const key = group.dataset.group;
    group.addEventListener("click", function (e) {
      const opt = e.target.closest(".opt");
      if (!opt) return;
      group.querySelectorAll(".opt").forEach(function (o) { o.classList.remove("on"); });
      opt.classList.add("on");
      state[key] = opt.dataset.val;
      calc();
    });
  });

  /* ---------- 计算 ---------- */
  const fmt = function (n) { return "¥" + Math.round(n).toLocaleString("zh-CN"); };

  function calc() {
    const bk = BOARD[state.board].k;
    const hk = HW[state.hw].k;
    const rows = CATS.filter(function (c) { return c.on && c.qty > 0; }).map(function (c) {
      const unit = c.price * bk * hk;
      const sub = unit * c.qty;
      return { name: c.name, unit: c.unit, qty: c.qty, price: unit, sub: sub };
    });

    const base = rows.reduce(function (s, r) { return s + r.sub; }, 0);
    const installRate = INSTALL[state.install].k;
    const installFee = base * installRate;
    const designFee = base >= 15000 ? 0 : (base > 0 ? 600 : 0);
    const total = base + installFee + designFee;

    document.querySelector("#quoteTable tbody").innerHTML = rows.length
      ? rows.map(function (r) {
          return "<tr><td>" + r.name + "<br><span class='tiny'>" + fmt(r.price) + " / " + r.unit + "</span></td>" +
            "<td>" + r.qty + " " + r.unit + "</td><td>" + fmt(r.sub) + "</td></tr>";
        }).join("")
      : '<tr><td colspan="3" class="muted">请先勾选柜体品类</td></tr>';

    document.getElementById("grandTotal").textContent = fmt(total);
    document.getElementById("sumBase").textContent = fmt(base);
    document.getElementById("sumInstall").textContent = fmt(installFee);
    document.getElementById("sumDesign").textContent = designFee ? fmt(designFee) : "免费";
    document.getElementById("sumAll").textContent = fmt(total);

    document.getElementById("quoteNote").textContent = base >= 15000
      ? "已含免费设计（满 15000 元减免）。最终以复尺后的正式合同为准。"
      : (base > 0 ? "柜体合计满 15000 元可免设计费，当前还差 " + fmt(15000 - base) + "。" : "报价为前期估算，最终以复尺后的正式合同为准。");

    lastQuote = { rows: rows, base: base, installFee: installFee, designFee: designFee, total: total, board: BOARD[state.board], hw: HW[state.hw], install: INSTALL[state.install] };
  }

  /* ---------- 导入测量数据 ---------- */
  document.getElementById("importMeasure").addEventListener("click", function () {
    let d = null;
    try { d = JSON.parse(localStorage.getItem("pb_measure") || "null"); } catch (e) {}
    if (!d || !d.rooms || !d.rooms.length) {
      pbToast("还没有测量数据，先去「在线测量」填一下", "bad");
      return;
    }
    const map = { wardrobe: "wardrobe", kitchen: "kitchen", bookcase: "bookcase", shoe: "shoe", tv: "tv", tatami: "tatami", laundry: "balcony" };
    let touched = 0;
    d.rooms.forEach(function (r) {
      const target = map[r.type];
      if (!target) return;
      const c = CATS.find(function (x) { return x.id === target; });
      if (!c) return;
      const L = Math.max(0, r.L), W = Math.max(0, r.W);
      const val = target === "kitchen" || target === "desk" ? Math.min(L, W) : Math.max(0, r.cabLen) * 2.4 * 0.85;
      if (val > 0) { c.qty = Math.round(val * 10) / 10; c.on = true; touched++; }
    });
    if (!touched) { pbToast("测量数据里没有可用的柜体", "bad"); return; }
    renderCats();
    calc();
    pbToast("已按测量数据填入 " + touched + " 项品类");
  });

  /* ---------- 导出 ---------- */
  document.getElementById("exportQuote").addEventListener("click", function () {
    if (!lastQuote || !lastQuote.rows.length) { pbToast("请先勾选至少一个柜体品类", "bad"); return; }
    const q = lastQuote;
    const line = "----------------------------------------\n";
    let txt = "浦北全屋定制 · 预估报价单\n";
    txt += "生成时间：" + new Date().toLocaleString("zh-CN") + "\n";
    txt += "板材等级：" + q.board.label + "｜五金：" + q.hw.label + "｜安装：" + q.install.label + "\n" + line;
    q.rows.forEach(function (r) {
      txt += "- " + r.name + "\n";
      txt += "  数量：" + r.qty + " " + r.unit + "｜单价：" + Math.round(r.price) + " 元/" + r.unit + "｜小计：" + Math.round(r.sub) + " 元\n";
    });
    txt += line;
    txt += "柜体合计：" + Math.round(q.base) + " 元\n";
    txt += "安装服务：" + Math.round(q.installFee) + " 元\n";
    txt += "设计费：" + (q.designFee ? q.designFee + " 元" : "免费") + "\n";
    txt += "预估总价：" + Math.round(q.total) + " 元\n" + line;
    txt += "说明：本报价为前期估算，不含水电、瓦工、木工、油漆等硬装工程；最终以复尺后的正式合同为准。\n";
    txt += "咨询电话：134-1227-7880\n";

    const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "浦北全屋定制-报价单-" + new Date().toISOString().slice(0, 10) + ".txt";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
    pbToast("报价单已导出");
  });

  renderCats();
  calc();
})();
