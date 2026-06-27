import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const root = path.resolve(".");
const outputDir = path.join(root, "outputs");
const inputPath = path.join(outputDir, "booking_data.json");
const outputPath = path.join(outputDir, "Document Status 自动化监控 V1.2.xlsx");
const previewPath = path.join(outputDir, "document_status_auto_monitor_v1_2_preview.png");

await fs.mkdir(outputDir, { recursive: true });
const rows = JSON.parse(await fs.readFile(inputPath, "utf8"));

const wb = Workbook.create();
const monitor = wb.worksheets.add("Monitor");
const source = wb.worksheets.add("Document Status Source");
const workflow = wb.worksheets.add("FOB Workflow");

const colors = {
  navy: "#17324D",
  teal: "#0F766E",
  green: "#E9F7EF",
  amber: "#FFF4D6",
  red: "#FDE2E2",
  gray: "#E5E7EB",
  border: "#CBD5E1",
  white: "#FFFFFF",
};

const shippingDetailsReceived = new Set(["TDHLCC26328", "TDHLCC26339", "TDHLCC26322"]);

function excelDate(value) {
  if (!value) return null;
  const text = String(value);
  const m = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  if (!m) return value;
  const utc = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0));
  const epoch = Date.UTC(1899, 11, 30);
  return (utc - epoch) / 86400000;
}

function isDone(value) {
  return ["√", "已放", "已通知", "已完成", "完成"].includes(String(value || "").trim());
}

function truckStatus(row) {
  if (row.bc_status !== "已放") return "等BC";
  if (!row.cargo_ready) return "等货好";
  const done = [row.truck_group, row.plan, row.truck_mail].filter((v) => String(v || "").trim() === "已通知").length;
  if (done === 3) return "已联系";
  if (done > 0) return "部分完成";
  return "待联系";
}

function hasShippingDetails(row) {
  return shippingDetailsReceived.has(row.invoice);
}

function daysUntilLoading(row) {
  const value = row.loading;
  if (!value) return null;
  const dateText = String(value).slice(0, 10);
  const target = new Date(`${dateText}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.ceil((target - todayOnly) / 86400000);
}

function shippingDetailsStatus(row) {
  if (hasShippingDetails(row)) return "已收到";
  const days = daysUntilLoading(row);
  if (days !== null && days <= 2) return "紧急问发货明细（装箱2天内）";
  return "提醒问发货明细（装箱2天以上）";
}

function shippingDetailsAction(row) {
  if (hasShippingDetails(row)) return "";
  const days = daysUntilLoading(row);
  if (days !== null && days <= 2) return "紧急问业务员要发货明细（装箱2天内）；收到后再制作单据";
  return "提醒问业务员要发货明细（装箱2天以上）；收到后再制作单据";
}

function daysUntilVgm(row) {
  const value = row.vgm_cutoff || row.source_vgm_cutoff;
  if (!value) return null;
  const dateText = String(value).slice(0, 10);
  const target = new Date(`${dateText}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.ceil((target - todayOnly) / 86400000);
}

function truckAction(row) {
  const days = daysUntilVgm(row);
  if (days !== null && days <= 7) return "紧急联系拖车（截VGM 7天内）";
  return "提醒联系拖车（截VGM 7天以上）";
}

function ciplStatus(row) {
  return String(row.cipl_entry || "").trim() === "√" ? "已完成" : "待制作";
}

function kingdeeStatus(row) {
  return String(row.kingdee || "").trim() === "√" ? "已完成" : "待下推";
}

function siVgmStatus(row) {
  const siDone = String(row.si || "").trim() === "√";
  const vgmDone = String(row.vgm_status || "").trim() === "已放";
  if (siDone && vgmDone) return "已完成";
  if (row.bc_status !== "已放") return "等BC";
  return "待提交";
}

function sendSalesStatus(row) {
  return String(row.send_sales || "").trim() === "√" ? "已发送" : "待发送";
}

function coStatus(row) {
  return String(row.co || "").trim() === "√" ? "已完成" : "待制作";
}

function currentStep(row) {
  if (row.bc_status !== "已放") return "1 接收并分析BC";
  if (!row.cargo_ready) return "2 询问货好日期";
  if (truckStatus(row) !== "已联系") return "3 联系拖车";
  if (!hasShippingDetails(row)) return "4 问发货明细";
  if (ciplStatus(row) !== "已完成") return "5 制作单据";
  if (kingdeeStatus(row) !== "已完成") return "6 金蝶下推";
  if (siVgmStatus(row) !== "已完成") return "7 SI/VGM";
  if (sendSalesStatus(row) !== "已发送") return "8 装后发送资料";
  if (coStatus(row) !== "已完成") return "9 原产地证";
  return "完成/持续跟进";
}

function nextAction(row) {
  if (row.bc_status !== "已放") return "问用户要BC，并询问当天是否有新的shipment下BC";
  if (!row.cargo_ready) return "询问业务员货好日期；装货建议需以货好回复为准";
  if (truckStatus(row) !== "已联系") return `${truckAction(row)}：提箱、来工厂装货，并安排闭港前进港`;
  if (!hasShippingDetails(row)) return shippingDetailsAction(row);
  if (ciplStatus(row) !== "已完成") return "制作单据，完成CIPL ENTRY";
  if (kingdeeStatus(row) !== "已完成") return "记录并提醒金蝶下推";
  if (siVgmStatus(row) !== "已完成") return "装货当天制作SI和VGM，并在VGM cut off前提交";
  if (sendSalesStatus(row) !== "已发送") return "装完货后发送VGM、CIPL、报关单给业务员";
  if (coStatus(row) !== "已完成") return "有提单后制作原产地证";
  return "暂无下一步";
}

const headers = [
  "校验",
  "发票号",
  "自动分类",
  "BC状态",
  "Booking No.",
  "提单号/MBL",
  "箱型箱量",
  "ETD",
  "船名航次",
  "1st return date",
  "VGM cut off date&time",
  "deadline for CY empty container",
  "货好时间",
  "建议装货日",
  "原装货日",
  "VGM提醒",
  "备注",
  "BC文件",
  "数据来源/提示",
  "货好确认",
  "联系拖车",
  "装货前一天发货明细",
  "制作单据",
  "金蝶下推",
  "SI/VGM提交",
  "装后发业务员资料",
  "原产地证",
  "FOB当前步骤",
  "下一步动作",
  "今日提醒",
];

monitor.getRange("A1:AD1").values = [headers];
monitor.getRange("A1:AD1").format = {
  fill: colors.teal,
  font: { bold: true, color: colors.white },
  wrapText: true,
  borders: { preset: "all", style: "thin", color: "#0B5F59" },
};

const data = rows.map((row) => [
  null,
  row.invoice || "",
  null,
  row.bc_status || "",
  row.booking_no || "",
  row.mbl || "",
  row.volume || "",
  excelDate(row.etd),
  row.vessel_voyage || "",
  excelDate(row.first_return || row.source_first_return),
  excelDate(row.vgm_cutoff || row.source_vgm_cutoff),
  excelDate(row.cy_empty_deadline),
  excelDate(row.cargo_ready),
  null,
  excelDate(row.loading),
  null,
  row.remarks || "",
  row.bc_file || "",
  row.parse_note || "",
  row.cargo_ready ? "已确认" : "待询问业务员",
  truckStatus(row),
  shippingDetailsStatus(row),
  ciplStatus(row),
  kingdeeStatus(row),
  siVgmStatus(row),
  sendSalesStatus(row),
  coStatus(row),
  currentStep(row),
  nextAction(row),
  null,
]);

const lastRow = data.length + 1;
monitor.getRangeByIndexes(1, 0, data.length, headers.length).values = data;

monitor.getRange(`A2:A${lastRow}`).formulas = rows.map((_, idx) => {
  const r = idx + 2;
  return [`=COUNTIF($B$2:$B$${lastRow},B${r})`];
});
monitor.getRange(`C2:C${lastRow}`).formulas = rows.map((_, idx) => {
  const r = idx + 2;
  return [`=IF(AND(VALUE(RIGHT(B${r},5))>=26001,VALUE(RIGHT(B${r},5))<=26299),"AMCOR",IF(AND(VALUE(RIGHT(B${r},5))>=26300,VALUE(RIGHT(B${r},5))<=26499),"PROSVIC",""))`];
});
monitor.getRange(`N2:N${lastRow}`).formulas = rows.map((_, idx) => {
  const r = idx + 2;
  return [`=IF(AND(J${r}<>"",K${r}<>"",INT(J${r})=INT(K${r})),J${r},"")`];
});
monitor.getRange(`P2:P${lastRow}`).formulas = rows.map((_, idx) => {
  const r = idx + 2;
  return [`=IF(K${r}="","",IF(K${r}<NOW(),"已过期",IF(K${r}-NOW()<=1,"24小时内","正常")))`];
});
monitor.getRange(`AD2:AD${lastRow}`).formulas = rows.map((_, idx) => {
  const r = idx + 2;
  return [
    `=IF(D${r}<>"已放","问用户要BC/是否有新shipment下BC",TEXTJOIN("；",TRUE,IF(M${r}="","问业务员货好日期",""),IF(AND(M${r}<>"",U${r}<>"已联系"),IF(AND(K${r}<>"",K${r}-TODAY()<=7),"紧急联系拖车（截VGM 7天内）","提醒联系拖车（截VGM 7天以上）"),""),IF(V${r}<>"已收到",V${r},IF(W${r}<>"已完成","制作单据","")),IF(X${r}<>"已完成","金蝶下推",""),IF(AND(O${r}<>"",INT(O${r})=TODAY()),"装货当天制作并提交SI/VGM",""),IF(P${r}="24小时内","VGM cut off 24小时内",""),IF(AND(O${r}<>"",INT(O${r})<TODAY(),Z${r}<>"已发送"),"装后发送VGM/CIPL/报关单给业务员",""),IF(AND(F${r}<>"",AA${r}<>"已完成"),"有提单后制作原产地证","")))`,
  ];
});

monitor.getRange(`A1:AD${lastRow}`).format.borders = { preset: "all", style: "thin", color: colors.border };
monitor.getRange(`A2:AD${lastRow}`).format.wrapText = true;
monitor.getRange(`H2:H${lastRow}`).setNumberFormat("yyyy-mm-dd");
monitor.getRange(`J2:J${lastRow}`).setNumberFormat("yyyy-mm-dd");
monitor.getRange(`K2:L${lastRow}`).setNumberFormat("yyyy-mm-dd hh:mm");
monitor.getRange(`M2:O${lastRow}`).setNumberFormat("yyyy-mm-dd");
monitor.getRange("A:A").format.columnWidth = 8;
monitor.getRange("B:B").format.columnWidth = 15;
monitor.getRange("C:D").format.columnWidth = 12;
monitor.getRange("E:F").format.columnWidth = 17;
monitor.getRange("G:G").format.columnWidth = 14;
monitor.getRange("H:H").format.columnWidth = 12;
monitor.getRange("I:I").format.columnWidth = 24;
monitor.getRange("J:J").format.columnWidth = 15;
monitor.getRange("K:L").format.columnWidth = 22;
monitor.getRange("M:O").format.columnWidth = 13;
monitor.getRange("P:P").format.columnWidth = 12;
monitor.getRange("Q:Q").format.columnWidth = 24;
monitor.getRange("R:S").format.columnWidth = 42;
monitor.getRange("T:AA").format.columnWidth = 16;
monitor.getRange("AB:AB").format.columnWidth = 18;
monitor.getRange("AC:AD").format.columnWidth = 48;
monitor.freezePanes.freezeRows(1);
monitor.freezePanes.freezeColumns(2);
monitor.showGridLines = false;

for (const [range, text, fill, font] of [
  [`P2:P${lastRow}`, "24小时内", colors.red, "#B91C1C"],
  [`P2:P${lastRow}`, "已过期", colors.gray, "#4B5563"],
  [`P2:P${lastRow}`, "正常", colors.green, "#166534"],
  [`T2:AA${lastRow}`, "待", colors.amber, "#92400E"],
  [`T2:AA${lastRow}`, "等BC", colors.amber, "#92400E"],
  [`T2:AA${lastRow}`, "等货好", colors.amber, "#92400E"],
  [`T2:AA${lastRow}`, "部分完成", colors.amber, "#92400E"],
  [`T2:AA${lastRow}`, "已", colors.green, "#166534"],
  [`AD2:AD${lastRow}`, "紧急联系拖车", colors.red, "#B91C1C"],
  [`T2:AA${lastRow}`, "紧急问发货明细", colors.red, "#B91C1C"],
  [`AD2:AD${lastRow}`, "紧急问发货明细", colors.red, "#B91C1C"],
  [`AD2:AD${lastRow}`, "VGM cut off 24小时内", colors.red, "#B91C1C"],
  [`AD2:AD${lastRow}`, "问用户要BC", colors.amber, "#92400E"],
]) {
  monitor.getRange(range).conditionalFormats.add("containsText", {
    text,
    format: { fill, font: { bold: true, color: font } },
  });
}

const sourceHeaders = [
  "发票号",
  "客户名称",
  "BC",
  "拖车群",
  "PLAN",
  "拖车邮件",
  "CIPL ENTRY",
  "金蝶",
  "SI",
  "VGM",
  "ISF",
  "发业务员",
  "原产地证",
  "寄单/交单",
  "截VGM(原表)",
  "1st RTN(原表)",
  "货好",
  "装货",
  "备注",
];
source.getRange("A1:S1").values = [sourceHeaders];
source.getRange("A1:S1").format = {
  fill: colors.navy,
  font: { bold: true, color: colors.white },
  wrapText: true,
};
source.getRangeByIndexes(1, 0, rows.length, sourceHeaders.length).values = rows.map((row) => [
  row.invoice || "",
  row.customer_value || "",
  row.bc_status || "",
  row.truck_group || "",
  row.plan || "",
  row.truck_mail || "",
  row.cipl_entry || "",
  row.kingdee || "",
  row.si || "",
  row.vgm_status || "",
  row.isf || "",
  row.send_sales || "",
  row.co || "",
  row.submit_docs || "",
  excelDate(row.source_vgm_cutoff),
  excelDate(row.source_first_return),
  excelDate(row.cargo_ready),
  excelDate(row.loading),
  row.remarks || "",
]);
source.getRange(`A1:S${lastRow}`).format.borders = { preset: "all", style: "thin", color: colors.border };
source.getRange(`O2:R${lastRow}`).setNumberFormat("yyyy-mm-dd hh:mm");
source.getRange("A:S").format.columnWidth = 14;
source.getRange("S:S").format.columnWidth = 28;
source.freezePanes.freezeRows(1);
source.showGridLines = false;

workflow.getRange("A1:E1").values = [["步骤", "工作流程", "触发/判断", "对应document status列", "提醒动作"]];
workflow.getRange("A1:E1").format = { fill: colors.navy, font: { bold: true, color: colors.white }, wrapText: true };
workflow.getRange("A2:E10").values = [
  [1, "接收并分析BC", "没有BC或BC未放", "BC", "问用户要BC，并询问当天是否有新的shipment下BC"],
  [2, "询问业务员货好日期", "BC已放但货好时间为空", "货好", "询问业务员货好日期；建议装货日只能作为参考"],
  [3, "联系拖车", "必须已有货好时间；截VGM 7天内为紧急，7天以上为提醒", "货好、截VGM、拖车群、PLAN、拖车邮件", "安排提箱、工厂装货、闭港前进港"],
  [4, "问发货明细", "没有发货明细时不提醒制作单据；装箱2天内为紧急，2天以上为提醒", "装货、备注/用户提供", "先按紧急/提醒问业务员要发货明细"],
  [5, "制作单据", "已有发货明细且CIPL ENTRY未完成", "CIPL ENTRY", "收到发货明细后再提醒制作单据"],
  [6, "金蝶下推", "金蝶未完成", "金蝶", "只记录和提醒"],
  [7, "装货当天SI/VGM", "装货当天或VGM cut off临近", "SI、VGM、截VGM", "制作SI和VGM文件并在VGM cut off前提交"],
  [8, "装后发送资料", "装货日已过且发业务员未完成", "发业务员", "发送VGM、CIPL、报关单给业务员"],
  [9, "有提单后制作原产地证", "提单号/MBL存在且原产地证未完成", "原产地证", "提醒制作原产地证"],
];
workflow.getRange("A12:E15").values = [
  ["版本规则", "V1.2", "本次将发货明细按装箱2天内/2天以上分级", "文件名版本", "之后手动流程迭代按V1.3、V1.4递增"],
  ["进度更新", "不升版本", "更新BC、货好、备注、装货时间等普通进度", "当前版本", "只刷新当前版本表格"],
  ["建议装货日", "公式判断", "1st return date和VGM cut off同一天时建议当天装货", "1st return/VGM cut off", "最终仍以业务员货好时间为准"],
  ["手动装货时间", "用户指定", "如果用户告知装货时间，以用户更新为准", "装货", "覆盖建议"],
];
workflow.getRange("A1:E15").format.borders = { preset: "all", style: "thin", color: colors.border };
workflow.getRange("A:E").format.columnWidth = 28;
workflow.getRange("A1:E15").format.wrapText = true;
workflow.freezePanes.freezeRows(1);
workflow.showGridLines = false;

const errorScan = await wb.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 100 },
  summary: "formula error scan",
});
console.log(errorScan.ndjson);

const preview = await wb.render({ sheetName: "Monitor", range: "A1:AD20", scale: 1, format: "png" });
await fs.writeFile(previewPath, new Uint8Array(await preview.arrayBuffer()));

const exported = await SpreadsheetFile.exportXlsx(wb);
await exported.save(outputPath);
console.log(outputPath);
