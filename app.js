"use strict";
var L = window.CrmLogic;
var KEY = "arabic-crm-leads-v1";
var SEED = [
  { id: 1, name: "سارة الحداد", company: "صيدلية الشفاء", phone: "967771111111", value: 300, stage: "quoted", source: "واتساب", nextFollowUp: "2026-12-10", notes: "تريد شات بوت للطلبات" },
  { id: 2, name: "محمد القاضي", company: "مطعم الأصالة", phone: "967772222222", value: 180, stage: "negotiating", source: "إحالة", nextFollowUp: "2026-12-20", notes: "قائمة رقمية + طلبات واتساب" },
  { id: 3, name: "ليلى عمر", company: "عيادة النور", phone: "967773333333", value: 250, stage: "won", source: "مباشر", nextFollowUp: "", notes: "تم التسليم" },
  { id: 4, name: "خالد ناصر", company: "متجر النور", phone: "967774444444", value: 450, stage: "new", source: "إعلان", nextFollowUp: "2026-12-19", notes: "متجر إلكتروني" },
  { id: 5, name: "هدى سالم", company: "معهد المستقبل", phone: "967775555555", value: 150, stage: "contacted", source: "لينكدإن", nextFollowUp: "2026-12-21", notes: "نظام طلاب" }
];
var leads;
try { leads = JSON.parse(localStorage.getItem(KEY)) || SEED.slice(); }
catch (e) { leads = SEED.slice(); }
var editingId = null;

function today() { return new Date().toISOString().slice(0, 10); }
function save() { localStorage.setItem(KEY, JSON.stringify(leads)); }
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

var stageFilter = document.getElementById("stageFilter");
var stageSelect = document.getElementById("stageSelect");
L.STAGES.forEach(function (s) {
  stageFilter.insertAdjacentHTML("beforeend", '<option value="' + s.id + '">' + s.label + "</option>");
  stageSelect.insertAdjacentHTML("beforeend", '<option value="' + s.id + '">' + s.label + "</option>");
});

function render() {
  var stats = L.pipelineStats(leads, today());
  document.getElementById("statTotal").textContent = stats.total;
  document.getElementById("statOpen").textContent = "$" + stats.openValue.toLocaleString("en-US");
  document.getElementById("statWon").textContent = "$" + stats.wonValue.toLocaleString("en-US");
  document.getElementById("statConv").textContent = stats.conversionRate + "%";
  document.getElementById("statOverdue").textContent = stats.overdue;

  var visible = L.filterLeads(leads, document.getElementById("search").value, stageFilter.value);
  document.getElementById("board").innerHTML = L.STAGES.map(function (stage) {
    var inStage = visible.filter(function (l) { return l.stage === stage.id; });
    var total = inStage.reduce(function (s, l) { return s + Number(l.value || 0); }, 0);
    var cards = inStage.map(function (lead) {
      var idx = L.STAGES.findIndex(function (s) { return s.id === lead.stage; });
      var overdue = L.isOverdue(lead, today());
      return '<article class="lead"><h3>' + esc(lead.name) + "</h3>" +
        (lead.company ? "<p>" + esc(lead.company) + "</p>" : "") +
        '<p dir="ltr" style="text-align:right">+' + esc(lead.phone) + "</p>" +
        '<p class="value">$' + Number(lead.value).toLocaleString("en-US") + " · " + esc(lead.source) + "</p>" +
        (lead.nextFollowUp ? '<p class="' + (overdue ? "overdue" : "") + '">المتابعة: ' + esc(lead.nextFollowUp) + (overdue ? " (متأخرة)" : "") + "</p>" : "") +
        (lead.notes ? "<p>" + esc(lead.notes) + "</p>" : "") +
        '<div class="row">' +
        '<a href="' + L.whatsappLink(lead) + '" target="_blank" rel="noopener">واتساب</a>' +
        (idx > 0 ? '<button data-move="' + lead.id + ':-1" type="button">رجوع</button>' : "") +
        (idx < L.STAGES.length - 1 ? '<button data-move="' + lead.id + ':1" type="button">تقديم ←</button>' : "") +
        '<button data-edit="' + lead.id + '" type="button">تعديل</button>' +
        '<button data-del="' + lead.id + '" type="button">حذف</button></div></article>';
    }).join("");
    return '<section class="column"><h2>' + stage.label + " (" + inStage.length + ')</h2>' +
      '<div class="coltotal">$' + total.toLocaleString("en-US") + "</div>" + (cards || "<p>لا عملاء هنا</p>") + "</section>";
  }).join("");
}

document.getElementById("board").addEventListener("click", function (event) {
  var move = event.target.getAttribute("data-move");
  var edit = event.target.getAttribute("data-edit");
  var del = event.target.getAttribute("data-del");
  if (move) {
    var parts = move.split(":");
    var lead = leads.find(function (l) { return l.id === Number(parts[0]); });
    var idx = L.STAGES.findIndex(function (s) { return s.id === lead.stage; });
    lead.stage = L.STAGES[Math.min(L.STAGES.length - 1, Math.max(0, idx + Number(parts[1])))].id;
    save(); render();
  }
  if (del && confirm("حذف هذا العميل؟")) {
    leads = leads.filter(function (l) { return l.id !== Number(del); });
    save(); render();
  }
  if (edit) openDialog(leads.find(function (l) { return l.id === Number(edit); }));
});

var dialog = document.getElementById("leadDialog");
var form = document.getElementById("leadForm");
function openDialog(lead) {
  editingId = lead ? lead.id : null;
  document.getElementById("dialogTitle").textContent = lead ? "تعديل عميل" : "عميل جديد";
  ["name", "company", "phone", "value", "stage", "source", "nextFollowUp", "notes"]
    .forEach(function (f) { form.elements[f].value = lead ? (lead[f] == null ? "" : lead[f]) : (f === "value" ? 0 : f === "stage" ? "new" : ""); });
  document.getElementById("formError").textContent = "";
  dialog.showModal();
}
document.getElementById("addBtn").addEventListener("click", function () { openDialog(null); });
document.getElementById("cancelBtn").addEventListener("click", function () { dialog.close(); });
form.addEventListener("submit", function (event) {
  event.preventDefault();
  var data = {};
  ["name", "company", "phone", "value", "stage", "source", "nextFollowUp", "notes"]
    .forEach(function (f) { data[f] = form.elements[f].value; });
  var result = L.validateLead(data);
  if (!result.ok) {
    document.getElementById("formError").textContent = result.errors.join(" · ");
    return;
  }
  if (editingId) {
    var lead = leads.find(function (l) { return l.id === editingId; });
    Object.assign(lead, result.lead);
  } else {
    result.lead.id = Date.now();
    leads.unshift(result.lead);
  }
  save(); render(); dialog.close();
});
document.getElementById("search").addEventListener("input", render);
stageFilter.addEventListener("change", render);
document.getElementById("exportBtn").addEventListener("click", function () {
  var blob = new Blob([L.toCsv(leads)], { type: "text/csv;charset=utf-8" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "عملاء-crm.csv";
  a.click();
  URL.revokeObjectURL(a.href);
});
render();
