/* Arabic CRM pipeline — pure business logic, shared by the browser UI and
   the Node test-suite (UMD: works as <script> and as require()). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CrmLogic = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var STAGES = [
    { id: "new", label: "عميل محتمل" },
    { id: "contacted", label: "تم التواصل" },
    { id: "quoted", label: "أُرسل عرض سعر" },
    { id: "negotiating", label: "تفاوض" },
    { id: "won", label: "تم البيع" },
    { id: "lost", label: "خسارة" }
  ];
  var STAGE_IDS = STAGES.map(function (s) { return s.id; });

  function cleanPhone(raw) {
    var digits = String(raw || "")
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/\D/g, "");
    if (digits.indexOf("00") === 0) digits = digits.slice(2);
    if (digits.indexOf("0") === 0) digits = "967" + digits.slice(1);
    if (digits.length === 9) digits = "967" + digits;
    return digits;
  }

  function validateLead(input) {
    var errors = [];
    var name = String((input && input.name) || "").trim();
    if (!name) errors.push("الاسم مطلوب");
    var phone = cleanPhone(input && input.phone);
    if (phone.length < 10 || phone.length > 15) errors.push("رقم الهاتف غير صالح");
    var value = Number(input && input.value);
    if (isNaN(value) || value < 0) errors.push("القيمة المتوقعة غير صالحة");
    var stage = (input && input.stage) || "new";
    if (STAGE_IDS.indexOf(stage) === -1) errors.push("مرحلة غير معروفة");
    return {
      ok: errors.length === 0, errors: errors,
      lead: {
        name: name, company: String((input && input.company) || "").trim(),
        phone: phone, value: Math.round(value * 100) / 100, stage: stage,
        source: String((input && input.source) || "مباشر").trim(),
        nextFollowUp: String((input && input.nextFollowUp) || ""),
        notes: String((input && input.notes) || "").trim()
      }
    };
  }

  function isOverdue(lead, today) {
    if (!lead.nextFollowUp || lead.stage === "won" || lead.stage === "lost") return false;
    return lead.nextFollowUp < today; // ISO yyyy-mm-dd compares lexicographically
  }

  function filterLeads(leads, query, stage) {
    var q = String(query || "").trim().toLowerCase();
    return leads.filter(function (lead) {
      if (stage && stage !== "all" && lead.stage !== stage) return false;
      if (!q) return true;
      return [lead.name, lead.company, lead.phone, lead.source]
        .join(" ").toLowerCase().indexOf(q) !== -1;
    });
  }

  function pipelineStats(leads, today) {
    var byStage = {};
    STAGES.forEach(function (s) { byStage[s.id] = { count: 0, value: 0 }; });
    var overdue = 0;
    leads.forEach(function (lead) {
      if (!byStage[lead.stage]) return;
      byStage[lead.stage].count += 1;
      byStage[lead.stage].value += Number(lead.value) || 0;
      if (isOverdue(lead, today)) overdue += 1;
    });
    var open = leads.filter(function (l) { return l.stage !== "won" && l.stage !== "lost"; });
    var closed = byStage.won.count + byStage.lost.count;
    return {
      total: leads.length, byStage: byStage, overdue: overdue,
      openValue: open.reduce(function (sum, l) { return sum + (Number(l.value) || 0); }, 0),
      wonValue: byStage.won.value,
      conversionRate: closed ? Math.round((byStage.won.count / closed) * 1000) / 10 : 0
    };
  }

  function csvCell(value) {
    var text = String(value == null ? "" : value);
    return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  function toCsv(leads) {
    var label = {};
    STAGES.forEach(function (s) { label[s.id] = s.label; });
    var rows = [["الاسم", "الشركة", "الهاتف", "المرحلة", "القيمة المتوقعة",
                 "المصدر", "المتابعة القادمة", "ملاحظات"]];
    leads.forEach(function (lead) {
      rows.push([lead.name, lead.company, lead.phone, label[lead.stage] || lead.stage,
                 lead.value, lead.source, lead.nextFollowUp, lead.notes]);
    });
    // BOM so Excel opens Arabic correctly instead of mojibake.
    return "﻿" + rows.map(function (r) { return r.map(csvCell).join(","); }).join("\r\n");
  }

  function whatsappLink(lead, template) {
    var text = String(template || "مرحباً {name}، معك فريقنا بخصوص طلبك.")
      .replace("{name}", lead.name);
    return "https://wa.me/" + lead.phone + "?text=" + encodeURIComponent(text);
  }

  return { STAGES: STAGES, cleanPhone: cleanPhone, validateLead: validateLead,
           isOverdue: isOverdue, filterLeads: filterLeads,
           pipelineStats: pipelineStats, toCsv: toCsv, whatsappLink: whatsappLink };
});
