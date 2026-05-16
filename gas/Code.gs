// =====================================================
// とくべつしえんがっこう しょうがくぶ1ねんせい
// こうつうあんぜん るーぶりっく
// Google Apps Script（Web App たいおう）
// =====================================================

const RUBRIC_ITEMS = [
  { id: 1,  category: "🚶 あるきかた",     name: "ほどうをあるく",              emoji: "🚶" },
  { id: 2,  category: "🚶 あるきかた",     name: "どうろにとびださない",         emoji: "🛑" },
  { id: 3,  category: "🚶 あるきかた",     name: "いちれつにならんであるく",     emoji: "👣" },
  { id: 4,  category: "🚦 しんごう",       name: "しんごうをみる",               emoji: "👁️" },
  { id: 5,  category: "🚦 しんごう",       name: "あおになるまでまつ",           emoji: "⏳" },
  { id: 6,  category: "🦓 おうだん",       name: "おうだんほどうでわたる",       emoji: "🦓" },
  { id: 7,  category: "🦓 おうだん",       name: "わたるまえにひだりみぎをみる", emoji: "👀" },
  { id: 8,  category: "🦓 おうだん",       name: "てをあげてわたる",             emoji: "✋" },
  { id: 9,  category: "⚠️ きけんをさける", name: "くるまがきたらとまる",         emoji: "🚗" },
  { id: 10, category: "⚠️ きけんをさける", name: "あんぜんなばしょでまつ",       emoji: "🏠" },
];

const LEVELS = [
  { value: 1, stars: "1 ☆",    label: "まだむずかしい",           emoji: "😓", color: "#FF6B6B", text: "#FFFFFF" },
  { value: 2, stars: "2 ☆☆",   label: "てつだってもらえばできる", emoji: "🤝", color: "#FFA500", text: "#FFFFFF" },
  { value: 3, stars: "3 ☆☆☆",  label: "ことばかけがあればできる", emoji: "💬", color: "#4CAF50", text: "#FFFFFF" },
  { value: 4, stars: "4 ★★★★", label: "じぶんでできる",           emoji: "⭐", color: "#2196F3", text: "#FFFFFF" },
];

const RUBRIC_DETAIL = [
  [1,  "ほどうをしらない",          "いっしょならあるける",          "「ほどうだよ」でもどる",         "じぶんでほどうをあるく"],
  [2,  "とめないととびだす",         "てをつなげばとびださない",       "「とまれ」でとまる",             "じぶんでとまる"],
  [3,  "れつをはなれてしまう",       "てつだいでれつにもどる",         "「ならんで」でならぶ",           "じぶんかられつにならぶ"],
  [4,  "しんごうをきにしない",       "ゆびさされるとみる",             "「しんごうは？」でみる",         "じぶんからかくにんする"],
  [5,  "あかでもわたろうとする",     "てをつなげばまてる",             "「まて」でまてる",               "あかでじぶんからとまる"],
  [6,  "どこでもわたろうとする",     "てつだいでおうだんほどうへ",     "「おうだんほどうは？」でさがす", "じぶんでさがしてわたる"],
  [7,  "かくにんせずわたろうとする", "いっしょにかくにんする",         "「みて」でかくにんする",         "じぶんからひだりみぎをみる"],
  [8,  "てがさがったまま",           "てをとってあげてもらう",         "「てをあげて」であげる",         "じぶんからてをあげてわたる"],
  [9,  "くるまをきにしない",         "からだをささえてとめる",         "「とまれ」でとまる",             "くるまをみてじぶんでとまる"],
  [10, "しゃどうちかくにいる",       "てつだいであんぜんなばしょへ",   "「さがって」であんぜんなばしょへ","じぶんであんぜんなばしょをえらぶ"],
];

const CAT_COLORS = {
  "🚶 あるきかた":     { bg: "#E3F2FD", border: "#1565C0" },
  "🚦 しんごう":       { bg: "#FFF8E1", border: "#E65100" },
  "🦓 おうだん":       { bg: "#E8F5E9", border: "#2E7D32" },
  "⚠️ きけんをさける": { bg: "#FFEBEE", border: "#B71C1C" },
};

const SHEET_RUBRIC   = "📋 るーぶりっく";
const SHEET_STUDENTS = "👦 じどうきろく";
const SHEET_SUMMARY  = "📊 まとめ";

// ======================================================
// Web App エントリーポイント（GET）
// アクション: students → じどうリストとスコアをかえす
// ======================================================
function doGet(e) {
  const action = (e.parameter && e.parameter.action) || "students";
  let result;
  try {
    if (action === "students") {
      result = { ok: true, students: getStudentsData() };
    } else if (action === "rubric") {
      result = { ok: true, items: RUBRIC_ITEMS, levels: LEVELS, detail: RUBRIC_DETAIL };
    } else {
      result = { ok: false, error: "しらないあくしょんです" };
    }
  } catch (err) {
    result = { ok: false, error: err.toString() };
  }
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// ======================================================
// Web App エントリーポイント（POST）
// アクション:
//   evaluate  → ひょうかをきろくする
//   addStudent → こどもをついかする
// ======================================================
function doPost(e) {
  let result;
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.action === "evaluate") {
      result = saveEvaluationFromWeb(data.studentName, data.itemId, data.level);
    } else if (data.action === "addStudent") {
      result = addStudentFromWeb(data.name);
    } else {
      result = { ok: false, error: "しらないあくしょんです" };
    }
  } catch (err) {
    result = { ok: false, error: err.toString() };
  }
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── じどうデータをスプレッドシートからよみこむ ──────────────
function getStudentsData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_STUDENTS);
  if (!sheet) return [];

  const data = sheet.getDataRange().getValues();
  const students = [];

  for (let r = 3; r < data.length; r++) {
    const name = data[r][1];
    if (!name || name.toString().includes("（れい）")) continue;
    const scores = {};
    for (let i = 0; i < RUBRIC_ITEMS.length; i++) {
      const val = data[r][3 + i];
      scores[RUBRIC_ITEMS[i].id] = val ? val.toString() : "";
    }
    const achieved = Object.values(scores).filter(v => v === "4 ★★★★").length;
    students.push({
      no: data[r][0],
      name: name.toString(),
      date: data[r][2] ? data[r][2].toString() : "",
      scores,
      achieved,
      total: RUBRIC_ITEMS.length,
    });
  }
  return students;
}

// ── ひょうかをきろくする ──────────────────────────────────
function saveEvaluationFromWeb(studentName, itemId, level) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_STUDENTS);
  if (!sheet) return { ok: false, error: "しーとがみつかりません" };

  const data = sheet.getDataRange().getValues();
  for (let r = 3; r < data.length; r++) {
    if (data[r][1] && data[r][1].toString() === studentName) {
      const col = 3 + Number(itemId);  // D列 = 4番め = index 3 + itemId(1-10)
      sheet.getRange(r + 1, col).setValue(level);
      // いろをつける
      const lv = LEVELS.find(l => l.stars === level);
      if (lv) {
        sheet.getRange(r + 1, col)
          .setBackground(lv.color)
          .setFontColor(lv.text)
          .setFontWeight("bold");
      }
      // ひょうかびをこうしん
      const today = Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyy/MM/dd");
      sheet.getRange(r + 1, 3).setValue(today);
      return { ok: true, studentName, itemId, level, date: today };
    }
  }
  return { ok: false, error: `「${studentName}」がみつかりません` };
}

// ── こどもをついかする ────────────────────────────────────
function addStudentFromWeb(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_STUDENTS);
  if (!sheet) return { ok: false, error: "しーとがみつかりません" };

  const data = sheet.getDataRange().getValues();
  let nextRow = 4, maxNo = 0;
  for (let r = 3; r < data.length; r++) {
    if (data[r][1] && data[r][1].toString().trim() && !data[r][1].toString().includes("（れい）")) {
      nextRow = r + 2;
      const no = parseInt(data[r][0]);
      if (!isNaN(no) && no > maxNo) maxNo = no;
    }
  }
  // すでにいるかチェック
  for (let r = 3; r < data.length; r++) {
    if (data[r][1] && data[r][1].toString() === name) {
      return { ok: false, error: `「${name}」はすでにいます` };
    }
  }
  sheet.getRange(nextRow, 1).setValue(maxNo + 1).setHorizontalAlignment("center");
  sheet.getRange(nextRow, 2).setValue(name);
  sheet.setRowHeight(nextRow, 32);
  // スコア式
  const sc = 4 + RUBRIC_ITEMS.length;
  sheet.getRange(nextRow, sc)
    .setFormula(`=IF(B${nextRow}="","",COUNTIF(D${nextRow}:M${nextRow},"4 ★★★★")&"/${RUBRIC_ITEMS.length}")`)
    .setHorizontalAlignment("center").setBackground("#E8EAF6").setFontWeight("bold");

  return { ok: true, name, no: maxNo + 1 };
}

// ======================================================
// スプレッドシート UI（GASメニュー）
// ======================================================
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("🚦 こうつうあんぜん るーぶりっく")
    .addItem("📋 じゅんびする（はじめに）", "setupAll")
    .addSeparator()
    .addItem("👦 こどもをついかする", "addStudentDialog")
    .addItem("📅 ひょうかびをきろくする", "recordEvaluationDate")
    .addSeparator()
    .addItem("📊 まとめをこうしんする", "updateSummary")
    .addItem("🎨 いろをさいてきようする", "reapplyColors")
    .addToUi();
}

function setupAll() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  setupRubricSheet(ss);
  setupStudentsSheet(ss);
  setupSummarySheet(ss);
  ss.setActiveSheet(ss.getSheetByName(SHEET_STUDENTS));
  SpreadsheetApp.getUi().alert("✅ じゅんびができました！\n\n【つぎにやること】\nこのGASを「ウェブアプリ」としてデプロイして、\nVercelのかんきょうへんすうにURLをせってい してください。");
}

function setupRubricSheet(ss) {
  let sheet = ss.getSheetByName(SHEET_RUBRIC);
  if (sheet) ss.deleteSheet(sheet);
  sheet = ss.insertSheet(SHEET_RUBRIC, 0);
  sheet.setTabColor("#34A853");

  sheet.getRange("A1:J1").merge()
    .setValue("🚦 とくべつしえんがっこう しょうがくぶ1ねんせい こうつうあんぜん るーぶりっく 🚦")
    .setFontSize(15).setFontWeight("bold")
    .setBackground("#1a73e8").setFontColor("#FFFFFF")
    .setHorizontalAlignment("center").setVerticalAlignment("middle");
  sheet.setRowHeight(1, 45);

  sheet.getRange("A3").setValue("【 れべるの みかた 】")
    .setFontWeight("bold").setFontSize(13).setFontColor("#1a73e8");
  sheet.setRowHeight(3, 30);

  LEVELS.forEach((lv, i) => {
    const row = 4 + i;
    sheet.getRange(row, 1).setValue(lv.emoji).setFontSize(22).setHorizontalAlignment("center").setBackground(lv.color);
    sheet.getRange(row, 2).setValue(lv.stars).setFontSize(13).setFontWeight("bold").setBackground(lv.color).setFontColor(lv.text).setHorizontalAlignment("center");
    sheet.getRange(row, 3).setValue(lv.label).setFontSize(12).setFontWeight("bold").setBackground(lv.color).setFontColor(lv.text);
    sheet.setRowHeight(row, 36);
  });

  const hRow = 10;
  ["いらすと","こうもく","かてごりー",
    `${LEVELS[0].emoji} 1☆ ${LEVELS[0].label}`,
    `${LEVELS[1].emoji} 2☆☆ ${LEVELS[1].label}`,
    `${LEVELS[2].emoji} 3☆☆☆ ${LEVELS[2].label}`,
    `${LEVELS[3].emoji} 4★★★★ ${LEVELS[3].label}`
  ].forEach((h, c) => {
    const cell = sheet.getRange(hRow, c + 1);
    cell.setValue(h).setFontWeight("bold").setFontSize(10).setHorizontalAlignment("center").setVerticalAlignment("middle").setWrap(true);
    if (c >= 3) cell.setBackground(LEVELS[c - 3].color).setFontColor(LEVELS[c - 3].text);
    else cell.setBackground("#37474F").setFontColor("#FFFFFF");
  });
  sheet.setRowHeight(hRow, 40);

  RUBRIC_DETAIL.forEach((row, i) => {
    const r = hRow + 1 + i;
    const item = RUBRIC_ITEMS[i];
    const catColor = CAT_COLORS[item.category] || { bg: "#F5F5F5" };
    sheet.getRange(r, 1).setValue(item.emoji).setFontSize(26).setHorizontalAlignment("center").setBackground(catColor.bg);
    sheet.getRange(r, 2).setValue(item.name).setFontSize(11).setFontWeight("bold").setBackground(catColor.bg).setWrap(true);
    sheet.getRange(r, 3).setValue(item.category).setFontSize(10).setHorizontalAlignment("center").setBackground(catColor.bg);
    for (let c = 0; c < 4; c++) {
      sheet.getRange(r, 4 + c).setValue(row[c + 1]).setFontSize(10).setHorizontalAlignment("center").setVerticalAlignment("middle").setWrap(true).setBackground(["#FFE0E0","#FFE8C0","#D4EDDA","#CCE5FF"][c]);
    }
    sheet.setRowHeight(r, 44);
  });

  sheet.setColumnWidth(1, 60); sheet.setColumnWidth(2, 160); sheet.setColumnWidth(3, 130);
  [4,5,6,7].forEach(c => sheet.setColumnWidth(c, 190));
  sheet.setFrozenRows(hRow);
}

function setupStudentsSheet(ss) {
  let sheet = ss.getSheetByName(SHEET_STUDENTS);
  if (sheet) ss.deleteSheet(sheet);
  sheet = ss.insertSheet(SHEET_STUDENTS, 1);
  sheet.setTabColor("#1a73e8");

  const totalCols = 3 + RUBRIC_ITEMS.length + 1;
  sheet.getRange(1, 1, 1, totalCols).merge()
    .setValue("🚦 とくべつしえんがっこう こうつうあんぜん ひょうかきろく 🚦")
    .setFontSize(14).setFontWeight("bold").setBackground("#1a73e8").setFontColor("#FFFFFF")
    .setHorizontalAlignment("center").setVerticalAlignment("middle");
  sheet.setRowHeight(1, 42);

  sheet.getRange("A2").setValue("れべる →").setFontSize(10).setFontColor("#555");
  LEVELS.forEach((lv, i) => {
    sheet.getRange(2, 4 + i * 3, 1, 3).merge()
      .setValue(`${lv.emoji} ${lv.stars}：${lv.label}`)
      .setBackground(lv.color).setFontColor(lv.text).setFontWeight("bold").setFontSize(9)
      .setHorizontalAlignment("center").setVerticalAlignment("middle");
  });
  sheet.setRowHeight(2, 26);

  ["ばんごう","なまえ","ひょうかび"].forEach((h, i) => {
    sheet.getRange(3, i + 1).setValue(h).setFontSize(9).setFontWeight("bold")
      .setHorizontalAlignment("center").setBackground("#37474F").setFontColor("#FFF");
  });
  RUBRIC_ITEMS.forEach((item, i) => {
    const col = 4 + i;
    const catColor = CAT_COLORS[item.category] || { bg: "#F5F5F5" };
    sheet.getRange(3, col).setValue(`${item.emoji}\n${item.name}`)
      .setFontSize(9).setFontWeight("bold").setHorizontalAlignment("center")
      .setVerticalAlignment("middle").setWrap(true).setBackground(catColor.bg);
  });
  sheet.getRange(3, 4 + RUBRIC_ITEMS.length).setValue("⭐\nたっせい")
    .setFontSize(9).setFontWeight("bold").setHorizontalAlignment("center")
    .setVerticalAlignment("middle").setWrap(true).setBackground("#E8EAF6");
  sheet.setRowHeight(3, 52);
  sheet.setFrozenRows(3);
  sheet.setFrozenColumns(2);

  sheet.setColumnWidth(1, 48); sheet.setColumnWidth(2, 110); sheet.setColumnWidth(3, 90);
  RUBRIC_ITEMS.forEach((_, i) => sheet.setColumnWidth(4 + i, 78));
  sheet.setColumnWidth(4 + RUBRIC_ITEMS.length, 68);

  const dropdown = SpreadsheetApp.newDataValidation()
    .requireValueInList(["1 ☆","2 ☆☆","3 ☆☆☆","4 ★★★★"], true)
    .setAllowInvalid(false).build();
  sheet.getRange(4, 4, 50, RUBRIC_ITEMS.length)
    .setDataValidation(dropdown).setHorizontalAlignment("center").setVerticalAlignment("middle").setFontSize(11);

  for (let r = 4; r <= 53; r++) {
    sheet.getRange(r, 4 + RUBRIC_ITEMS.length)
      .setFormula(`=IF(B${r}="","",COUNTIF(D${r}:M${r},"4 ★★★★")&"/${RUBRIC_ITEMS.length}")`)
      .setHorizontalAlignment("center").setBackground("#E8EAF6").setFontWeight("bold");
  }

  addStudentRow(sheet, 4, 1, "（れい）やまだ たろう");
}

function addStudentRow(sheet, row, no, name) {
  sheet.getRange(row, 1).setValue(no).setHorizontalAlignment("center").setFontSize(11);
  sheet.getRange(row, 2).setValue(name).setFontSize(11);
  sheet.setRowHeight(row, 32);
  if (row % 2 === 0) sheet.getRange(row, 1, 1, 3).setBackground("#F8F9FA");
}

function setupSummarySheet(ss) {
  let sheet = ss.getSheetByName(SHEET_SUMMARY);
  if (sheet) ss.deleteSheet(sheet);
  sheet = ss.insertSheet(SHEET_SUMMARY, 2);
  sheet.setTabColor("#FBBC04");
  updateSummary();
}

function updateSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const studentSheet = ss.getSheetByName(SHEET_STUDENTS);
  const summarySheet = ss.getSheetByName(SHEET_SUMMARY);
  if (!studentSheet || !summarySheet) return;

  summarySheet.clearContents(); summarySheet.clearFormats();
  summarySheet.getRange("A1:H1").merge()
    .setValue("📊 クラス ぜんたいの まとめ")
    .setFontSize(15).setFontWeight("bold").setBackground("#FBBC04")
    .setHorizontalAlignment("center").setVerticalAlignment("middle");
  summarySheet.setRowHeight(1, 42);

  const data = studentSheet.getDataRange().getValues();
  const studentRows = data.slice(3).filter(r => r[1] && r[1].toString().trim() && !r[1].toString().includes("（れい）"));
  summarySheet.getRange("A3").setValue(`たいしょうじどう：${studentRows.length}にん`).setFontWeight("bold").setFontSize(11);

  const hRow = 5;
  ["いらすと","こうもく","かてごりー","😓 1☆","🤝 2☆☆","💬 3☆☆☆","⭐ 4★★★★","へいきん"].forEach((h, c) => {
    const cell = summarySheet.getRange(hRow, c + 1);
    cell.setValue(h).setFontWeight("bold").setFontSize(10).setHorizontalAlignment("center").setVerticalAlignment("middle");
    if (c === 3) cell.setBackground(LEVELS[0].color).setFontColor(LEVELS[0].text);
    else if (c === 4) cell.setBackground(LEVELS[1].color).setFontColor(LEVELS[1].text);
    else if (c === 5) cell.setBackground(LEVELS[2].color).setFontColor(LEVELS[2].text);
    else if (c === 6) cell.setBackground(LEVELS[3].color).setFontColor(LEVELS[3].text);
    else if (c === 7) cell.setBackground("#E8EAF6");
    else cell.setBackground("#37474F").setFontColor("#FFF");
  });
  summarySheet.setRowHeight(hRow, 36);

  RUBRIC_ITEMS.forEach((item, i) => {
    const r = hRow + 1 + i;
    const colIdx = 3 + i;
    const counts = [0,0,0,0];
    let total = 0, cnt = 0;
    studentRows.forEach(sr => {
      const lv = parseInt((sr[colIdx] || "").toString().charAt(0));
      if (lv >= 1 && lv <= 4) { counts[lv-1]++; total += lv; cnt++; }
    });
    const catColor = CAT_COLORS[item.category] || { bg: "#F5F5F5" };
    summarySheet.getRange(r, 1).setValue(item.emoji).setFontSize(20).setHorizontalAlignment("center").setBackground(catColor.bg);
    summarySheet.getRange(r, 2).setValue(item.name).setFontSize(10).setBackground(catColor.bg).setWrap(true);
    summarySheet.getRange(r, 3).setValue(item.category).setFontSize(9).setHorizontalAlignment("center").setBackground(catColor.bg);
    counts.forEach((c2, li) => summarySheet.getRange(r, 4 + li).setValue(c2 || "").setHorizontalAlignment("center").setFontSize(11).setFontWeight("bold"));
    summarySheet.getRange(r, 8).setValue(cnt > 0 ? (total / cnt).toFixed(1) : "-").setHorizontalAlignment("center").setFontWeight("bold").setBackground("#E8EAF6");
    summarySheet.setRowHeight(r, 34);
  });

  [1,2,3,4,5,6,7,8].forEach((c, i) => summarySheet.setColumnWidth(c, [55,175,120,80,80,80,80,80][i]));
}

function addStudentDialog() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt("👦 こどもをついかする", "なまえをにゅうりょく：", ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  const name = res.getResponseText().trim();
  if (!name) return;
  const result = addStudentFromWeb(name);
  ui.alert(result.ok ? `✅ 「${name}」をついかしました！` : `❌ ${result.error}`);
}

function recordEvaluationDate() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_STUDENTS);
  const ui = SpreadsheetApp.getUi();
  const today = Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyy/MM/dd");
  const res = ui.prompt("📅 ひょうかびをきろくする", `ひょうかび（きょう：${today}）：`, ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  const dateStr = res.getResponseText().trim() || today;
  const activeRow = sheet.getActiveCell().getRow();
  if (activeRow < 4) { ui.alert("こどものぎょうをえらんでください。"); return; }
  sheet.getRange(activeRow, 3).setValue(dateStr);
  ui.alert(`✅ ひょうかびを ${dateStr} にきろくしました。`);
}

function onEdit(e) {
  const sheet = e.source.getActiveSheet();
  if (sheet.getName() !== SHEET_STUDENTS) return;
  const col = e.range.getColumn(), row = e.range.getRow();
  if (col < 4 || col > 3 + RUBRIC_ITEMS.length || row < 4) return;
  const val = e.range.getValue().toString();
  const lv = LEVELS.find(l => l.stars === val);
  if (lv) e.range.setBackground(lv.color).setFontColor(lv.text).setFontWeight("bold").setFontSize(11);
  else e.range.setBackground("#FFFFFF").setFontColor("#000").setFontWeight("normal");
}

function reapplyColors() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_STUDENTS);
  if (!sheet) return;
  const data = sheet.getDataRange().getValues();
  for (let r = 3; r < data.length; r++) {
    for (let c = 3; c < 3 + RUBRIC_ITEMS.length; c++) {
      const lv = LEVELS.find(l => l.stars === (data[r][c] || "").toString());
      if (lv) sheet.getRange(r + 1, c + 1).setBackground(lv.color).setFontColor(lv.text).setFontWeight("bold");
    }
  }
  SpreadsheetApp.getUi().alert("✅ いろをさいてきようしました！");
}
