const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logic.js");

const LEADS = [
  { name: "سارة الحداد", company: "صيدلية الشفاء", phone: "967771111111", value: 300, stage: "new", source: "واتساب", nextFollowUp: "2026-12-10", notes: "" },
  { name: "محمد القاضي", company: "مطعم الأصالة", phone: "967772222222", value: 180, stage: "quoted", source: "إحالة", nextFollowUp: "2026-12-20", notes: "يريد قائمة رقمية" },
  { name: "ليلى عمر", company: "", phone: "967773333333", value: 250, stage: "won", source: "مباشر", nextFollowUp: "2026-12-01", notes: "" },
  { name: "خالد ناصر", company: "متجر النور", phone: "967774444444", value: 120, stage: "lost", source: "إعلان", nextFollowUp: "2026-12-01", notes: "" }
];

test("cleanPhone handles Arabic digits and local numbers", () => {
  assert.equal(L.cleanPhone("٠٧٧١٢٣٤٥٦٧"), "967771234567");
  assert.equal(L.cleanPhone("+967 771-234-567"), "967771234567");
  assert.equal(L.cleanPhone("771234567"), "967771234567");
});

test("validateLead accepts a good lead and cleans it", () => {
  const r = L.validateLead({ name: " أحمد ", phone: "0771234567", value: "150.5" });
  assert.equal(r.ok, true);
  assert.equal(r.lead.name, "أحمد");
  assert.equal(r.lead.phone, "967771234567");
  assert.equal(r.lead.stage, "new");
});

test("validateLead rejects missing name, bad phone, negative value, bad stage", () => {
  const r = L.validateLead({ name: "", phone: "12", value: -5, stage: "nope" });
  assert.equal(r.ok, false);
  assert.equal(r.errors.length, 4);
});

test("overdue only for open leads past their follow-up date", () => {
  assert.equal(L.isOverdue(LEADS[0], "2026-12-18"), true);
  assert.equal(L.isOverdue(LEADS[1], "2026-12-18"), false);
  assert.equal(L.isOverdue(LEADS[2], "2026-12-18"), false); // won: closed
});

test("filterLeads searches Arabic text and stage", () => {
  assert.equal(L.filterLeads(LEADS, "صيدلية", "all").length, 1);
  assert.equal(L.filterLeads(LEADS, "", "won")[0].name, "ليلى عمر");
  assert.equal(L.filterLeads(LEADS, "غير موجود", "all").length, 0);
});

test("pipelineStats totals, open value and conversion", () => {
  const s = L.pipelineStats(LEADS, "2026-12-18");
  assert.equal(s.total, 4);
  assert.equal(s.openValue, 480);
  assert.equal(s.wonValue, 250);
  assert.equal(s.conversionRate, 50);
  assert.equal(s.overdue, 1);
  assert.equal(s.byStage.quoted.count, 1);
});

test("toCsv starts with BOM, Arabic headers, quoted commas", () => {
  const csv = L.toCsv([{ ...LEADS[0], notes: "أ, ب" }]);
  assert.equal(csv.charCodeAt(0), 0xfeff);
  assert.match(csv, /الاسم,الشركة,الهاتف/);
  assert.match(csv, /"أ, ب"/);
  assert.match(csv, /عميل محتمل/);
});

test("whatsappLink encodes the Arabic template", () => {
  const link = L.whatsappLink(LEADS[0]);
  assert.ok(link.startsWith("https://wa.me/967771111111?text="));
  assert.ok(decodeURIComponent(link).includes("سارة الحداد"));
});
