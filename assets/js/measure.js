/* ============================================================
   在线测量：房间尺寸 → 面积 / 投影 / 延米 / 板材估算
   ============================================================ */
(function () {
  "use strict";
  const host = document.getElementById("rooms");
  if (!host) return;

  const TYPES = {
    wardrobe: { label: "衣柜", h: 2.4, k: 1.0 },
    kitchen: { label: "橱柜", h: 0.85, k: 1.1 },
    bookcase: { label: "书柜", h: 2.4, k: 1.0 },
    shoe: { label: "鞋柜", h: 1.1, k: 1.0 },
    tv: { label: "电视柜", h: 2.4, k: 1.0 },
    tatami: { label: "榻榻米", h: 0.45, k: 1.2 },
    laundry: { label: "家政柜", h: 2.4, k: 1.0 },
    none: { label: "本房间不做柜", h: 0, k: 0 }
  };
  const ROOM_PRESET = {
    "卧室": "wardrobe", "次卧": "wardrobe", "主卧": "wardrobe",
    "厨房": "kitchen", "书房": "bookcase", "玄关": "shoe",
    "客厅": "tv", "阳台": "laundry", "儿童房": "tatami", "衣帽间": "wardrobe"
  };

  let rooms = [];
  let seq = 0;

  function uid() { return "r" + ++seq; }

  function makeRoom(preset) {
    const name = preset || "卧室";
    const type = ROOM_PRESET[name] || "wardrobe";
    return { id: uid(), name: name, type: type, L: 4.2, W: 3.3, H: 2.8, cabLen: 3.0 };
  }

  /* ---------- 渲染房间卡片 ---------- */
  function render() {
    host.innerHTML = rooms.map(function (r, i) {
      const typeOpts = Object.keys(TYPES).map(function (k) {
        return '<option value="' + k + '"' + (r.type === k ? " selected" : "") + ">" + TYPES[k].label + "</option>";
      }).join("");
      return (
        '<div class="room-card" data-id="' + r.id + '">' +
          '<div class="rm-head"><b>房间 ' + (i + 1) + ' · ' + r.name + "</b>" +
            '<button class="del" data-del="' + r.id + '">删除</button></div>' +
          '<div class="grid4">' +
            field("长 (m)", "L", r.L, r.id) +
            field("宽 (m)", "W", r.W, r.id) +
            field("高 (m)", "H", r.H, r.id) +
            field("柜体长度 (m)", "cabLen", r.cabLen, r.id) +
          "</div>" +
          '<div class="field"><label>房间 / 柜体类型</label>' +
            '<select class="input" data-k="type" data-id="' + r.id + '">' + typeOpts + "</select></div>" +
        "</div>"
      );
    }).join("");
  }

  function field(label, key, val, id) {
    return '<div class="field"><label>' + label + "</label>" +
      '<input class="input" type="number" step="0.01" min="0" max="40" value="' + val +
      '" data-k="' + key + '" data-id="' + id + '"></div>';
  }

  /* ---------- 事件 ---------- */
  host.addEventListener("input", function (e) {
    const el = e.target;
    const id = el.dataset.id;
    const key = el.dataset.k;
    if (!id || !key) return;
    const room = rooms.find(function (r) { return r.id === id; });
    if (!room) return;
    if (key === "type") {
      room.type = el.value;
      // 类型变化时同步推荐柜体长度（不超过房间短边）
      const shortSide = Math.min(room.L, room.W);
      room.cabLen = Math.min(shortSide, TYPES[el.value].label === "本房间不做柜" ? 0 : shortSide);
      render();
      calc();
      return;
    }
    room[key] = parseFloat(el.value) || 0;
    calc();
  });

  host.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-del]");
    if (!btn) return;
    rooms = rooms.filter(function (r) { return r.id !== btn.dataset.del; });
    if (!rooms.length) rooms.push(makeRoom("卧室"));
    render();
    calc();
  });

  document.getElementById("addRoom").addEventListener("click", function () {
    if (rooms.length >= 8) return pbToast("最多支持 8 个房间", "bad");
    rooms.push(makeRoom("次卧"));
    render();
    calc();
  });

  document.getElementById("calcBtn").addEventListener("click", function () {
    calc(true);
  });

  document.getElementById("clearBtn").addEventListener("click", function () {
    rooms = [makeRoom("卧室")];
    render();
    resetView();
    save();
    pbToast("已清空并恢复默认房间");
  });

  /* ---------- 计算 ---------- */
  let lastResult = null;

  function calc(showToast) {
    const doorCount = Math.max(0, parseFloat(document.getElementById("doorCount").value) || 0);
    const winCount = Math.max(0, parseFloat(document.getElementById("winCount").value) || 0);

    let areaSum = 0, wallGrossSum = 0, projSum = 0, meterSum = 0, bad = 0;
    const rows = rooms.map(function (r) {
      const L = Math.max(0, r.L), W = Math.max(0, r.W), H = Math.max(0, r.H);
      if (!L || !W || !H) bad++;
      const floor = L * W;
      const wall = 2 * (L + W) * H;
      const meta = TYPES[r.type] || TYPES.none;
      const proj = meta.h ? Math.max(0, r.cabLen) * meta.h : 0;
      const meter = meta.h ? Math.max(0, r.cabLen) : 0;
      areaSum += floor; wallGrossSum += wall; projSum += proj; meterSum += meter;
      return { name: r.name, L: L, W: W, H: H, floor: floor, wall: wall, proj: proj, meter: meter, type: meta.label };
    });

    const deduct = doorCount * 1.8 + winCount * 2.4;
    const wallNet = Math.max(0, wallGrossSum - deduct);
    const boards = projSum * 2.6;
    const sheets = Math.ceil(boards / 2.98);
    const days = rooms.length ? 25 + rooms.length * 2 : 0;

    document.getElementById("totalArea").textContent = areaSum ? areaSum.toFixed(2) : "—";

    const lines = [
      ["墙面净面积", wallNet.toFixed(2) + " ㎡"],
      ["柜体投影面积", projSum.toFixed(2) + " ㎡"],
      ["柜体总延米", meterSum.toFixed(2) + " m"],
      ["板材需求", boards.toFixed(1) + " ㎡ ≈ " + sheets + " 张"],
      ["预计生产周期", days ? days + " 天" : "—"],
      ["房间数量", rooms.length + " 间"]
    ];
    document.getElementById("resLines").innerHTML = lines.map(function (l) {
      return '<div class="res-line"><span class="muted">' + l[0] + "</span><b>" + l[1] + "</b></div>";
    }).join("");

    document.querySelector("#roomTable tbody").innerHTML = rows.map(function (r) {
      return "<tr><td>" + r.name + "<br><span class='tiny'>" + r.type + "</span></td>" +
        "<td>" + r.floor.toFixed(2) + "</td><td>" + r.wall.toFixed(2) + "</td>" +
        "<td>" + r.proj.toFixed(2) + "</td><td>" + r.meter.toFixed(2) + "</td></tr>";
    }).join("");

    const suggest = document.getElementById("suggest");
    if (bad) {
      suggest.textContent = "有 " + bad + " 个房间缺少有效尺寸，补全后数据更准确。";
    } else if (projSum > 0) {
      suggest.textContent = "按当前配置，板材约需 " + sheets + " 张，建议预留 8% 损耗；下一步可生成明细报价。";
    } else {
      suggest.textContent = "尚未选择柜体类型，可在房间卡片中选择后重新计算。";
    }

    lastResult = { areaSum: areaSum, wallNet: wallNet, projSum: projSum, meterSum: meterSum, boards: boards, sheets: sheets, days: days, rows: rows, deduct: deduct };
    save();
    if (showToast) pbToast(bad ? "已计算，但有房间尺寸不完整" : "测算完成", bad ? "bad" : "ok");
  }

  function resetView() {
    document.getElementById("totalArea").textContent = "—";
    document.getElementById("resLines").innerHTML = "";
    document.querySelector("#roomTable tbody").innerHTML = '<tr><td colspan="5" class="muted">尚未计算</td></tr>';
    document.getElementById("suggest").textContent = "";
    lastResult = null;
  }

  /* ---------- 导出 ---------- */
  document.getElementById("exportBtn").addEventListener("click", function () {
    if (!lastResult) { pbToast("请先点击「开始计算」", "bad"); return; }
    const r = lastResult;
    const stamp = new Date().toLocaleString("zh-CN");
    let txt = "浦北全屋定制 · 在线测量单\n";
    txt += "生成时间：" + stamp + "\n";
    txt += "咨询电话：134-1227-7880\n";
    txt += "----------------------------------------\n";
    r.rows.forEach(function (x, i) {
      txt += "房间" + (i + 1) + " · " + x.name + "（" + x.type + "）\n";
      txt += "  尺寸：长 " + x.L.toFixed(2) + "m × 宽 " + x.W.toFixed(2) + "m × 高 " + x.H.toFixed(2) + "m\n";
      txt += "  地面面积：" + x.floor.toFixed(2) + " ㎡｜墙面：" + x.wall.toFixed(2) + " ㎡\n";
      txt += "  柜体投影：" + x.proj.toFixed(2) + " ㎡｜延米：" + x.meter.toFixed(2) + " m\n";
    });
    txt += "----------------------------------------\n";
    txt += "合计地面面积：" + r.areaSum.toFixed(2) + " ㎡\n";
    txt += "墙面净面积（已扣门窗 " + r.deduct.toFixed(1) + " ㎡）：" + r.wallNet.toFixed(2) + " ㎡\n";
    txt += "柜体投影面积：" + r.projSum.toFixed(2) + " ㎡\n";
    txt += "柜体总延米：" + r.meterSum.toFixed(2) + " m\n";
    txt += "板材估算：" + r.boards.toFixed(1) + " ㎡（约 " + r.sheets + " 张）\n";
    txt += "预计生产周期：" + r.days + " 天\n";
    txt += "\n说明：本单为前期估算，最终以设计师上门复尺为准。\n";

    const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "浦北全屋定制-测量单-" + new Date().toISOString().slice(0, 10) + ".txt";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
    pbToast("测量单已导出");
  });

  /* ---------- 持久化 ---------- */
  function save() {
    try {
      localStorage.setItem("pb_measure", JSON.stringify({
        rooms: rooms,
        door: document.getElementById("doorCount").value,
        win: document.getElementById("winCount").value
      }));
    } catch (e) {}
  }
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem("pb_measure") || "null");
      if (d && d.rooms && d.rooms.length) {
        rooms = d.rooms;
        seq = rooms.length;
        document.getElementById("doorCount").value = d.door || 2;
        document.getElementById("winCount").value = d.win || 3;
        return true;
      }
    } catch (e) {}
    return false;
  }

  /* ---------- 初始化 ---------- */
  if (!load()) rooms = [makeRoom("卧室"), makeRoom("厨房")];
  render();
  calc();
  ["doorCount", "winCount"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", function () { calc(); });
  });
})();
