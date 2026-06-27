import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const root = path.resolve(".");
const outputDir = path.join(root, "outputs");
const inputPath = path.join(outputDir, "booking_data.json");
const outputPath = path.join(outputDir, "Document Status 自动化监控.xlsx");
const previewPath = path.join(outputDir, "document_status_auto_monitor_preview.png");

await fs.mkdir(outputDir, { recursive: true });
const rows = JSON.parse(await fs.readFile(inputPath, "utf8"));

const wb = Workbook.create();
const monitor = wb.worksheets.add("自动化监控");
const status = wb.worksheets.add("Document Status来源");
const rules = wb.worksheets.add("规则说明");

const colors = {
  navy: "#17324D",
  teal: "#0F766E",
  blue: "#EAF2FF",
  green: "#E9F7EF",
  amber: "#FFF4D6",
  red: "#FDE2E2",
  gray: "#E5E7EB",
  border: "#CBD5E1",
  white: "#FFFFFF",
};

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
];

monitor.getRange("A1:S1").values = [headers];
monitor.getRange("A1:S1").format = {
  fill: colors.teal,
  font: { bold: true, color: colors.white },
  wrapText: true,
  borders: { preset: "all", style: "thin", color: "#0B5F59" },
};

function excelDate(value) {
  if (!value) return null;
  const text = String(value);
  const m = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  if (!m) return value;
  const utc = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0));
  const epoch = Date.UTC(1899, 11, 30);
  return (utc - epoch) / 86400000;
}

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
]);

monitor.getRangeByIndexes(1, 0, data.length, headers.length).values = data;

const lastRow = data.length + 1;
monitor.getRange(`A2:A${lastRow}`).formulas = rows.map((_, idx) => {
  const r = idx + 2;
  return [`=COUNTIF($B$2:$B$${lastRow},B${r})`];
});
monitor.getRange(`C2:C${lastRow}`).formulas = rows.map((_, idx) => {
  const r = idx + 2;
  return [`=IF(VALUE(RIGHT(B${r},3))>299,"PROSVIC","AMCOR")`];
});
monitor.getRange(`N2:N${lastRow}`).formulas = rows.map((_, idx) => {
  const r = idx + 2;
  return [`=IF(AND(J${r}<>"",K${r}<>"",INT(J${r})=INT(K${r})),J${r},"")`];
});
monitor.getRange(`P2:P${lastRow}`).formulas = rows.map((_, idx) => {
  const r = idx + 2;
  return [`=IF(K${r}="","",IF(K${r}<NOW(),"已过期",IF(K${r}-NOW()<=1,"24小时内","正常")))`];
});

monitor.getRange(`A1:S${lastRow}`).format.borders = { preset: "all", style: "thin", color: colors.border };
monitor.getRange(`A2:S${lastRow}`).format.wrapText = true;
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
monitor.freezePanes.freezeRows(1);
monitor.freezePanes.freezeColumns(2);
monitor.showGridLines = false;

monitor.getRange(`N2:N${lastRow}`).conditionalFormats.add("expression", {
  formula: "=N2<>\"\"",
  format: { fill: colors.green, font: { bold: true, color: "#166534" } },
});
monitor.getRange(`P2:P${lastRow}`).conditionalFormats.add("containsText", {
  text: "24小时内",
  format: { fill: colors.red, font: { bold: true, color: "#B91C1C" } },
});
monitor.getRange(`P2:P${lastRow}`).conditionalFormats.add("containsText", {
  text: "已过期",
  format: { fill: colors.gray, font: { bold: true, color: "#4B5563" } },
});
monitor.getRange(`P2:P${lastRow}`).conditionalFormats.add("containsText", {
  text: "正常",
  format: { fill: colors.green, font: { bold: true, color: "#166534" } },
});
monitor.getRange(`S2:S${lastRow}`).conditionalFormats.add("containsText", {
  text: "未找到",
  format: { fill: colors.amber, font: { bold: true, color: "#92400E" } },
});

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
status.getRange("A1:S1").values = [sourceHeaders];
status.getRange("A1:S1").format = {
  fill: colors.navy,
  font: { bold: true, color: colors.white },
  wrapText: true,
};
status.getRangeByIndexes(1, 0, rows.length, sourceHeaders.length).values = rows.map((row) => [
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
status.getRange(`A1:S${lastRow}`).format.borders = { preset: "all", style: "thin", color: colors.border };
status.getRange(`O2:R${lastRow}`).setNumberFormat("yyyy-mm-dd hh:mm");
status.getRange("A:S").format.columnWidth = 14;
status.getRange("S:S").format.columnWidth = 28;
status.freezePanes.freezeRows(1);
status.showGridLines = false;

rules.getRange("A1:D1").values = [["项目", "规则", "结果列", "备注"]];
rules.getRange("A1:D1").format = { fill: colors.navy, font: { bold: true, color: colors.white } };
rules.getRange("A2:D8").values = [
  ["自动分类", '=IF(VALUE(RIGHT(B2,3))>299,"PROSVIC","AMCOR")', "C列", "按发票号末三位判断"],
  ["建议装货日", "1st return date 与 VGM cut off 同一天时，建议装货日=这一天", "N列", "为空表示两者不是同一天或缺少日期"],
  ["VGM 24小时提醒", "VGM cut off date&time - NOW() <= 1", "P列", "红色提醒"],
  ["VGM 已过期", "VGM cut off date&time < NOW()", "P列", "灰色提醒"],
  ["TDHLCC26331/26332", "备注为延一水", "S列", "保留为货代尚未给预配"],
  ["TDHLCC26335", "图片型 PDF", "S列", "关键字段按预览人工补录，后续拿到文字版可自动替换"],
  ["后续更新", "替换/新增 Shipments 下的 BC 后重新运行生成脚本", "全表", "规则可继续迭代"],
];
rules.getRange("A1:D8").format.borders = { preset: "all", style: "thin", color: colors.border };
rules.getRange("A:D").format.columnWidth = 34;
rules.getRange("A1:D8").format.wrapText = true;
rules.showGridLines = false;

const errorScan = await wb.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 100 },
  summary: "formula error scan",
});
console.log(errorScan.ndjson);

const preview = await wb.render({ sheetName: "自动化监控", range: "A1:S20", scale: 1, format: "png" });
await fs.writeFile(previewPath, new Uint8Array(await preview.arrayBuffer()));

const exported = await SpreadsheetFile.exportXlsx(wb);
await exported.save(outputPath);
console.log(outputPath);
