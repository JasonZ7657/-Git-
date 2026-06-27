import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const root = path.resolve(".");
const outputDir = path.join(root, "outputs");
const inputPath = path.join(outputDir, "booking_data.json");
const pendingPath = path.join(outputDir, "pending_updates.md");
const outputPath = path.join(outputDir, "Document Status 自动化监控 V1.4.xlsx");
const previewPath = path.join(outputDir, "document_status_auto_monitor_v1_4_preview.png");

await fs.mkdir(outputDir, { recursive: true });
const rows = JSON.parse(await fs.readFile(inputPath, "utf8"));
const pending = await fs.readFile(pendingPath, "utf8").catch(() => "");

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

const completedDetails = new Set(["TDHLCC26328", "TDHLCC26339", "TDHLCC26322"]);
const askedDetails = new Set();
const incompleteDetails = new Set();
const completedCipl = new Set();
const cancellationPending = new Set();
const cancellationCompleted = new Set();
const cancellationRequestSent = new Set();
const truckCancellationCompleted = new Set();
const siVgmSentToForwarder = new Set();
const ciplSiVgmSentToForwarder = new Set();
const ciplTruckCustomsSent = new Set();
const surrenderedBlReceivedByEmail = new Set();
const surrenderedBlPlacedInInput = new Set();
const blOriginalUnresolved = new Set();
const containerSealSourceAvailable = new Set();
const containerSealGroupSentConfirmed = new Set();
const draftBlConfirmedByEmail = new Set();
const shortShipmentPending = new Set();
const replacementDetailsReceived = new Set();
const siVgmDraftPending = new Set();
const cargoSwapSiVgmCompleted = new Set();
const templateReworkSiVgmCompleted = new Set();
const documentCreationPaused = new Set();
const newShippingFileReceived = new Set();
const shippingFileReceived = new Set();
const shippingFileReceivedPaused = new Set();
const documentCreationDispatched = new Set();
const siDraftCheckingRequested = new Set();
const amcorFirstUseBlocker = new Set();
const rar2FinalCompleted = new Set();
const loadingReadyJul3 = new Set();
const loadingRecalcPending = new Set();
const outOfScopeShipments = new Set();
const loadingPlan = new Map();

if (pending.includes("TDHLCC26333") && pending.includes("salesperson has already been asked")) {
  askedDetails.add("TDHLCC26333");
  askedDetails.add("TDHLCC26334");
}
if (pending.includes("TDHLCC26333 | Shipping details updated")) {
  completedDetails.add("TDHLCC26333");
  askedDetails.delete("TDHLCC26333");
}
if (pending.includes("TDHLCC26333 | CIPL completed in Output")) completedCipl.add("TDHLCC26333");
if (pending.includes("TDHLCC26329 has shipping details")) incompleteDetails.add("TDHLCC26329");
if (pending.includes("TDHLCC26329 | CIPL completed in Output")) {
  completedCipl.add("TDHLCC26329");
  completedDetails.add("TDHLCC26329");
  incompleteDetails.delete("TDHLCC26329");
}
if (pending.includes("TDHLCC26329 | Short shipment/loading exception")) shortShipmentPending.add("TDHLCC26329");
if (pending.includes("TDHLCC26329 | Replacement shipping details received")) replacementDetailsReceived.add("TDHLCC26329");
if (pending.includes("TDHLCC26329 | SI/VGM cargo swap drafts created for checking")) siVgmDraftPending.add("TDHLCC26329");
if (pending.includes("TDHLCC26329 | SI/VGM cargo swap final approved in Output")) cargoSwapSiVgmCompleted.add("TDHLCC26329");
if (pending.includes("TDHLCC26329 | SI/VGM template rework final placed in Output")) templateReworkSiVgmCompleted.add("TDHLCC26329");
if (pending.includes("TDHLCC26329 | SI/VGM") && pending.includes("SI TDHLCC26329 template rework final.xls")) templateReworkSiVgmCompleted.add("TDHLCC26329");
if (pending.includes("TDHLCC26333 | Document creation paused pending final cargo composition")) documentCreationPaused.add("TDHLCC26333");
if (pending.includes("TDHLCC26333 | New shipping file received")) {
  newShippingFileReceived.add("TDHLCC26333");
  documentCreationPaused.delete("TDHLCC26333");
}
if (pending.includes("TDHLCC26333 | RAR2 CIPL SI VGM final placed in Output")) {
  rar2FinalCompleted.add("TDHLCC26333");
  newShippingFileReceived.delete("TDHLCC26333");
  documentCreationPaused.delete("TDHLCC26333");
}
if (pending.includes("TDHLCC26334 | CIPL SI VGM user-confirmed finals placed")) {
  completedDetails.add("TDHLCC26334");
  completedCipl.add("TDHLCC26334");
}
if (pending.includes("TDHLCC26334 | CIPL/SI/VGM") && pending.includes("CIPL TDHLCC26334 final.xlsx")) {
  completedDetails.add("TDHLCC26334");
  completedCipl.add("TDHLCC26334");
}
if (pending.includes("TDHLCC26333 | CIPL") && pending.includes("CIPL TDHLCC26333 full remake final.xlsx")) {
  completedDetails.add("TDHLCC26333");
  completedCipl.add("TDHLCC26333");
}
if (pending.includes("TDHLCC26335 | SI/VGM") && pending.includes("SI TDHLCC26335.xlsx")) completedDetails.add("TDHLCC26335");
if (pending.includes("TDHLCC26052 | Shipping file received but document creation paused")) shippingFileReceivedPaused.add("TDHLCC26052");
if (pending.includes("TDHLCC26052 | Shipping file replaced and released to dispatch")) shippingFileReceived.add("TDHLCC26052");
if (pending.includes("TDHLCC26052 | Shipping file replaced and released to dispatch") && pending.includes("dispatched_to_document_creation_1")) documentCreationDispatched.add("TDHLCC26052");
if (
  pending.includes("TDHLCC26052 | SI draft checking requested") ||
  pending.includes("TDHLCC26052 | SI draft returned for template rework") ||
  pending.includes("TDHLCC26052 | SI rework draft sent to checking")
) {
  shippingFileReceived.add("TDHLCC26052");
  documentCreationDispatched.add("TDHLCC26052");
  siDraftCheckingRequested.add("TDHLCC26052");
}
if (pending.includes("TDHLCC26055 | Shipping file received")) shippingFileReceived.add("TDHLCC26055");
if (pending.includes("TDHLCC26055 | Amcor CIPL/SI/VGM creation blocker")) {
  shippingFileReceived.add("TDHLCC26055");
  amcorFirstUseBlocker.add("TDHLCC26055");
}
if (pending.includes("TDHLCC26336/TDHLCC26337/TDHLCC26338 | Salesperson cargo-ready/loading reply")) {
  loadingReadyJul3.add("TDHLCC26336");
  loadingReadyJul3.add("TDHLCC26337");
  loadingRecalcPending.add("TDHLCC26338");
}
if (pending.includes("TDHLCC26326 | Vessel delay ETD confirmed by email evidence") && pending.includes("out_of_scope_not_user_shipment")) outOfScopeShipments.add("TDHLCC26326");
if (pending.includes("TDHLCC26342") && pending.includes("cancellation completed")) cancellationCompleted.add("TDHLCC26342");
if (pending.includes("TDHLCC26342") && pending.includes("cancellation fee")) cancellationPending.add("TDHLCC26342");
if (pending.includes("TDHLCC26331 | Booking cancellation request sent")) {
  cancellationPending.add("TDHLCC26331");
  cancellationRequestSent.add("TDHLCC26331");
  if (pending.includes("Already cancelled TDHLCC26331")) truckCancellationCompleted.add("TDHLCC26331");
}
if (pending.includes("TDHLCC26332 | Booking cancellation request sent")) {
  cancellationPending.add("TDHLCC26332");
  cancellationRequestSent.add("TDHLCC26332");
}
if (pending.includes("TDHLCC26334 | SI VGM sent to forwarder")) siVgmSentToForwarder.add("TDHLCC26334");
if (pending.includes("TDHLCC26335 | SI VGM sent and acknowledged")) siVgmSentToForwarder.add("TDHLCC26335");
if (pending.includes("TDHLCC26334 | CIPL sent to truck/customs")) ciplTruckCustomsSent.add("TDHLCC26334");
if (pending.includes("TDHLCC26333 | Container-seal source available")) containerSealSourceAvailable.add("TDHLCC26333");
if (pending.includes("TDHLCC26333 | Container-seal source available") && pending.includes("TDHLCC26333 container-seal group has been sent")) containerSealGroupSentConfirmed.add("TDHLCC26333");
if (
  pending.includes("TDHLCC26334 | Container-seal group sent") ||
  (pending.includes("TDHLCC26334 | Container-seal group status unknown") && pending.includes("container-seal group has been sent"))
) containerSealGroupSentConfirmed.add("TDHLCC26334");
if (pending.includes("TDHLCC26333 | CIPL SI VGM sent to forwarder")) ciplSiVgmSentToForwarder.add("TDHLCC26333");
if (pending.includes("TDHLCC26339 | Surrendered BL placed in Input")) surrenderedBlPlacedInInput.add("TDHLCC26339");
else if (pending.includes("TDHLCC26339 | Surrendered BL received by email")) surrenderedBlReceivedByEmail.add("TDHLCC26339");
if (pending.includes("TDHLCC26322 | BL original/surrendered BL unresolved")) blOriginalUnresolved.add("TDHLCC26322");
if (pending.includes("TDHLCC26329 | Draft B/L confirmed by sent email")) draftBlConfirmedByEmail.add("TDHLCC26329");
if (pending.includes("TDHLCC26328 | Mail evidence action closure")) {
  siVgmSentToForwarder.add("TDHLCC26328");
  draftBlConfirmedByEmail.add("TDHLCC26328");
  surrenderedBlPlacedInInput.add("TDHLCC26328");
}
if (pending.includes("Company loading plan image provided")) {
  loadingPlan.set("TDHLCC26329", ["2026-06-25 13:00", "2026-06-25 13:00-17:00"]);
  loadingPlan.set("TDHLCC26333", ["2026-06-26 09:30", "2026-06-26 09:30-12:00"]);
  loadingPlan.set("TDHLCC26334", ["2026-06-26 18:00", "2026-06-26 18:00-20:00"]);
  loadingPlan.set("TDHLCC26342", ["2026-06-26 20:00", "2026-06-26 20:00-21:00"]);
  loadingPlan.set("TDHLCC26335", ["2026-06-29 08:00", "2026-06-29 08:00-11:00"]);
  loadingPlan.set("TDHLCC26052", ["2026-07-01 11:00", "2026-07-01 11:00-12:00"]);
  loadingPlan.set("TDHLCC26055", ["2026-07-01 13:00", "2026-07-01 13:00-14:00"]);
  loadingPlan.set("TDHLCC26057", ["2026-07-01 14:00", "2026-07-01 14:00-15:00"]);
  loadingPlan.set("TDHLCC26341", ["2026-07-02 11:00", "2026-07-02 11:00-12:30"]);
}

function applyPending(row) {
  if (row.booking_no && row.bc_file) {
    row.bc_status = "已放";
    if (row.parse_note && row.parse_note.includes("延一水")) row.parse_note = "自动读取";
    if (row.remarks === "延一水") row.remarks = "";
  }
  const planned = loadingPlan.get(row.invoice);
  if (planned) {
    row.loading = planned[0];
    row.remarks = `${row.remarks || ""}; 装货计划${planned[1]}`;
  } else if (row.loading && row.first_return && String(row.loading).slice(0, 10) === String(row.first_return).slice(0, 10)) {
    row.loading = null;
  }
  if (row.invoice === "TDHLCC26342" && pending.includes("TDHLCC26342 cargo ready date has been confirmed")) {
    row.cargo_ready = "2026-06-26 18:00";
    row.loading = planned ? planned[0] : "2026-06-26 18:00";
    row.truck_group = "已通知";
    row.plan = "已通知";
    row.truck_mail = "已通知";
    row.remarks = `${row.remarks || ""}; 货好6/26晚，拖车已联系；货代回复VGM不用担心，需确认装货日并按SI cut off提交SI`;
  }
  if (row.invoice === "TDHLCC26335" && pending.includes("TDHLCC26335 truck team has been notified")) {
    row.truck_group = "已通知";
    row.plan = "已通知";
    row.truck_mail = "已通知";
    row.loading = planned ? planned[0] : "2026-06-29 08:00";
    row.remarks = `${row.remarks || ""}; 车队已通知6/29 08:00-11:00装货`;
  }
  if (row.invoice === "TDHLCC26340" && pending.includes("TDHLCC26340 | SUN OCEAN truck email sent")) {
    row.truck_group = "已通知";
    row.plan = "已通知";
    row.truck_mail = "已发送";
    row.loading = "2026-07-02 13:30";
    row.remarks = `${row.remarks || ""}; 已发SUN OCEAN/Fang拖车邮件：3*20GP，装货2026-07-02 13:30-15:00，VGM cut-off 2026-07-02 15:00，Closing 2026-07-03 21:00；拖车安排已完成`;
  }
  if (row.invoice === "TDHLCC26326" && !outOfScopeShipments.has(row.invoice) && pending.includes("TDHLCC26326 | Vessel delay")) {
    row.etd = "2026-06-28";
    row.remarks = `${row.remarks || ""}; VESSEL DELAY TO ETD 2026-06-28`;
  }
  if (outOfScopeShipments.has(row.invoice)) {
    row.remarks = `${row.remarks || ""}; Out of scope for ZHU/LCC monitoring: addressed to Puff, not user's shipment.`;
  }
  if (row.invoice === "TDHLCC26329" && pending.includes("TDHLCC26329 | SI and VGM completed")) {
    row.si = "已完成";
    row.vgm_status = "已完成";
    row.remarks = `${row.remarks || ""}; SI、VGM已完成`;
  }
  if (siVgmSentToForwarder.has(row.invoice)) {
    row.si = "SI sent to forwarder";
    row.vgm_status = "VGM sent to forwarder";
    row.remarks = `${row.remarks || ""}; Mail evidence: SI/VGM sent to forwarder.`;
  }
  if (containerSealGroupSentConfirmed.has(row.invoice)) {
    row.remarks = `${row.remarks || ""}; Container-seal group has been sent.`;
  }
  if (containerSealSourceAvailable.has(row.invoice) && !containerSealGroupSentConfirmed.has(row.invoice)) {
    row.remarks = `${row.remarks || ""}; Container/seal source available in Input; container-seal group completion not confirmed.`;
  }
  if (ciplTruckCustomsSent.has(row.invoice)) {
    row.remarks = `${row.remarks || ""}; Mail evidence: CIPL sent to truck/customs.`;
  }
  if (row.invoice === "TDHLCC26328" && /Surrender BL已收到并放入Input/.test(row.remarks || "")) {
    row.submit_docs = "Surrendered BL received and placed in Input";
  }
  if (row.invoice === "TDHLCC26329" && /CIPL\/ISF\/报关单已通知业务员/.test(row.remarks || "")) {
    row.send_sales = "已发送";
  }
  if (ciplSiVgmSentToForwarder.has(row.invoice)) {
    row.cipl_entry = "CIPL sent to forwarder";
    row.si = "SI sent to forwarder";
    row.vgm_status = "VGM sent to forwarder";
    row.remarks = `${row.remarks || ""}; Mail evidence: SI/VGM sent to forwarder for Draft B/L basis; CIPL was also attached but CIPL is not the standard Draft B/L basis.`;
  }
  if (surrenderedBlReceivedByEmail.has(row.invoice)) {
    row.submit_docs = "Surrendered BL received by email; attachment pending placement";
    row.remarks = `${row.remarks || ""}; Mail evidence: surrendered BL received by email; attachment placement still needs confirmation.`;
  }
  if (surrenderedBlPlacedInInput.has(row.invoice)) {
    row.submit_docs = "Surrendered BL received and placed in Input";
    row.remarks = `${row.remarks || ""}; Mail evidence: surrendered BL received by email and placed in Input as TDHLCC26339 提单正本 BKKM51484000 TH26E1162.pdf.`;
  }
  if (blOriginalUnresolved.has(row.invoice)) {
    row.submit_docs = "BL original/surrendered BL unresolved";
    row.remarks = `${row.remarks || ""}; Mail evidence check found draft B/L only; no original/surrendered BL evidence yet.`;
  }
  if (row.invoice === "TDHLCC26335") {
    row.truck_group = "已通知";
    row.plan = "已通知";
    row.truck_mail = "已通知";
    row.loading = row.loading || "2026-06-29 08:00";
  }
  if (row.invoice === "TDHLCC26340") {
    row.truck_group = "已通知";
    row.plan = "已通知";
    row.truck_mail = "已发送";
    row.loading = row.loading || "2026-07-02 13:30";
  }
  if (loadingReadyJul3.has(row.invoice)) {
    row.cargo_ready = "2026-07-03";
    row.loading = "2026-07-03";
    row.remarks = `${row.remarks || ""}; Elaine/LCC replied cargo can load on 2026-07-03; exact loading time not specified.`;
  }
  if (loadingRecalcPending.has(row.invoice)) {
    row.cargo_ready = null;
    row.loading = null;
    row.remarks = `${row.remarks || ""}; Elaine/LCC will recalculate tomorrow; possible loading 2026-07-05 or 2026-07-06 not confirmed. Return cutoff 2026-07-07 before 07:00; if final details are not ready before VGM cut off, ask salesperson for estimated package quantity, net weight, and gross weight.`;
  }
  if (shortShipmentPending.has(row.invoice)) {
    row.si = "需更新";
    row.vgm_status = "需更新";
    row.remarks = `${row.remarks || ""}; 装货异常：5*20GP确认装不完，肯定少出；最终少出数量/甩货箱号/每柜重量待仓库确认；原SI/VGM/CIPL不再视为最终版，需按实装更新并重发货代`;
  }
  if (replacementDetailsReceived.has(row.invoice)) {
    row.remarks = `${row.remarks || ""}; New replacement details received: TDHLCC26329 uses TDHLCC26333 cargo; total 116 CASES / Net 89625.20 / Gross 103638.40; Document Creation is urgently revising documents; old SI/VGM/CIPL are not final`;
  }
  if (siVgmDraftPending.has(row.invoice)) {
    row.remarks = `${row.remarks || ""}; SI/VGM cargo swap drafts created for checking only, not final Output: final quantity basis confirmed as 116 cases for TDHLCC26329 and 84 cases for TDHLCC26333; VGM cargo gross 103638.40 / tare 10770 / VGM 114408.40; remaining blocker: BC vessel/ETD vs ISF vessel/ETD conflict and document checking/final Output`;
  }
  if (cargoSwapSiVgmCompleted.has(row.invoice)) {
    row.si = "已完成";
    row.vgm_status = "已完成";
    row.remarks = `${row.remarks || ""}; Cargo swap SI/VGM final Output completed: SI booking BKKM74722800 / HBL TH26E1163 / MBL HDMUBKKM74722800 / 116 package lines / net 89625.20 KG / gross 103638.40 KG; VGM tare 10770 / cargo gross 103638.40 / VGM 114408.40; CIPL/ISF still require separate downstream review/update if needed`;
  }
  if (templateReworkSiVgmCompleted.has(row.invoice)) {
    row.si = "template rework final approved/completed";
    row.vgm_status = "template rework final approved/completed";
    row.remarks = `${row.remarks || ""}; SI/VGM template rework final placed in Output: template-based SI/VGM approved by Document Checking 2 and placed by Document Creation 1; old self-built SI/VGM archived under Archive/template_rework_SI_VGM_20260626; CIPL/ISF not touched`;
  }
  if (row.invoice === "TDHLCC26329" && pending.includes("TDHLCC26329 | PDF placed for Document Checking")) {
    row.remarks = `${row.remarks || ""}; QIQH200000154 TDHLCC26329.pdf placed in Input and assigned to Document Checking 2 for review against latest cargo swap basis`;
  }
  if (row.invoice === "TDHLCC26329" && pending.includes("TDHLCC26329 | ISF completed in Output")) {
    row.isf = "已完成";
    row.mbl = "HDMUBKKM74722800";
    const isfBillNote = pending.includes("TDHLCC26329 | ISF Output corrected")
      ? "ISF已完成并修正：MASTER BILL # HDMUBKKM74722800，HOUSE BILL # TH26E1163，ETA 2026-08-13"
      : "ISF已完成：MBL/SCAC HDMUBKKM74722800/HDMU，HBL/SCAC SYLCTH26E1163/SYLC，ETA 2026-08-13";
    row.remarks = `${row.remarks || ""}; ${isfBillNote}`;
  }
  if (draftBlConfirmedByEmail.has(row.invoice)) {
    row.submit_docs = "Draft B/L confirmed by email";
    row.remarks = `${row.remarks || ""}; Draft B/L confirmed by sent email: Sent UID 1776306029, 2026-06-26 10:11:57 +08:00, reply text 'Draft BL confirmed.' BANGKOK / laden on board date 2026-06-30 accepted as whole-draft confirmation inference, not word-for-word field restatement.`;
  }
  if (row.invoice === "TDHLCC26333" && pending.includes("TDHLCC26333 | VGM completed in Output")) {
    row.vgm_status = "已完成";
    row.remarks = `${row.remarks || ""}; VGM已完成：116 CASES / Cargo GW 103638.40 / Tare 10700 / VGM 114338.40`;
  }
  if (documentCreationPaused.has(row.invoice)) {
    row.remarks = `${row.remarks || ""}; 单据制作暂停：业务员说明现场包装后可能不全是329的货，可能是329一部分加其他料；等待明天最终货物组成/发货明细，暂停SI/VGM/CIPL/ISF制作和最终Output`;
  }
  if (newShippingFileReceived.has(row.invoice)) {
    row.remarks = `${row.remarks || ""}; 新发货文件已收到：Input\\TDHLCC26333-5 Cincy  6.26(2).rar；旧暂停原因已解除，需走单据调度正常草稿-核对-最终Output流程`;
  }
  if (rar2FinalCompleted.has(row.invoice)) {
    row.cipl_entry = "RAR2 final completed";
    row.si = "RAR2 final completed";
    row.vgm_status = "RAR2 final completed";
    row.remarks = `${row.remarks || ""}; RAR2 CIPL/SI/VGM final completed: 115 CASES / NW 88335.30 KG / GW 102984.70 KG / Amount USD 523,093.38 / VGM 113684.70 KG / PO 4501452250, 4501452251, 4501452253, 4501452254, 4501452295; old 116 cases source drafts disabled`;
    if (pending.includes("TDHLCC26333 | Template-compliant CIPL final restored to Output")) {
      row.remarks = `${row.remarks}; red fill confirmed template-native; cleaned draft suspended/reference only; CIPL final restored to Output`;
    }
    if (pending.includes("TDHLCC26333 | SI VGM red fill format corrected final placed in Output")) {
      row.si = "red-fill-format corrected final completed";
      row.vgm_status = "red-fill-format corrected final completed";
      row.remarks = `${row.remarks}; SI/VGM red-fill-format corrected final completed; old SI/VGM final archived; CIPL not touched`;
    }
    if (pending.includes("TDHLCC26333 | CIPL LME-MJP corrected final placed in Output")) {
      row.cipl_entry = "LME-MJP corrected final completed";
      row.remarks = `${row.remarks}; CIPL LME-MJP corrected final completed: LME 3871.68 / FAB 2050 / Unit Price 5921.68 / Total Amount USD 523,093.38; old CIPL final archived; SI/VGM not touched`;
    }
  }
  if (row.invoice === "TDHLCC26333" && pending.includes("Global | Prosvic active templates replaced with XLSX")) {
    row.cipl_entry = "等待.xlsx模板重制待检查稿";
    row.si = "approved，等待最终整套处理";
    row.vgm_status = "等待.xlsx模板重制待检查稿";
    row.remarks = `${row.remarks || ""}; Prosvic active templates switched to .xlsx; old native .xls fidelity blocker is superseded; wait for CIPL/VGM .xlsx draft/check result before marking final completed`;
  }
  if (shippingFileReceived.has(row.invoice)) {
    if (row.invoice === "TDHLCC26052") {
      row.remarks = `${row.remarks || ""}; 发货文件已替换并解除暂停：Input\\TDHLCC26052-2-Oshkosh  7.1.rar；旧文件已归档；单据调度已派制作1；等待Creation Handoff Package，未出草稿/最终Output`;
    } else {
      row.remarks = `${row.remarks || ""}; 发货文件已收到：Input\\TDHLCC26055-2-joPLIN - 货齐， LME 未知(1).rar；需走单据调度正常草稿-核对-最终Output流程`;
    }
  }
  if (shippingFileReceivedPaused.has(row.invoice)) {
    row.remarks = `${row.remarks || ""}; 发货明细已收到：Input\\TDHLCC26052-2-Oshkosh  7.1.rar；用户要求先别做文件，等待单据流程调试完成后再解除暂停`;
  }
  if (cancellationPending.has(row.invoice) || cancellationCompleted.has(row.invoice)) {
    row.loading = null;
    row.cargo_ready = null;
    row.remarks = cancellationRequestSent.has(row.invoice)
      ? `${row.remarks || ""}; Mail evidence: booking cancellation request sent; pending forwarder cancellation completion and cancellation fee confirmation.${truckCancellationCompleted.has(row.invoice) ? " Truck cancellation completed by CIMC." : ""}`
      : cancellationCompleted.has(row.invoice)
      ? `${row.remarks || ""}; 已取消完成：Olivia确认We have cancelled this booking；取消费USD125/20GP已接受`
      : `${row.remarks || ""}; 取消中：取消费USD125/20GP已接受，等待货代正式取消完成确认`;
  }
  return row;
}

const dataRows = rows.map((row) => applyPending({ ...row }));

for (const row of dataRows) {
  if (row.invoice === "TDHLCC26342" && String(row.bc_file || "").startsWith("Archive\\")) {
    cancellationCompleted.add("TDHLCC26342");
    cancellationPending.add("TDHLCC26342");
    row.remarks = `${row.remarks || ""}; Archived canceled shipment: booking cancellation completed; cancellation fee USD125/20GP accepted.`;
  }
}

function excelDate(value) {
  if (!value) return null;
  const text = String(value);
  const m = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  if (!m) return value;
  const utc = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0));
  const epoch = Date.UTC(1899, 11, 30);
  return (utc - epoch) / 86400000;
}

function toDate(value) {
  if (!value) return null;
  const d = new Date(String(value).replace(" ", "T"));
  return Number.isNaN(d.getTime()) ? null : d;
}

function hoursUntil(value) {
  const d = toDate(value);
  if (!d) return null;
  return (d.getTime() - Date.now()) / 3600000;
}

function daysUntilDate(value) {
  const d = toDate(value);
  if (!d) return null;
  return (d.getTime() - Date.now()) / 86400000;
}

function dateOnly(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function calendarDaysUntil(value) {
  const d = toDate(value);
  if (!d) return null;
  const today = dateOnly(new Date());
  const target = dateOnly(d);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function isWeekend(date) {
  const day = date.getDay();
  return day === 0 || day === 6;
}

function previousWorkingDay(date) {
  const d = dateOnly(date);
  do {
    d.setDate(d.getDate() - 1);
  } while (isWeekend(d));
  return d;
}

function formatDate(value) {
  const d = value instanceof Date ? value : toDate(value);
  if (!d) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatDateTime(value) {
  const d = value instanceof Date ? value : toDate(value);
  if (!d) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${formatDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function done(value) {
  const text = String(value || "").trim();
  if (["√", "已放", "已通知", "已完成", "完成", "已做", "已提交", "已发送"].includes(text)) return true;
  const lower = text.toLowerCase();
  if (!lower) return false;
  if (/(待|未|草稿|核对|取消中|阻塞|pending|blocked|draft|not final|not sent|source blocked)/i.test(lower)) return false;
  return /(已完成|完成|已发送|final completed|user-confirmed final|ready for use|sent to forwarder|cutoff docs sent)/i.test(text);
}

function customerFormula(rowNumber) {
  return `=IF(AND(VALUE(RIGHT(B${rowNumber},5))>=26001,VALUE(RIGHT(B${rowNumber},5))<=26299),"AMCOR",IF(AND(VALUE(RIGHT(B${rowNumber},5))>=26300,VALUE(RIGHT(B${rowNumber},5))<=26499),"PROSVIC",""))`;
}

function truckStatus(row) {
  if (cancellationCompleted.has(row.invoice)) return "已取消";
  if (cancellationPending.has(row.invoice)) return "取消中";
  if (row.bc_status !== "已放") return "等BC";
  if (!row.cargo_ready) return "等货好";
  return [row.truck_group, row.plan, row.truck_mail].every(done) ? "已联系" : "待联系";
}

function truckAction(row) {
  const forwarder = String(row.forwarder || "").toUpperCase();
  if (forwarder.includes("SUN OCEAN")) return "联系SUN OCEAN拖车：提箱、来工厂装货、闭港前进港";
  return "联系拖车：提箱、来工厂装货、闭港前进港";
}

function hasUsableDetails(row) {
  return completedDetails.has(row.invoice);
}

function detailsStatus(row) {
  if (cancellationCompleted.has(row.invoice)) return "已取消";
  if (cancellationPending.has(row.invoice)) return "取消中";
  if (rar2FinalCompleted.has(row.invoice)) return "RAR2发货明细已完成，CIPL/SI/VGM已完成";
  if (newShippingFileReceived.has(row.invoice)) return "新发货文件已收到，待单据调度";
  if (shippingFileReceivedPaused.has(row.invoice)) return "发货明细已到位，暂停制作";
  if (amcorFirstUseBlocker.has(row.invoice)) return "发货文件已收到，Amcor模板/价格待确认";
  if (siDraftCheckingRequested.has(row.invoice)) return pending.includes("TDHLCC26052 | SI rework draft sent to checking") ? "SI返工稿待核对；CIPL/VGM/ISF来源阻塞" : pending.includes("TDHLCC26052 | SI draft returned for template rework") ? "SI返工中；CIPL/VGM/ISF来源阻塞" : "SI草稿待核对；CIPL/VGM/ISF来源阻塞";
  if (shippingFileReceived.has(row.invoice)) return "发货文件已收到，待单据调度";
  if (documentCreationPaused.has(row.invoice)) return "暂停：等最终货物组成";
  if (templateReworkSiVgmCompleted.has(row.invoice)) return "互换明细已确认，SI/VGM模板返工最终完成";
  if (cargoSwapSiVgmCompleted.has(row.invoice)) return "互换明细已确认，SI/VGM已完成";
  if (siVgmDraftPending.has(row.invoice)) return "新明细已收到，SI/VGM草稿待核对";
  if (replacementDetailsReceived.has(row.invoice)) return "新明细已收到（换26333货）";
  if (shortShipmentPending.has(row.invoice)) return "装货异常：少出明细待确认";
  if (row.invoice === "TDHLCC26333" && completedDetails.has(row.invoice)) return "已有/已更新";
  if (completedDetails.has(row.invoice)) return "已核对可用";
  if (incompleteDetails.has(row.invoice)) return "已有但需核对净重";
  if (askedDetails.has(row.invoice)) return "已询问，等待回复";
  const days = daysUntilDate(row.loading);
  if (days !== null && days <= 2) return "紧急问发货明细";
  return "提醒问发货明细";
}

function ciplReminder(row) {
  if (rar2FinalCompleted.has(row.invoice)) return pending.includes("TDHLCC26333 | CIPL LME-MJP corrected final placed in Output") && row.invoice === "TDHLCC26333" ? "LME-MJP corrected final completed" : "RAR2 final completed";
  if (newShippingFileReceived.has(row.invoice)) return "新发货文件已收到，通知单据调度处理CIPL/SI";
  if (shippingFileReceivedPaused.has(row.invoice)) return "已收发货明细，但用户要求暂停制作";
  if (amcorFirstUseBlocker.has(row.invoice)) return "Amcor首用模板/价格/LME待确认，暂不制作CIPL/SI";
  if (siDraftCheckingRequested.has(row.invoice)) return "CIPL source blocked：缺final price/LME/amount authority";
  if (shippingFileReceived.has(row.invoice)) return "发货文件已收到，通知单据调度处理CIPL/SI";
  if (documentCreationPaused.has(row.invoice)) return "暂停制作，等明天最终货物组成";
  if (templateReworkSiVgmCompleted.has(row.invoice)) return "CIPL/ISF未触碰；如用户要求再按互换后资料复核/更新";
  if (cargoSwapSiVgmCompleted.has(row.invoice)) return "CIPL/ISF按互换后资料待单独复核/更新";
  if (siVgmDraftPending.has(row.invoice)) return "SI/VGM草稿待核对，CIPL待后续修正";
  if (replacementDetailsReceived.has(row.invoice)) return "新明细已收到，待修正CIPL";
  if (cancellationCompleted.has(row.invoice)) return "已取消";
  if (cancellationPending.has(row.invoice)) return "取消中";
  if (shortShipmentPending.has(row.invoice)) return "装货异常，待实装明细后修正CIPL";
  if (completedCipl.has(row.invoice)) return "已完成";
  if (done(row.cipl_entry)) return "已完成";
  if (completedDetails.has(row.invoice)) return "有发货明细，通知单据制作CIPL/SI";
  if (incompleteDetails.has(row.invoice)) return "发货明细/净重异常，核对后再做CIPL";
  if (askedDetails.has(row.invoice)) return "等待发货明细回复";
  return "等可用发货明细";
}

function containerSealAvailable(row) {
  const text = `${row.remarks || ""} ${row.details_status || ""}`;
  return /箱封号.*(已收到|已更新|到位|放入|Input)|container\/seal/i.test(text);
}

function containerSealGroupSent(row) {
  const text = `${row.remarks || ""} ${row.details_status || ""}`;
  if (/container-seal group completion not confirmed|container-seal group sent status not confirmed/i.test(text)) return false;
  return /箱封号群.*(已发|已发送|已通知)|已发箱封号群|已发送箱封号群|container-seal group.*(sent|notified)/i.test(text);
}

function containerSealGroupReminder(row) {
  if (cancellationCompleted.has(row.invoice)) return "已取消";
  if (cancellationPending.has(row.invoice)) return "取消中";
  if (containerSealGroupSent(row)) return "已完成";
  if (!containerSealAvailable(row)) return "等箱封号";
  return "箱封号已到位，立即发箱封号群";
}

function cutoffReminder(label, cutoff, isDone) {
  if (label !== "SI" && label !== "VGM") return "取消中";
  if (isDone) return "已完成";
  if (!cutoff) return `无${label} cut off`;
  const cutoffDate = toDate(cutoff);
  if (!cutoffDate) return `无${label} cut off`;
  const hours = hoursUntil(cutoff);
  if (hours === null) return `无${label} cut off`;
  if (hours < 0) return `${label} cut off 已过期`;
  if (isWeekend(cutoffDate)) {
    const actionDate = previousWorkingDay(cutoffDate);
    const actionDays = calendarDaysUntil(actionDate);
    if (actionDays !== null && actionDays <= 0) {
      return `${label} cut off ${formatDateTime(cutoffDate)}落在周末，按前一工作日${formatDate(actionDate)}立即处理`;
    }
    return `${label} cut off ${formatDateTime(cutoffDate)}落在周末，最晚前一工作日${formatDate(actionDate)}处理`;
  }
  const calendarDays = calendarDaysUntil(cutoff);
  if (calendarDays !== null && calendarDays <= 1) return `${label} cut off ${formatDateTime(cutoffDate)}前1天/当天，立即处理`;
  return `${label} cut off前提醒`;
}

function siReminder(row) {
  if (rar2FinalCompleted.has(row.invoice)) return pending.includes("TDHLCC26333 | SI VGM red fill format corrected final placed in Output") && row.invoice === "TDHLCC26333" ? "red-fill-format corrected final completed" : "RAR2 final completed";
  if (newShippingFileReceived.has(row.invoice)) return "新发货文件已收到，通知单据调度处理SI";
  if (shippingFileReceivedPaused.has(row.invoice)) return "已收发货明细，但用户要求暂停制作";
  if (amcorFirstUseBlocker.has(row.invoice)) return "Amcor首用模板/价格/LME待确认，暂不制作SI";
  if (siDraftCheckingRequested.has(row.invoice)) return pending.includes("TDHLCC26052 | SI rework draft sent to checking") ? "SI rework draft created；等待单据核对1复核" : pending.includes("TDHLCC26052 | SI draft returned for template rework") ? "SI needs rework：等待制作1修正后复核" : "SI draft created；等待单据核对1";
  if (shippingFileReceived.has(row.invoice)) return "发货文件已收到，通知单据调度处理SI";
  if (documentCreationPaused.has(row.invoice)) return "暂停制作，等明天最终货物组成";
  if (templateReworkSiVgmCompleted.has(row.invoice)) return "template rework final approved/completed";
  if (cargoSwapSiVgmCompleted.has(row.invoice)) return "cargo swap版本已完成";
  if (siVgmDraftPending.has(row.invoice)) return "SI草稿待核对/用户确认，未最终完成";
  if (replacementDetailsReceived.has(row.invoice)) return "新明细已收到，需更新SI并重发货代";
  if (cancellationCompleted.has(row.invoice)) return "已取消";
  if (cancellationPending.has(row.invoice)) return "取消中";
  if (shortShipmentPending.has(row.invoice)) return "少出异常，需更新SI并重发货代";
  return cutoffReminder("SI", row.vgm_cutoff || row.source_vgm_cutoff, done(row.si));
}

function vgmReminder(row) {
  if (rar2FinalCompleted.has(row.invoice)) return pending.includes("TDHLCC26333 | SI VGM red fill format corrected final placed in Output") && row.invoice === "TDHLCC26333" ? "red-fill-format corrected final completed" : "RAR2 final completed";
  if (newShippingFileReceived.has(row.invoice)) return "等待箱封号/单据调度判断是否需更新VGM";
  if (shippingFileReceivedPaused.has(row.invoice)) return "已收发货明细，但用户要求暂停制作";
  if (amcorFirstUseBlocker.has(row.invoice)) return "Amcor首用模板和箱封/tare来源待确认，暂不制作VGM";
  if (siDraftCheckingRequested.has(row.invoice)) return "VGM source blocked：缺container/seal/tare source";
  if (shippingFileReceived.has(row.invoice)) return "等待箱封号/单据调度判断是否需制作VGM";
  if (documentCreationPaused.has(row.invoice)) return "暂停制作，等明天最终货物组成";
  if (templateReworkSiVgmCompleted.has(row.invoice)) return "template rework final approved/completed";
  if (cargoSwapSiVgmCompleted.has(row.invoice)) return "cargo swap版本已完成";
  if (siVgmDraftPending.has(row.invoice)) return "VGM草稿待核对/用户确认，未最终完成";
  if (replacementDetailsReceived.has(row.invoice)) return "新明细已收到，需按实装重量更新VGM并重发货代";
  if (cancellationCompleted.has(row.invoice)) return "已取消";
  if (cancellationPending.has(row.invoice)) return "取消中";
  if (shortShipmentPending.has(row.invoice)) return "少出异常，需按实装重量更新VGM并重发货代";
  return cutoffReminder("VGM", row.vgm_cutoff || row.source_vgm_cutoff, done(row.vgm_status));
}

function isfReminder(row) {
  const etdText = row.etd ? `ETD ${formatDateTime(row.etd) || formatDate(row.etd)}` : "无ETD";
  if (rar2FinalCompleted.has(row.invoice)) return `等待ISF文件/单据调度判断；${etdText}`;
  if (newShippingFileReceived.has(row.invoice)) return `等待ISF文件/单据调度判断；${etdText}`;
  if (shippingFileReceivedPaused.has(row.invoice)) return `暂停制作；${etdText}`;
  if (amcorFirstUseBlocker.has(row.invoice)) return `等待ISF文件/单据调度判断；${etdText}`;
  if (siDraftCheckingRequested.has(row.invoice)) return `ISF source blocked：缺HBL/House SCAC；${etdText}`;
  if (shippingFileReceived.has(row.invoice)) return `等待ISF文件/单据调度判断；${etdText}`;
  if (cancellationCompleted.has(row.invoice)) return "已取消";
  if (cancellationPending.has(row.invoice)) return "取消中";
  if (documentCreationPaused.has(row.invoice)) return "暂停制作，等明天最终货物组成";
  if (done(row.isf)) return "已完成";
  const hours = hoursUntil(row.etd);
  if (hours === null) return "无ETD，无法提醒ISF";
  if (hours < 0) return `${etdText} 已过，确认ISF`;
  if (hours <= 24) return `${etdText} 前24小时内，提交/确认ISF`;
  return `${etdText} 前24小时提醒ISF`;
}

function sameCalendarDate(value, reference = new Date()) {
  const d = toDate(value);
  if (!d) return false;
  return d.getFullYear() === reference.getFullYear()
    && d.getMonth() === reference.getMonth()
    && d.getDate() === reference.getDate();
}

function blOriginalReminder(row) {
  if (cancellationCompleted.has(row.invoice)) return "已取消";
  if (cancellationPending.has(row.invoice)) return "取消中";
  if (/Surrendered BL received and placed in Input|Surrender BL已收到并放入Input/i.test(`${row.submit_docs || ""} ${row.remarks || ""}`)) return "已收到";
  if (surrenderedBlReceivedByEmail.has(row.invoice)) return "Surrendered BL received by email; attachment pending placement";
  if (blOriginalUnresolved.has(row.invoice)) return "BL original/surrendered BL unresolved";
  if (!row.etd) return "无ETD，无法提醒BL正本";
  if (sameCalendarDate(row.etd)) return "ETD当天，提醒货代发送BL正本";
  const hours = hoursUntil(row.etd);
  if (hours !== null && hours < 0) return "ETD已过，确认BL正本";
  return "待ETD日提醒BL正本";
}

function canceledActionStatus(row) {
  if (cancellationCompleted.has(row.invoice)) return "not applicable - canceled";
  if (cancellationPending.has(row.invoice)) return "not applicable - cancellation pending";
  return null;
}

function actionEvidenceText(row) {
  return `${row.remarks || ""} ${row.details_status || ""} ${row.submit_docs || ""}`;
}

function textHas(row, pattern) {
  return pattern.test(actionEvidenceText(row));
}

function siForwarderAction(row) {
  const canceled = canceledActionStatus(row);
  if (canceled) return canceled;
  if (ciplSiVgmSentToForwarder.has(row.invoice)) return "sent";
  if (textHas(row, /(?:SI|SI\/VGM|SI\+VGM)\s*(?:has been\s*)?sent to forwarder/i)) return "sent";
  return "not confirmed";
}

function vgmForwarderAction(row) {
  const canceled = canceledActionStatus(row);
  if (canceled) return canceled;
  if (siVgmSentToForwarder.has(row.invoice) || ciplSiVgmSentToForwarder.has(row.invoice)) return "sent";
  if (textHas(row, /VGM.*sent to forwarder/i)) return "sent";
  return "not confirmed";
}

function ciplTruckCustomsAction(row) {
  const canceled = canceledActionStatus(row);
  if (canceled) return canceled;
  if (ciplTruckCustomsSent.has(row.invoice)) return "sent";
  if (textHas(row, /CIPL.*(truck|customs)/i)) return "sent";
  return "not confirmed";
}

function ciplWarehouseAction(row) {
  const canceled = canceledActionStatus(row);
  if (canceled) return canceled;
  if (textHas(row, /CIPL.*BC.*warehouse|CIPL\+BC.*warehouse/i)) return "sent";
  return "not confirmed";
}

function ciplTaggingAction(row) {
  const canceled = canceledActionStatus(row);
  if (canceled) return canceled;
  if (textHas(row, /CIPL.*(SM|shipping mark|tagging)/i)) return "sent";
  return "not confirmed";
}

function ciplDetailsKingdeeAction(row) {
  const canceled = canceledActionStatus(row);
  if (canceled) return canceled;
  if (textHas(row, /CIPL.*(details|shipping details).*(Kingdee|Yang Shunjie)|CIPL.*Yang Shunjie/i)) return "sent";
  return "not confirmed";
}

function containerSealGroupAction(row) {
  const canceled = canceledActionStatus(row);
  if (canceled) return canceled;
  if (containerSealGroupSent(row)) return "sent";
  if (containerSealAvailable(row)) return "not sent";
  return "not applicable - waiting container/seal";
}

function salespersonPackageAction(row) {
  const canceled = canceledActionStatus(row);
  if (canceled) return canceled;
  if (done(row.send_sales)) return "sent";
  return "not confirmed";
}

function draftBlConfirmedAction(row) {
  const canceled = canceledActionStatus(row);
  if (canceled) return canceled;
  if (draftBlConfirmedByEmail.has(row.invoice)) return "confirmed to forwarder";
  if (textHas(row, /Draft B\/L confirmed/i)) return "confirmed to forwarder";
  return "not confirmed";
}

function blOriginalReceivedAction(row) {
  const canceled = canceledActionStatus(row);
  if (canceled) return canceled;
  if (/Surrendered BL received and placed in Input|Surrender BL已收到并放入Input/i.test(`${row.submit_docs || ""} ${row.remarks || ""}`)) return "received/input placed";
  if (surrenderedBlReceivedByEmail.has(row.invoice)) return "received by email; input placement not confirmed";
  if (blOriginalUnresolved.has(row.invoice)) return "unresolved";
  if (done(row.submit_docs)) return "received/closed";
  return "not confirmed";
}

function actionClosureNotes(row) {
  const notes = [];
  if (siForwarderAction(row) === "not confirmed") notes.push("SI forwarder not confirmed");
  if (vgmForwarderAction(row) === "not confirmed") notes.push("VGM forwarder not confirmed");
  if (containerSealGroupAction(row) === "not sent") notes.push("container-seal group not sent");
  if (blOriginalReceivedAction(row).includes("input placement not confirmed")) notes.push("B/L attachment placement pending");
  if (blOriginalReceivedAction(row) === "unresolved") notes.push("B/L original/surrendered unresolved");
  return notes.join("; ");
}

function currentStep(row) {
  if (shippingFileReceivedPaused.has(row.invoice)) return "暂停制作";
  if (amcorFirstUseBlocker.has(row.invoice)) return "Amcor首用确认";
  if (cancellationCompleted.has(row.invoice)) return "已取消";
  if (cancellationPending.has(row.invoice)) return "取消跟进";
  if (rar2FinalCompleted.has(row.invoice)) return "RAR2 CIPL/SI/VGM完成";
  if (newShippingFileReceived.has(row.invoice)) return "新发货文件到位";
  if (siDraftCheckingRequested.has(row.invoice)) return pending.includes("TDHLCC26052 | SI rework draft sent to checking") ? "SI返工稿核对 / CIPL VGM ISF来源阻塞" : pending.includes("TDHLCC26052 | SI draft returned for template rework") ? "SI返工 / CIPL VGM ISF来源阻塞" : "SI草稿核对 / CIPL VGM ISF来源阻塞";
  if (shippingFileReceived.has(row.invoice)) return "发货文件到位";
  if (documentCreationPaused.has(row.invoice)) return "暂停：等最终货物组成";
  if (templateReworkSiVgmCompleted.has(row.invoice)) return "互换后CIPL/ISF复核";
  if (cargoSwapSiVgmCompleted.has(row.invoice)) return "互换后CIPL/ISF复核";
  if (siVgmDraftPending.has(row.invoice)) return "异常处理：SI/VGM草稿核对";
  if (replacementDetailsReceived.has(row.invoice)) return "异常处理：新明细改单";
  if (shortShipmentPending.has(row.invoice)) return "异常处理：少出改单";
  if (row.bc_status !== "已放") return "1 接收并分析BC";
  if (!row.cargo_ready) return "2 询问货好日期";
  if (truckStatus(row) !== "已联系") return "3 联系拖车";
  if (!completedDetails.has(row.invoice) && !incompleteDetails.has(row.invoice)) return "4 问发货明细";
  if (!["已完成", "等箱封号", "已取消", "取消中"].includes(containerSealGroupReminder(row))) return "4A 发箱封号群";
  if (ciplReminder(row) !== "已完成") return "5 CIPL";
  if (vgmReminder(row) !== "已完成") return "7 VGM";
  const blOriginal = blOriginalReminder(row);
  if (blOriginal.includes("ETD当天") || blOriginal.includes("ETD已过")) return "9 BL正本";
  if (isfReminder(row) !== "已完成") return "8 ISF";
  if (!done(row.send_sales)) return "10 装后发业务员资料";
  if (!done(row.co)) return "11 原产地证";
  return "完成/持续跟进";
}

function nextAction(row) {
  if (shippingFileReceivedPaused.has(row.invoice)) return `${row.invoice}发货明细已放入Input，但用户要求先别做文件；等待用户确认单据流程调试完成后再解除暂停`;
  if (amcorFirstUseBlocker.has(row.invoice)) return `${row.invoice}发货文件已放入Input；Amcor临时模板需first-use verification，且需确认final price/LME basis与container/seal/tare来源后再制作`;
  if (cancellationCompleted.has(row.invoice)) return "Booking已取消完成；仅保留取消费USD125/20GP记录；反馈Workflow Creation移动到根目录Archive";
  if (cancellationRequestSent.has(row.invoice)) return `${truckCancellationCompleted.has(row.invoice) ? "拖车取消已由CIMC确认完成；" : ""}取消订舱邮件已发送；等待货代确认 cancellation completed 以及是否有 cancellation fee。确认完成前不归档、不提醒装货/SI/VGM/CIPL/ISF`;
  if (cancellationPending.has(row.invoice)) return "等待Olivia/货代回复 cancellation completed 或正式取消确认；确认后反馈Workflow Creation移动到根目录Archive";
  if (loadingRecalcPending.has(row.invoice)) return `${row.invoice}等待Elaine明天核算装货日期；暂不订车；如VGM cut off前仍无完整明细，需业务员提供预估件数、净重、毛重`;
  if (loadingReadyJul3.has(row.invoice) && truckStatus(row) !== "已联系") return `${row.invoice}业务员回复可2026-07-03装货；按完整流程先确认拖车微信群是否有车，再发订车邮件`;
  if (surrenderedBlPlacedInInput.has(row.invoice)) return "Surrendered BL/提单正本已落位Input；停止BL正本未落位提醒，下一步跟进原产地证CO";
  if (surrenderedBlReceivedByEmail.has(row.invoice)) return "邮件证据显示 surrendered BL 已收到；检查附件是否已落位到本票 Input，并按提单正本/草稿命名规则命名";
  if (blOriginalUnresolved.has(row.invoice)) return "邮件处理仅找到 Draft B/L 证据，未找到 original/surrendered BL；继续催货代或等待新证据";
  if (rar2FinalCompleted.has(row.invoice) && pending.includes("TDHLCC26333 | CIPL LME-MJP corrected final placed in Output") && row.invoice === "TDHLCC26333") {
    return "TDHLCC26333 CIPL已替换为LME-MJP corrected final；SI/VGM保持red-fill-format corrected final；后续等待ISF文件或ETD日BL正本提醒";
  }
  if (rar2FinalCompleted.has(row.invoice) && pending.includes("TDHLCC26333 | SI VGM red fill format corrected final placed in Output") && row.invoice === "TDHLCC26333") {
    return "TDHLCC26333 CIPL保持RAR2 final；SI/VGM已替换为red-fill-format corrected final并放入正式Output；旧SI/VGM已归档；后续等待ISF文件或ETD日BL正本提醒";
  }
  if (rar2FinalCompleted.has(row.invoice)) return pending.includes("TDHLCC26333 | Template-compliant CIPL final restored to Output")
    ? "TDHLCC26333 RAR2新来源CIPL/SI/VGM已完成并放入正式Output；红色填充确认为Prosvic模板原有格式，清红稿暂停不用；后续等待ISF文件或ETD日BL正本提醒"
    : "TDHLCC26333 RAR2新来源CIPL/SI/VGM已完成并放入正式Output；旧CIPL/VGM已归档；旧116 cases来源草稿停用；后续等待ISF文件或ETD日BL正本提醒";
  if (newShippingFileReceived.has(row.invoice)) return "TDHLCC26333新发货文件已放入Input；通过单据调度安排后续CIPL/SI，VGM是否更新需看箱封号/最终重量，正式Output前必须走核对";
  if (siDraftCheckingRequested.has(row.invoice)) return pending.includes("TDHLCC26052 | SI rework draft sent to checking") ? "TDHLCC26052 SI返工稿已出并送单据核对1；通过后仍需用户确认才可放正式Output/外发；CIPL缺final price/LME/amount authority，VGM缺container/seal/tare source，ISF缺HBL/House SCAC" : pending.includes("TDHLCC26052 | SI draft returned for template rework") ? "TDHLCC26052 SI核对结果为需要返工：模板打印区域/pageSetup不合规，已派制作1修正；CIPL缺final price/LME/amount authority，VGM缺container/seal/tare source，ISF缺HBL/House SCAC" : "TDHLCC26052 SI草稿已出并送单据核对1；CIPL缺final price/LME/amount authority，VGM缺container/seal/tare source，ISF缺HBL/House SCAC，等待核对回传和来源确认";
  if (shippingFileReceived.has(row.invoice)) return `${row.invoice}发货文件已放入Input；通过单据调度安排后续CIPL/SI，VGM是否制作需看箱封号/最终重量，正式Output前必须走核对`;
  if (documentCreationPaused.has(row.invoice)) return "暂停TDHLCC26333单据制作；等待明天业务员确认最终货物组成/发货明细，不要按旧84 cases或原329货物口径制作/覆盖Output";
  if (templateReworkSiVgmCompleted.has(row.invoice)) return "SI/VGM template rework final已完成并放入正式Output；旧自制SI/VGM已归档；CIPL/ISF未触碰，后续仅在用户要求时单独复核/更新";
  if (cargoSwapSiVgmCompleted.has(row.invoice)) return "SI/VGM cargo swap版本已完成并放入最终Output；CIPL/ISF仍需后续单独复核/更新（如用户要求）";
  if (siVgmDraftPending.has(row.invoice)) return "SI/VGM cargo swap 草稿已生成，箱数口径已确认：26329为116 cases、26333为84 cases；等待单据核对/用户确认和最终Output，未最终完成，不能重发货代；仍需确认BC与ISF船名/ETD冲突";
  if (replacementDetailsReceived.has(row.invoice)) return "单据制作按新明细紧急改单：本票已换TDHLCC26333货，合计116 CASES / Gross 103638.40；3点截单前优先完成并重发SI/VGM，随后同步修正CIPL/ISF等下游单据";
  if (shortShipmentPending.has(row.invoice)) return "紧急确认最终少出数量、甩货箱号、5柜实装箱数及每柜毛重；按最终实装更新SI/VGM并重发货代，CIPL/ISF等下游单据随后同步核对修正";
  if (row.bc_status !== "已放") return "问用户要BC，并询问当天是否有新的shipment下BC";
  if (!row.cargo_ready) return "询问业务员货好日期";
  if (truckStatus(row) !== "已联系") return truckAction(row);
  if (incompleteDetails.has(row.invoice)) return "核对发货明细净重与发货单net weight，核对后再做单据";
  if (!completedDetails.has(row.invoice) && !askedDetails.has(row.invoice)) return "问业务员要发货明细";
  const containerSealGroup = containerSealGroupReminder(row);
  if (!["已完成", "等箱封号", "已取消", "取消中"].includes(containerSealGroup)) return containerSealGroup;
  const cipl = ciplReminder(row);
  if (cipl === "等待发货明细回复") return cipl;
  if (cipl !== "已完成" && cipl !== "等待发货明细回复") return cipl;
  const vgm = vgmReminder(row);
  if (vgm.includes("立即处理") || vgm.includes("已过期")) return vgm;
  const blOriginal = blOriginalReminder(row);
  if (blOriginal.includes("ETD当天") || blOriginal.includes("ETD已过")) return blOriginal;
  const isf = isfReminder(row);
  if (isf.includes("24小时内") || isf.includes("ETD已过")) return isf;
  return [vgm, isf, blOriginal].filter((v) => !v.startsWith("无")).join("；") || "持续跟进";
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
  "SI cut off date&time",
  "VGM cut off date&time",
  "deadline for CY empty container",
  "货好时间",
  "建议装货日",
  "装货时间",
  "备注",
  "BC文件",
  "数据来源/提示",
  "货好确认",
  "联系拖车",
  "发货明细状态",
  "箱封号群提醒",
  "CIPL提醒",
  "SI提醒",
  "VGM提醒",
  "ISF提醒",
  "BL正本提醒",
  "装后发业务员资料",
  "原产地证",
  "FOB当前步骤",
  "下一步动作",
  "今日提醒",
  "Action: SI to forwarder",
  "Action: VGM to forwarder",
  "Action: CIPL truck/customs",
  "Action: CIPL+BC warehouse",
  "Action: CIPL+SM tagging",
  "Action: CIPL+details Kingdee",
  "Action: container-seal group",
  "Action: salesperson package",
  "Action: Draft BL confirmed",
  "Action: BL original/surrendered received",
  "Action closure notes",
];

monitor.getRange("A1:AR1").values = [headers];
monitor.getRange("A1:AR1").format = {
  fill: colors.teal,
  font: { bold: true, color: colors.white },
  wrapText: true,
  borders: { preset: "all", style: "thin", color: "#0B5F59" },
};

const values = dataRows.map((row) => [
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
  excelDate(row.si_cutoff),
  excelDate(row.vgm_cutoff || row.source_vgm_cutoff),
  excelDate(row.cy_empty_deadline),
  excelDate(row.cargo_ready),
  null,
  excelDate(row.loading),
  row.remarks || "",
  row.bc_file || "",
  row.parse_note || "",
  row.cargo_ready ? "已确认" : "待询问业务员",
  truckStatus(row),
  detailsStatus(row),
  containerSealGroupReminder(row),
  ciplReminder(row),
  siReminder(row),
  vgmReminder(row),
  isfReminder(row),
  blOriginalReminder(row),
  cancellationCompleted.has(row.invoice) ? "已取消" : cancellationPending.has(row.invoice) ? "取消中" : done(row.send_sales) ? "已发送" : "待发送",
  cancellationCompleted.has(row.invoice) ? "已取消" : cancellationPending.has(row.invoice) ? "取消中" : done(row.co) ? "已完成" : "待制作",
  currentStep(row),
  nextAction(row),
  null,
  siForwarderAction(row),
  vgmForwarderAction(row),
  ciplTruckCustomsAction(row),
  ciplWarehouseAction(row),
  ciplTaggingAction(row),
  ciplDetailsKingdeeAction(row),
  containerSealGroupAction(row),
  salespersonPackageAction(row),
  draftBlConfirmedAction(row),
  blOriginalReceivedAction(row),
  actionClosureNotes(row),
]);

const lastRow = values.length + 1;
monitor.getRangeByIndexes(1, 0, values.length, headers.length).values = values;
monitor.getRange(`A2:A${lastRow}`).formulas = dataRows.map((_, idx) => {
  const r = idx + 2;
  return [`=COUNTIF($B$2:$B$${lastRow},B${r})`];
});
monitor.getRange(`C2:C${lastRow}`).formulas = dataRows.map((_, idx) => [customerFormula(idx + 2)]);
monitor.getRange(`O2:O${lastRow}`).formulas = dataRows.map((_, idx) => {
  const r = idx + 2;
  return [`=IF(AND(J${r}<>"",L${r}<>"",INT(J${r})=INT(L${r})),J${r},"")`];
});
monitor.getRange(`AG2:AG${lastRow}`).formulas = dataRows.map((_, idx) => {
  const r = idx + 2;
  return [`=IF(OR(U${r}="取消中",U${r}="已取消"),AF${r},TEXTJOIN("；",TRUE,IF(D${r}<>"已放","问用户要BC/是否有新shipment下BC",""),IF(N${r}="","问业务员货好日期",""),IF(U${r}<>"已联系",U${r},""),IF(AND(W${r}<>"已完成",W${r}<>"等箱封号",W${r}<>"已取消",W${r}<>"取消中"),W${r},""),IF(X${r}<>"已完成",X${r},""),IF(Y${r}<>"已完成",Y${r},""),IF(Z${r}<>"已完成",Z${r},""),IF(AA${r}<>"已完成",AA${r},""),IF(OR(ISNUMBER(SEARCH("ETD当天",AB${r})),ISNUMBER(SEARCH("ETD已过",AB${r}))),AB${r},"")))`];
});

monitor.getRange(`A1:AR${lastRow}`).format.borders = { preset: "all", style: "thin", color: colors.border };
monitor.getRange(`A2:AR${lastRow}`).format.wrapText = true;
monitor.getRange(`H2:H${lastRow}`).setNumberFormat("yyyy-mm-dd");
monitor.getRange(`J2:M${lastRow}`).setNumberFormat("yyyy-mm-dd hh:mm");
monitor.getRange(`N2:P${lastRow}`).setNumberFormat("yyyy-mm-dd hh:mm");
for (const col of ["A", "C", "D"]) monitor.getRange(`${col}:${col}`).format.columnWidth = 10;
monitor.getRange("B:B").format.columnWidth = 15;
monitor.getRange("E:F").format.columnWidth = 17;
monitor.getRange("G:G").format.columnWidth = 14;
monitor.getRange("H:H").format.columnWidth = 12;
monitor.getRange("I:I").format.columnWidth = 24;
monitor.getRange("J:M").format.columnWidth = 20;
monitor.getRange("N:P").format.columnWidth = 16;
monitor.getRange("Q:Q").format.columnWidth = 34;
monitor.getRange("R:S").format.columnWidth = 42;
monitor.getRange("T:AR").format.columnWidth = 18;
monitor.getRange("AF:AG").format.columnWidth = 48;
monitor.getRange("AH:AR").format.columnWidth = 26;
monitor.freezePanes.freezeRows(1);
monitor.freezePanes.freezeColumns(2);
monitor.showGridLines = false;

for (const [range, text, fill, font] of [
  [`W2:AB${lastRow}`, "立即处理", colors.red, "#B91C1C"],
  [`W2:AB${lastRow}`, "立即发", colors.red, "#B91C1C"],
  [`W2:AB${lastRow}`, "工作日", colors.red, "#B91C1C"],
  [`W2:AB${lastRow}`, "ETD当天", colors.red, "#B91C1C"],
  [`W2:AB${lastRow}`, "已过期", colors.gray, "#4B5563"],
  [`W2:AB${lastRow}`, "ETD已过", colors.gray, "#4B5563"],
  [`W2:AB${lastRow}`, "异常", colors.red, "#B91C1C"],
  [`W2:AB${lastRow}`, "已完成", colors.green, "#166534"],
  [`U2:AG${lastRow}`, "待", colors.amber, "#92400E"],
  [`U2:AG${lastRow}`, "等待", colors.amber, "#92400E"],
  [`U2:AG${lastRow}`, "提醒", colors.amber, "#92400E"],
  [`AH2:AR${lastRow}`, "not confirmed", colors.amber, "#92400E"],
  [`AH2:AR${lastRow}`, "not sent", colors.amber, "#92400E"],
  [`AH2:AR${lastRow}`, "unresolved", colors.red, "#B91C1C"],
  [`AH2:AR${lastRow}`, "needs resend", colors.red, "#B91C1C"],
  [`AH2:AR${lastRow}`, "sent", colors.green, "#166534"],
  [`AG2:AG${lastRow}`, "问用户要BC", colors.amber, "#92400E"],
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
  "SI cut off",
  "VGM cut off",
  "1st RTN",
  "货好",
  "装货",
  "备注",
];
source.getRange("A1:T1").values = [sourceHeaders];
source.getRange("A1:T1").format = { fill: colors.navy, font: { bold: true, color: colors.white }, wrapText: true };
source.getRangeByIndexes(1, 0, dataRows.length, sourceHeaders.length).values = dataRows.map((row) => [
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
  excelDate(row.si_cutoff),
  excelDate(row.vgm_cutoff || row.source_vgm_cutoff),
  excelDate(row.source_first_return || row.first_return),
  excelDate(row.cargo_ready),
  excelDate(row.loading),
  row.remarks || "",
]);
source.getRange(`A1:T${lastRow}`).format.borders = { preset: "all", style: "thin", color: colors.border };
source.getRange(`O2:S${lastRow}`).setNumberFormat("yyyy-mm-dd hh:mm");
source.getRange("A:T").format.columnWidth = 14;
source.getRange("T:T").format.columnWidth = 36;
source.freezePanes.freezeRows(1);
source.showGridLines = false;

workflow.getRange("A1:E1").values = [["步骤", "工作流程", "触发/判断", "对应列", "提醒动作"]];
workflow.getRange("A1:E1").format = { fill: colors.navy, font: { bold: true, color: colors.white }, wrapText: true };
workflow.getRange("A2:E14").values = [
  [1, "接收并分析BC", "没有BC或BC未放", "BC状态", "问用户要BC，并询问当天是否有新的shipment下BC"],
  [2, "询问业务员货好日期", "BC已放但货好时间为空", "货好时间", "询问业务员货好日期"],
  [3, "联系拖车", "必须已有货好时间；普通货代先问微信群是否有车，再发订车邮件；SUN OCEAN有货好时间后直接邮件订车", "联系拖车", "没有货好时间时只提醒问业务员货好时间，不提醒订车"],
  [4, "问发货明细", "没有可用发货明细时不提醒制作单据", "发货明细状态", "先提醒要发货明细；有异常则提醒核对"],
  ["4A", "发箱封号群", "箱封号到位但未记录已发箱封号群", "箱封号群提醒", "立即发箱封号群；不等同于VGM已完成"],
  [5, "CIPL", "有完整发货明细后通知单据制作制作CIPL", "CIPL提醒", "通知单据制作制作CIPL"],
  [6, "SI", "有完整发货明细后通知单据制作制作SI；提醒随VGM cut off；若cut off落周末则前一工作日紧急", "SI提醒 / VGM cut off", "通知单据制作制作SI；无需单独看SI cut off"],
  [7, "VGM", "有箱封号文件后通知单据制作制作VGM；VGM cut off前1天/当天提醒；若cut off落周末则前一工作日紧急", "VGM提醒 / VGM cut off", "制作并提交VGM"],
  [8, "ISF", "有ISF文件后通知单据制作制作ISF；ETD前24小时提醒", "ISF提醒 / ETD", "制作或确认ISF"],
  [9, "BL正本", "ETD当天", "BL正本提醒 / ETD", "提醒货代发送BL正本"],
  [10, "装后发业务员资料", "装货后且三件套齐全", "装后发业务员资料", "发送ISF、CIPL、报关单正本给业务员；VGM不在标准包内"],
  [11, "原产地证", "有提单后", "原产地证", "制作原产地证"],
  ["版本规则", "V1.4", "本次修正动作闭环状态同步，确保箱封号群等外发动作按最新证据写入监控表", "文件名版本", "动作闭环逻辑修正，升版到V1.4"],
];
workflow.getRange("A1:E14").format.borders = { preset: "all", style: "thin", color: colors.border };
workflow.getRange("A:E").format.columnWidth = 28;
workflow.getRange("A1:E14").format.wrapText = true;
workflow.freezePanes.freezeRows(1);
workflow.showGridLines = false;

const errorScan = await wb.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 100 },
  summary: "formula error scan",
});
console.log(errorScan.ndjson);

const exported = await SpreadsheetFile.exportXlsx(wb);
await exported.save(outputPath);
console.log(outputPath);

if (process.env.THAI_DOCS_RENDER_PREVIEW === "1") {
  const preview = await wb.render({ sheetName: "Monitor", range: "A1:AR21", scale: 1, format: "png" });
  await fs.writeFile(previewPath, new Uint8Array(await preview.arrayBuffer()));
  console.log(previewPath);
}
