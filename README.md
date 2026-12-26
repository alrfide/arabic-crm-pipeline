# نظام عملاء عربي — Arabic CRM Pipeline

**Live demo:** https://alrfide.github.io/arabic-crm-pipeline/


![cover](docs/cover.png)

> مشروع عرض (showcase) ببيانات تجريبية. افتح `index.html` أو جرّب الديمو الحي على GitHub Pages.

## المشكلة
الأنشطة الصغيرة تدير عملاءها في محادثات واتساب ودفاتر: فرصة بيع تُنسى، متابعة تتأخر، ولا أحد يعرف قيمة الفرص المفتوحة ولا نسبة إغلاق الصفقات، والتصدير إلى Excel يخرّب العربية.

## الحل
CRM عربي RTL كامل في المتصفح بلا خادم وبلا مكتبات:
- **لوحة مراحل (Kanban)**: عميل محتمل ← تم التواصل ← عرض سعر ← تفاوض ← تم البيع/خسارة، مع قيمة كل مرحلة وتقديم/رجوع بضغطة.
- **مؤشرات فورية**: كل العملاء، قيمة الفرص المفتوحة، مبيعات محققة، نسبة الإغلاق، وعدد المتابعات المتأخرة (تُحسب من تاريخ المتابعة وتستثني الصفقات المغلقة).
- **بحث وتصفية** بالاسم/الشركة/الهاتف/المصدر والمرحلة.
- **إضافة وتعديل وحذف** مع تحقق عربي (هاتف بأرقام عربية يُطبّع تلقائياً) وحفظ في `localStorage`.
- **زر واتساب** لكل عميل برسالة عربية جاهزة، و**تصدير CSV بـBOM** يفتح في Excel بالعربية سليمة.
- متجاوب مع الجوال، وواجهة داكنة ذهبية/خضراء.

## أمثلة
افتح `index.html`: خمسة عملاء تجريبيين موزعين على المراحل، واحد متابعته متأخرة يظهر بالأحمر، جرّب «تقديم» و«تصدير CSV» وبحث «صيدلية».

```bash
node --test tests/logic.test.js   # 8 اختبارات لمنطق الأعمال
```

## التقنيات
HTML/CSS/JavaScript خالص · منطق أعمال نقي مفصول (`logic.js` يعمل في المتصفح وNode معاً) · اختبارات `node:test` · RTL كامل · بلا خطوة بناء.

## EN
Arabic RTL CRM for small businesses: six-stage sales pipeline board with per-stage values, live KPIs (open pipeline value, won revenue, close rate, overdue follow-ups), Arabic search/filter, validated lead CRUD persisted in localStorage, one-tap WhatsApp outreach, and BOM CSV export that opens correctly in Excel. Zero dependencies, pure business logic shared between browser and Node tests (8 passing).

بناء: عبد العليم الرفيد — github.com/alrfide

---

## اطلب نظاماً مشابهاً لنشاطك

أبني مواقع وأنظمة عربية RTL للمطاعم والمتاجر والعيادات والمعاهد: صفحة طلب واتساب، منيو QR، حجز مواعيد، لوحة تحكم، أو شات بوت دعم — بتصميم بهوية نشاطك وتسليم سريع.

- واتساب: https://wa.me/967771796368
- ملفي وخدماتي على Contra: https://contra.com/abdulaleem_alrfide_gvhbctkn
