// =====================================================
// とくべつしえんがっこう しょうがくぶ1ねんせい
// こうつうあんぜん るーぶりっく
// Google Apps Script
// =====================================================

// ── るーぶりっく こうもく ─────────────────────────────
const RUBRIC_ITEMS = [
  { id: 1,  category: "🚶 あるきかた",    name: "ほどうをあるく",             emoji: "🚶",  illust: "🚶‍♀️\nほどう" },
  { id: 2,  category: "🚶 あるきかた",    name: "どうろにとびださない",        emoji: "🛑",  illust: "🛑\nとびださない" },
  { id: 3,  category: "🚶 あるきかた",    name: "いちれつにならんであるく",    emoji: "👣",  illust: "👣\nいちれつ" },
  { id: 4,  category: "🚦 しんごう",      name: "しんごうをみる",              emoji: "👁️", illust: "👁️\nしんごう" },
  { id: 5,  category: "🚦 しんごう",      name: "あおになるまでまつ",          emoji: "⏳",  illust: "⏳\nまつ" },
  { id: 6,  category: "🦓 おうだん",      name: "おうだんほどうでわたる",      emoji: "🦓",  illust: "🦓\nおうだん" },
  { id: 7,  category: "🦓 おうだん",      name: "わたるまえにひだりみぎをみる",emoji: "👀",  illust: "👀\nひだりみぎ" },
  { id: 8,  category: "🦓 おうだん",      name: "てをあげてわたる",            emoji: "✋",  illust: "✋\nてをあげる" },
  { id: 9,  category: "⚠️ きけんをさける",name: "くるまがきたらとまる",        emoji: "🚗",  illust: "🚗\nとまる" },
  { id: 10, category: "⚠️ きけんをさける",name: "あんぜんなばしょでまつ",      emoji: "🏠",  illust: "🏠\nあんぜん" },
];

// ── れべる ───────────────────────────────────────────
const LEVELS = [
  { value: 1, stars: "1 ☆",   label: "まだむずかしい",           emoji: "😓", color: "#FF6B6B", text: "#FFFFFF" },
  { value: 2, stars: "2 ☆☆",  label: "てつだってもらえばできる", emoji: "🤝", color: "#FFA500", text: "#FFFFFF" },
  { value: 3, stars: "3 ☆☆☆", label: "ことばかけがあればできる", emoji: "💬", color: "#4CAF50", text: "#FFFFFF" },
  { value: 4, stars: "4 ★★★★", label: "じぶんでできる",           emoji: "⭐", color: "#2196F3", text: "#FFFFFF" },
];

// ── るーぶりっく せつめい (じどうごとのたっせいきじゅん) ──
const RUBRIC_DETAIL = [
  // [こうもくばんごう, れべる1, れべる2, れべる3, れべる4]
  [1,  "ほどうをしらない",          "いっしょならあるける",          "「ほどうだよ」でもどる",       "じぶんでほどうをあるく"],
  [2,  "とめないととびだす",         "てをつなげばとびださない",       "「とまれ」でとまる",            "じぶんでとまる"],
  [3,  "れつをはなれてしまう",       "てつだいでれつにもどる",         "「ならんで」でならぶ",          "じぶんかられつにならぶ"],
  [4,  "しんごうをきにしない",       "ゆびさされるとみる",             "「しんごうは？」でみる",        "じぶんからかくにんする"],
  [5,  "あかでもわたろうとする",     "てをつなげばまてる",             "「まて」でまてる",              "あかでじぶんからとまる"],
  [6,  "どこでもわたろうとする",     "てつだいでおうだんほどうへ",     "「おうだんほどうは？」でさがす","じぶんでさがしてわたる"],
  [7,  "かくにんせずわたろうとする", "いっしょにかくにんする",         "「みて」でかくにんする",        "じぶんからひだりみぎをみる"],
  [8,  "てがさがったまま",           "てをとってあげてもらう",         "「てをあげて」であげる",        "じぶんからてをあげてわたる"],
  [9,  "くるまをきにしない",         "からだをささえてとめる",         "「とまれ」でとまる",            "くるまをみてじぶんでとまる"],
  [10, "しゃどうちかくにいる",       "てつだいであんぜんなばしょへ",   "「さがって」であんぜんなばしょへ","じぶんであんぜんなばしょをえらぶ"],
];

// ── しーとめい ──────────────────────────────────────
const SHEET_RUBRIC   = "📋 るーぶりっく";
const SHEET_STUDENTS = "👦 じどうきろく";
const SHEET_SUMMARY  = "📊 まとめ";

// ── いろ (かてごりー) ───────────────────────────────
const CAT_COLORS = {
  "🚶 あるきかた":    { bg: "#E3F2FD", border: "#1565C0" },
  "🚦 しんごう":      { bg: "#FFF8E1", border: "#E65100" },
  "🦓 おうだん":      { bg: "#E8F5E9", border: "#2E7D32" },
  "⚠️ きけんをさける":{ bg: "#FFEBEE", border: "#B71C1C" },
};

// ======================================================
// めにゅー
// ======================================================
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("🚦 こうつうあんぜん るーぶりっく")
    .addItem("📋 じゅんびする（はじめに）", "setupAll")
    .addSeparator()
    .addItem("👦 こどもをついかする", "addStudent")
    .addItem("📅 ひょうかびをきろくする", "recordEvaluationDate")
    .addSeparator()
    .addItem("📊 まとめをこうしんする", "updateSummary")
    .addItem("🎨 いろをさいてきようする", "reapplyColors")
    .addToUi();
}

// ======================================================
// ぜんぶのしーとをじゅんびする
// ======================================================
function setupAll() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  setupRubricSheet(ss);
  setupStudentsSheet(ss);
  setupSummarySheet(ss);
  ss.setActiveSheet(ss.getSheetByName(SHEET_STUDENTS));
  SpreadsheetApp.getUi().alert("✅ じゅんびができました！\n「👦 じどうきろく」しーとに、こどものなまえをついかしてください。");
}

// ======================================================
// るーぶりっく せつめいしーと
// ======================================================
function setupRubricSheet(ss) {
  let sheet = ss.getSheetByName(SHEET_RUBRIC);
  if (sheet) ss.deleteSheet(sheet);
  sheet = ss.insertSheet(SHEET_RUBRIC, 0);
  sheet.setTabColor("#34A853");

  // ── タイトル ──
  const titleRange = sheet.getRange("A1:J1");
  titleRange.merge()
    .setValue("🚦 とくべつしえんがっこう しょうがくぶ1ねんせい こうつうあんぜん るーぶりっく 🚦")
    .setFontSize(15).setFontWeight("bold")
    .setBackground("#1a73e8").setFontColor("#FFFFFF")
    .setHorizontalAlignment("center").setVerticalAlignment("middle");
  sheet.setRowHeight(1, 45);

  // ── れべるの みかた (いらすと つき) ──
  sheet.getRange("A3").setValue("【 れべるの みかた 】")
    .setFontWeight("bold").setFontSize(13).setFontColor("#1a73e8");
  sheet.setRowHeight(3, 30);

  LEVELS.forEach((lv, i) => {
    const row = 4 + i;
    // いらすと セル
    sheet.getRange(row, 1).setValue(lv.emoji)
      .setFontSize(22).setHorizontalAlignment("center").setVerticalAlignment("middle")
      .setBackground(lv.color);
    // ほし
    sheet.getRange(row, 2).setValue(lv.stars)
      .setFontSize(13).setFontWeight("bold")
      .setBackground(lv.color).setFontColor(lv.text)
      .setHorizontalAlignment("center").setVerticalAlignment("middle");
    // せつめい
    sheet.getRange(row, 3).setValue(lv.label)
      .setFontSize(12).setFontWeight("bold")
      .setBackground(lv.color).setFontColor(lv.text)
      .setVerticalAlignment("middle");
    sheet.setRowHeight(row, 36);
  });

  // ── かくこうもくのせつめい ──
  const hRow = 10;
  // ヘッダー (いらすと / こうもく / かてごりー / 1☆ / 2☆☆ / 3☆☆☆ / 4★★★★)
  const headers = ["いらすと", "こうもく", "かてごりー",
    `${LEVELS[0].emoji} 1☆ ${LEVELS[0].label}`,
    `${LEVELS[1].emoji} 2☆☆ ${LEVELS[1].label}`,
    `${LEVELS[2].emoji} 3☆☆☆ ${LEVELS[2].label}`,
    `${LEVELS[3].emoji} 4★★★★ ${LEVELS[3].label}`];
  headers.forEach((h, c) => {
    const cell = sheet.getRange(hRow, c + 1);
    cell.setValue(h).setFontWeight("bold").setFontSize(10)
      .setHorizontalAlignment("center").setVerticalAlignment("middle").setWrap(true);
    if (c >= 3) cell.setBackground(LEVELS[c - 3].color).setFontColor(LEVELS[c - 3].text);
    else cell.setBackground("#37474F").setFontColor("#FFFFFF");
  });
  sheet.setRowHeight(hRow, 40);

  // ── こうもくの せつめいぎょう ──
  RUBRIC_DETAIL.forEach((row, i) => {
    const r = hRow + 1 + i;
    const item = RUBRIC_ITEMS[i];
    const catColor = CAT_COLORS[item.category] || { bg: "#F5F5F5", border: "#999" };

    // いらすと (おおきな えもじ)
    sheet.getRange(r, 1).setValue(item.emoji)
      .setFontSize(26).setHorizontalAlignment("center").setVerticalAlignment("middle")
      .setBackground(catColor.bg);

    // こうもくめい
    sheet.getRange(r, 2).setValue(item.name)
      .setFontSize(11).setFontWeight("bold")
      .setVerticalAlignment("middle").setWrap(true)
      .setBackground(catColor.bg);

    // かてごりー
    sheet.getRange(r, 3).setValue(item.category)
      .setFontSize(10).setHorizontalAlignment("center")
      .setVerticalAlignment("middle").setWrap(true)
      .setBackground(catColor.bg);

    // れべるせつめい
    for (let c = 0; c < 4; c++) {
      sheet.getRange(r, 4 + c).setValue(row[c + 1])
        .setFontSize(10).setHorizontalAlignment("center")
        .setVerticalAlignment("middle").setWrap(true)
        .setBackground(["#FFE0E0","#FFE8C0","#D4EDDA","#CCE5FF"][c]);
    }
    sheet.setRowHeight(r, 44);
  });

  // ── れつはば ──
  sheet.setColumnWidth(1, 60);
  sheet.setColumnWidth(2, 160);
  sheet.setColumnWidth(3, 130);
  [4,5,6,7].forEach(c => sheet.setColumnWidth(c, 190));
  sheet.setFrozenRows(hRow);
}

// ======================================================
// じどうきろく しーと
// ======================================================
function setupStudentsSheet(ss) {
  let sheet = ss.getSheetByName(SHEET_STUDENTS);
  if (sheet) ss.deleteSheet(sheet);
  sheet = ss.insertSheet(SHEET_STUDENTS, 1);
  sheet.setTabColor("#1a73e8");

  const totalCols = 3 + RUBRIC_ITEMS.length + 1;

  // ── ぎょう1: タイトル ──
  sheet.getRange(1, 1, 1, totalCols).merge()
    .setValue("🚦 とくべつしえんがっこう こうつうあんぜん ひょうかきろく 🚦")
    .setFontSize(14).setFontWeight("bold")
    .setBackground("#1a73e8").setFontColor("#FFFFFF")
    .setHorizontalAlignment("center").setVerticalAlignment("middle");
  sheet.setRowHeight(1, 42);

  // ── ぎょう2: れべる はんれい ──
  sheet.getRange("A2").setValue("れべる →").setFontSize(10).setFontColor("#555");
  LEVELS.forEach((lv, i) => {
    const startCol = 4 + i * 3;
    sheet.getRange(2, startCol, 1, 3).merge()
      .setValue(`${lv.emoji} ${lv.stars}：${lv.label}`)
      .setBackground(lv.color).setFontColor(lv.text)
      .setFontWeight("bold").setFontSize(9)
      .setHorizontalAlignment("center").setVerticalAlignment("middle");
  });
  sheet.setRowHeight(2, 26);

  // ── ぎょう3: いらすとぎょう ──
  sheet.getRange("A3").setValue("ばんごう").setFontSize(9).setFontWeight("bold")
    .setHorizontalAlignment("center").setBackground("#37474F").setFontColor("#FFF");
  sheet.getRange("B3").setValue("なまえ").setFontSize(9).setFontWeight("bold")
    .setHorizontalAlignment("center").setBackground("#37474F").setFontColor("#FFF");
  sheet.getRange("C3").setValue("ひょうかび").setFontSize(9).setFontWeight("bold")
    .setHorizontalAlignment("center").setBackground("#37474F").setFontColor("#FFF");

  // かてごりーいろを管理
  let prevCat = "";
  RUBRIC_ITEMS.forEach((item, i) => {
    const col = 4 + i;
    const catColor = CAT_COLORS[item.category] || { bg: "#F5F5F5" };
    // いらすと と なまえ
    sheet.getRange(3, col)
      .setValue(`${item.emoji}\n${item.name}`)
      .setFontSize(9).setFontWeight("bold")
      .setHorizontalAlignment("center").setVerticalAlignment("middle")
      .setWrap(true).setBackground(catColor.bg);
  });
  // たっせいすこあ
  sheet.getRange(3, 4 + RUBRIC_ITEMS.length)
    .setValue("⭐\nたっせい")
    .setFontSize(9).setFontWeight("bold")
    .setHorizontalAlignment("center").setVerticalAlignment("middle")
    .setWrap(true).setBackground("#E8EAF6");
  sheet.setRowHeight(3, 52);
  sheet.setFrozenRows(3);
  sheet.setFrozenColumns(2);

  // ── れつはば ──
  sheet.setColumnWidth(1, 48);
  sheet.setColumnWidth(2, 110);
  sheet.setColumnWidth(3, 90);
  RUBRIC_ITEMS.forEach((_, i) => sheet.setColumnWidth(4 + i, 78));
  sheet.setColumnWidth(4 + RUBRIC_ITEMS.length, 68);

  // ── どろっぷだうん (ぎょう4〜53) ──
  const dropdown = SpreadsheetApp.newDataValidation()
    .requireValueInList(["1 ☆", "2 ☆☆", "3 ☆☆☆", "4 ★★★★"], true)
    .setAllowInvalid(false).build();
  sheet.getRange(4, 4, 50, RUBRIC_ITEMS.length)
    .setDataValidation(dropdown)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setFontSize(11);

  // ── たっせいすこあ しき ──
  for (let r = 4; r <= 53; r++) {
    const sc = 4 + RUBRIC_ITEMS.length;
    sheet.getRange(r, sc)
      .setFormula(`=IF(B${r}="","",COUNTIF(D${r}:M${r},"4 ★★★★")&"/${RUBRIC_ITEMS.length}")`)
      .setHorizontalAlignment("center").setVerticalAlignment("middle")
      .setBackground("#E8EAF6").setFontWeight("bold");
  }

  // ── こうもくかてごりーラベルぎょうをそうにゅう ──
  // かてごりーかいし いちに セル の けいしき で しめす (すでに ぎょう3 で いろつき)

  // ── れいじ こども ──
  addStudentRow(sheet, 4, 1, "（れい）やまだ たろう");
}

// ======================================================
// こどもを いっぎょう ついかする
// ======================================================
function addStudentRow(sheet, row, no, name) {
  sheet.getRange(row, 1).setValue(no)
    .setHorizontalAlignment("center").setVerticalAlignment("middle").setFontSize(11);
  sheet.getRange(row, 2).setValue(name)
    .setFontSize(11).setVerticalAlignment("middle");
  sheet.getRange(row, 3).setValue("")
    .setNumberFormat("yyyy/MM/dd").setHorizontalAlignment("center");
  sheet.setRowHeight(row, 32);
  if (row % 2 === 0) {
    sheet.getRange(row, 1, 1, 3).setBackground("#F8F9FA");
  }
}

// ======================================================
// まとめ しーと じゅんびする
// ======================================================
function setupSummarySheet(ss) {
  let sheet = ss.getSheetByName(SHEET_SUMMARY);
  if (sheet) ss.deleteSheet(sheet);
  sheet = ss.insertSheet(SHEET_SUMMARY, 2);
  sheet.setTabColor("#FBBC04");
  updateSummary();
}

// ======================================================
// まとめ しーと こうしん
// ======================================================
function updateSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const studentSheet = ss.getSheetByName(SHEET_STUDENTS);
  const summarySheet = ss.getSheetByName(SHEET_SUMMARY);
  if (!studentSheet || !summarySheet) return;

  summarySheet.clearContents();
  summarySheet.clearFormats();

  // タイトル
  summarySheet.getRange("A1:H1").merge()
    .setValue("📊 クラス ぜんたいの まとめ")
    .setFontSize(15).setFontWeight("bold")
    .setBackground("#FBBC04").setFontColor("#000")
    .setHorizontalAlignment("center").setVerticalAlignment("middle");
  summarySheet.setRowHeight(1, 42);

  const updated = Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyy ねん MM がつ dd にち HH:mm こうしん");
  summarySheet.getRange("A2").setValue(updated).setFontColor("#888").setFontSize(9);

  // こどもすう
  const data = studentSheet.getDataRange().getValues();
  const studentRows = data.slice(3).filter(r =>
    r[1] && r[1].toString().trim() && !r[1].toString().includes("（れい）")
  );
  summarySheet.getRange("A3").setValue(`たいしょうじどう：${studentRows.length}にん`)
    .setFontWeight("bold").setFontSize(11);

  // ヘッダー
  const hRow = 5;
  ["いらすと","こうもく","かてごりー","😓 1☆","🤝 2☆☆","💬 3☆☆☆","⭐ 4★★★★","へいきん"].forEach((h, c) => {
    const cell = summarySheet.getRange(hRow, c + 1);
    cell.setValue(h).setFontWeight("bold").setFontSize(10)
      .setHorizontalAlignment("center").setVerticalAlignment("middle");
    if (c === 3) cell.setBackground(LEVELS[0].color).setFontColor(LEVELS[0].text);
    else if (c === 4) cell.setBackground(LEVELS[1].color).setFontColor(LEVELS[1].text);
    else if (c === 5) cell.setBackground(LEVELS[2].color).setFontColor(LEVELS[2].text);
    else if (c === 6) cell.setBackground(LEVELS[3].color).setFontColor(LEVELS[3].text);
    else if (c === 7) cell.setBackground("#E8EAF6");
    else cell.setBackground("#37474F").setFontColor("#FFF");
  });
  summarySheet.setRowHeight(hRow, 36);

  // こうもくべつ しゅうけい
  RUBRIC_ITEMS.forEach((item, i) => {
    const r = hRow + 1 + i;
    const colIdx = 3 + i;
    const counts = [0, 0, 0, 0];
    let total = 0, cnt = 0;
    studentRows.forEach(sr => {
      const v = sr[colIdx];
      if (v) {
        const lv = parseInt(v.toString().charAt(0));
        if (lv >= 1 && lv <= 4) { counts[lv-1]++; total += lv; cnt++; }
      }
    });
    const catColor = CAT_COLORS[item.category] || { bg: "#F5F5F5" };
    summarySheet.getRange(r, 1).setValue(item.emoji)
      .setFontSize(20).setHorizontalAlignment("center").setBackground(catColor.bg);
    summarySheet.getRange(r, 2).setValue(item.name).setFontSize(10).setBackground(catColor.bg).setWrap(true);
    summarySheet.getRange(r, 3).setValue(item.category).setFontSize(9)
      .setHorizontalAlignment("center").setBackground(catColor.bg);
    counts.forEach((c2, li) => {
      summarySheet.getRange(r, 4 + li).setValue(c2 || "")
        .setHorizontalAlignment("center").setFontSize(11).setFontWeight("bold");
    });
    const avg = cnt > 0 ? (total / cnt).toFixed(1) : "-";
    summarySheet.getRange(r, 8).setValue(avg)
      .setHorizontalAlignment("center").setFontWeight("bold").setBackground("#E8EAF6");
    summarySheet.setRowHeight(r, 34);
    if (i % 2 === 1) summarySheet.getRange(r, 1, 1, 8).setBackground(
      i % 2 === 1 && catColor.bg ? catColor.bg : "#F8F9FA"
    );
  });

  // れつはば
  summarySheet.setColumnWidth(1, 55);
  summarySheet.setColumnWidth(2, 175);
  summarySheet.setColumnWidth(3, 120);
  [4,5,6,7,8].forEach(c => summarySheet.setColumnWidth(c, 80));

  SpreadsheetApp.getUi() && SpreadsheetApp.getUi().alert("✅ まとめをこうしんしました！");
}

// ======================================================
// こどもをついかする (だいありおぐ)
// ======================================================
function addStudent() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_STUDENTS);
  if (!sheet) { SpreadsheetApp.getUi().alert("「じゅんびする」をさきにじっこうしてください。"); return; }

  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt("👦 こどもをついかする", "なまえをにゅうりょくしてください（れい：やまだ はなこ）：", ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;

  const name = res.getResponseText().trim();
  if (!name) { ui.alert("なまえがにゅうりょくされていません。"); return; }

  const data = sheet.getDataRange().getValues();
  let nextRow = 4, maxNo = 0;
  for (let r = 3; r < data.length; r++) {
    if (data[r][1] && data[r][1].toString().trim()) {
      nextRow = r + 2;
      const no = parseInt(data[r][0]);
      if (!isNaN(no) && no > maxNo) maxNo = no;
    }
  }
  addStudentRow(sheet, nextRow, maxNo + 1, name);
  sheet.setActiveRange(sheet.getRange(nextRow, 4));
  ui.alert(`✅ 「${name}」をついかしました！\nれべるをどろっぷだうんでにゅうりょくしてください。`);
}

// ======================================================
// ひょうかびをきろくする
// ======================================================
function recordEvaluationDate() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_STUDENTS);
  if (!sheet) return;
  const ui = SpreadsheetApp.getUi();
  const today = Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyy/MM/dd");
  const res = ui.prompt("📅 ひょうかびをきろくする", `ひょうかびをにゅうりょく（きょう：${today}）：`, ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  const dateStr = res.getResponseText().trim() || today;
  const activeRow = sheet.getActiveCell().getRow();
  if (activeRow < 4) { ui.alert("こどものぎょうをえらんでから じっこうしてください。"); return; }
  const name = sheet.getRange(activeRow, 2).getValue();
  if (!name) { ui.alert("なまえのあるぎょうをえらんでください。"); return; }
  sheet.getRange(activeRow, 3).setValue(dateStr);
  ui.alert(`✅ 「${name}」の ひょうかびを ${dateStr} に きろくしました。`);
}

// ======================================================
// せるのちに おうじて いろをつける (onEdit とりがー)
// ======================================================
function onEdit(e) {
  const sheet = e.source.getActiveSheet();
  if (sheet.getName() !== SHEET_STUDENTS) return;
  const range = e.range;
  const col = range.getColumn();
  const row = range.getRow();
  if (col < 4 || col > 3 + RUBRIC_ITEMS.length || row < 4) return;

  const val = range.getValue().toString();
  const lv = parseInt(val.charAt(0));
  const level = LEVELS.find(l => l.value === lv);
  if (level) {
    range.setBackground(level.color).setFontColor(level.text).setFontWeight("bold").setFontSize(11);
  } else {
    range.setBackground("#FFFFFF").setFontColor("#000").setFontWeight("normal");
  }
}

// ======================================================
// いろをさいてきようする (きそんでーたにいろをつける)
// ======================================================
function reapplyColors() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_STUDENTS);
  if (!sheet) return;
  const data = sheet.getDataRange().getValues();
  for (let r = 3; r < data.length; r++) {
    for (let c = 3; c < 3 + RUBRIC_ITEMS.length; c++) {
      const val = data[r][c];
      if (!val) continue;
      const lv = parseInt(val.toString().charAt(0));
      const level = LEVELS.find(l => l.value === lv);
      const cell = sheet.getRange(r + 1, c + 1);
      if (level) cell.setBackground(level.color).setFontColor(level.text).setFontWeight("bold");
    }
  }
  SpreadsheetApp.getUi().alert("✅ いろをさいてきようしました！");
}
