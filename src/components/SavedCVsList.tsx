import React, { useState } from "react";
import {
  Database,
  Search,
  Trash2,
  Clock,
  User,
  ChevronLeft,
  AlertCircle,
  FileText,
  BookmarkCheck,
  Sparkles,
  Download
} from "lucide-react";
import { SavedCV } from "../types";

interface SavedCVsListProps {
  savedCvs: SavedCV[];
  activeCvId: string | null;
  onSelectCv: (cv: SavedCV) => void;
  onDeleteCv: (id: string, e: React.MouseEvent) => void;
  onClearAll: () => void;
}

export function SavedCVsList({
  savedCvs,
  activeCvId,
  onSelectCv,
  onDeleteCv,
  onClearAll,
}: SavedCVsListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const handleDownloadOriginalFile = (cv: SavedCV, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid selecting/navigating when clicking download button
    
    // Case 1: original file content is stored directly as base64
    if (cv.originalFileBase64 && cv.originalFileMimeType) {
      try {
        const byteCharacters = atob(cv.originalFileBase64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: cv.originalFileMimeType });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = cv.originalFileName || cv.fileName || "السيرة_الذاتية_الأصلية";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return;
      } catch (err) {
        console.error("Failed to download original file from base64:", err);
      }
    }
    
    // Case 2: pasted text is available
    if (cv.pastedText?.trim()) {
      const blob = new Blob([cv.pastedText], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `نص_السيرة_الذاتية_${cv.fileName}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return;
    }

    alert("لم يتم العثور على ملف أصلي مرفوع لهذه السيرة الذاتية.");
  };

  const handleDownloadAnalyzedReport = (cv: SavedCV, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent choosing/activating the CV list item
    
    const analysisResult = cv.result;
    if (!analysisResult) return;

    const trainerName = analysisResult.trainer_name || (() => {
      const match = (analysisResult.profile_summary || "").match(/^الاسم:\s*([^.]+)/);
      return match ? match[1].trim() : "";
    })() || "غير محدد";

    const docTitle = `تقرير التحليل والتقييم المهني للمحاضر - ${trainerName} - ${analysisResult.primary_specialty || "تخصص متميز"}`;

    const domainsHtml = (analysisResult.core_domains || [])
      .map(d => `<span class="domain-badge" style="background-color: #f0fdfa; color: #115e59; border: 1px solid #ccfbf1; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; display: inline-block; margin: 3px;">${d}</span>`)
      .join(" ");

    const educationHtml = (analysisResult.education || [])
      .map(edu => `<li style="margin-bottom: 6px;">${edu}</li>`)
      .join("");

    const experienceHtml = (analysisResult.experience || [])
      .map(exp => `<li style="margin-bottom: 6px;">${exp}</li>`)
      .join("");

    const obtainedHtml = (analysisResult.certifications?.obtained_courses || [])
      .map(cert => `<li style="margin-bottom: 6px;">${cert}</li>`)
      .join("");

    const deliveredHtml = (analysisResult.certifications?.delivered_courses || [])
      .map(cert => `<li style="margin-bottom: 6px;">${cert}</li>`)
      .join("");

    const skillsHtml = (analysisResult.skills || [])
      .map(s => `<span class="domain-badge" style="background-color: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; display: inline-block; margin: 3px;">${s}</span>`)
      .join(" ");

    const languagesHtml = (analysisResult.languages || [])
      .map(lang => `<li style="margin-bottom: 6px;">${lang}</li>`)
      .join("");

    const strengthsHtml = (analysisResult.strength_analysis || [])
      .map(str => `<li style="margin-bottom: 6px;">${str}</li>`)
      .join("");

    const suggestedPathHtml = (analysisResult.suggested_training_path || [])
      .map(path => `<li style="margin-bottom: 6px;">${path}</li>`)
      .join("");

    const programsHtml = (analysisResult.recommended_training_programs || [])
      .map(prog => `
        <div style="background-color: #ffffff; border: 1px solid #e2e8f0; padding: 15px; margin-bottom: 12px; border-radius: 6px; text-align: right; direction: rtl;">
          <h3 style="color: #0d9488; margin-top: 0; margin-bottom: 8px; font-size: 16px;">
            ${prog.program_name} 
            <span style="font-size: 11px; font-weight: normal; background-color: #f0fdf4; color: #166534; padding: 2px 6px; border-radius: 3px; margin-right: 10px; display: inline-block;">
              نسبة الملاءمة: ${prog.match_percentage}%
            </span>
          </h3>
          <p style="margin: 5px 0; font-size: 13px; color: #475569;"><strong>الوصف والمحاور:</strong> ${prog.description}</p>
          <p style="margin: 5px 0; font-size: 13px; color: #475569;"><strong>مسوّغات الترشيح:</strong> ${prog.reason}</p>
          <p style="margin: 5px 0; font-size: 12px; color: #64748b;"><strong>مستوى البرنامج المستهدف:</strong> ${prog.target_level}</p>
        </div>
      `).join("");

    const htmlContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>${docTitle}</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif, 'Arial';
            direction: rtl;
            text-align: right;
            line-height: 1.6;
            color: #1e293b;
            background-color: #ffffff;
            margin: 40px;
          }
          .title-area {
            text-align: center;
            border-bottom: 3px double #0d9488;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .title-area h1 {
            color: #0d9488;
            font-size: 24px;
            margin: 0 0 10px 0;
          }
          .title-area p {
            color: #64748b;
            font-size: 14px;
            margin: 0;
          }
          h2 {
            color: #1e293b;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 6px;
            font-size: 18px;
            margin-top: 30px;
            margin-bottom: 15px;
          }
          .card {
            background-color: #f8fafc;
            border-right: 5px solid #0d9488;
            padding: 15px;
            margin-bottom: 20px;
            border-radius: 4px;
          }
          .info-grid {
            margin-top: 15px;
            margin-bottom: 15px;
          }
          .info-box {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            padding: 15px;
            border-radius: 6px;
            margin-bottom: 15px;
          }
          ul {
            margin: 5px 0 15px 0;
            padding-right: 25px;
          }
          li {
            margin-bottom: 6px;
          }
          .footer-note {
            text-align: center;
            font-size: 11px;
            color: #94a3b8;
            margin-top: 50px;
            border-top: 1px solid #e2e8f0;
            padding-top: 10px;
          }
        </style>
      </head>
      <body>
        <div class="title-area">
          <h1>بوابة تقييم وفحص ملفات المحاضرين الذكية</h1>
          <p>تقرير معتمد ومولد تلقائيًا بواسطة منصة تحليل السير الذاتية بالذكاء الاصطناعي</p>
          <div style="font-size: 14px; font-weight: bold; color: #0d9488; margin-top: 15px; border: 1px dashed #0d9488; padding: 10px; display: inline-block; border-radius: 4px; background-color: #f0fdfa;">
            اسم صاحب السيرة الذاتية: ${trainerName}
          </div>
        </div>

        <div class="card">
          <h2 style="margin-top:0; border-bottom:none; color:#0d9488;">الملخص المهني والبطاقة الشخصية</h2>
          <p><strong>اسم المحاضر:</strong> ${trainerName}</p>
          <p><strong>التخصص العام:</strong> ${analysisResult.primary_specialty}</p>
          <p><strong>التخصص المساند / الفرعي:</strong> ${analysisResult.secondary_specialty || "غير محدد"}</p>
          <p><strong>مستوى الخبرة:</strong> ${analysisResult.experience_level}</p>
          <p><strong>المجالات والتخصصات النشطة:</strong></p>
          <div style="margin-bottom: 10px;">${domainsHtml}</div>
          <p><strong>النبذة المهنية المتكاملة للمدرب:</strong></p>
          <blockquote style="background-color: #ffffff; border-right: 4px solid #10b981; padding: 10px 15px; margin: 10px 0; font-style: italic; color: #334155;">
            "${(() => {
              const name = trainerName;
              const summary = analysisResult.profile_summary || "";
              if (name && name !== "غير محدد" && !summary.startsWith("الاسم:") && !summary.startsWith("اسم صاحب") && !summary.includes(name)) {
                return `الاسم: ${name}. ${summary}`;
              }
              return summary;
            })()}"
          </blockquote>
        </div>

        <h2>التعليم والخبرات المهنية</h2>
        <div class="info-grid">
          <div class="info-box">
            <h3 style="margin-top:0; color:#0f172a; font-size:15px; border-bottom: 1px dashed #cbd5e1; padding-bottom: 5px;">الخلفية الأكاديمية والشهادات التعليمية:</h3>
            <ul>${educationHtml || "<li>لا توجد سجلات كافية</li>"}</ul>
          </div>
          <div class="info-box" style="margin-top: 15px;">
            <h3 style="margin-top:0; color:#0f172a; font-size:15px; border-bottom: 1px dashed #cbd5e1; padding-bottom: 5px;">الخبرات المهنية والعملية:</h3>
            <ul>${experienceHtml || "<li>لا توجد سجلات كافية</li>"}</ul>
          </div>
        </div>

        <h2>الشهادات والمشاركات المهنية</h2>
        <div class="info-grid">
          <div class="info-box">
            <h3 style="margin-top:0; color:#0f172a; font-size:15px; border-bottom: 1px dashed #cbd5e1; padding-bottom: 5px;">الشهادات والدورات التدريبية الحاصل عليها (Obtained):</h3>
            <ul>${obtainedHtml || "<li>لا توجد تفاصيل مدرجة</li>"}</ul>
          </div>
          <div class="info-box" style="margin-top: 15px;">
            <h3 style="margin-top:0; color:#0f172a; font-size:15px; border-bottom: 1px dashed #cbd5e1; padding-bottom: 5px;">البرامج وحلقات العمل التي يقوم بتقديمها (Delivered):</h3>
            <ul>${deliveredHtml || "<li>لا توجد تفاصيل مدرجة</li>"}</ul>
          </div>
        </div>

        <h2>المهارات واللغات والقدرات الذاتية</h2>
        <div class="info-box">
          <p><strong>المهارات الفنية والتخصصية:</strong></p>
          <div style="margin-bottom: 15px;">${skillsHtml}</div>
          <p><strong>اللغات المتقنة:</strong></p>
          <ul>${languagesHtml || "<li>العربية والإنجليزية</li>"}</ul>
        </div>

        <h2>نقاط القوة وتحليل الكفاءة المهنية</h2>
        <div class="card" style="border-right-color: #3b82f6;">
          <h3 style="margin-top:0; color:#3b82f6; font-size:15px;">نقاط القوة الرائدة والمزايا الاستراتيجية:</h3>
          <ul>${strengthsHtml || "<li>ملف مهني متكامل ومستقر</li>"}</ul>
        </div>

        <h2>امتداد التطوير والمسار التدريبي الموصى به</h2>
        <div class="card" style="border-right-color: #f59e0b;">
          <h3 style="margin-top:0; color:#f59e0b; font-size:15px;">المسار المقترح لتطوير ومواكبة متطلبات رؤية 2030:</h3>
          <ul>${suggestedPathHtml || "<li>تطوير الحقائب التدريبية المستمرة والتعليم اللامركزي</li>"}</ul>
        </div>

        <h2>البرامج التدريبية الموصى بها والمناهج التعليمية المستخلصة</h2>
        <div style="margin-top: 15px;">
          ${programsHtml || "<p>لا تتوفر برامج مخصصة حالياً.</p>"}
        </div>

        <div class="footer-note">
          <p>تم استخراج هذا الملف وتنسيقه وتجهيزه عبر نظام الفحص الرقمي الذكي للمحاضرين</p>
          <p>تاريخ استخراج التقرير: ${new Date().toLocaleDateString('ar-SA')}</p>
        </div>
      </body>
      </html>
    `;

    // UTF-8 BOM to guarantee proper Arabic rendering
    const blob = new Blob(["\ufeff" + htmlContent], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `تقرير_تحليل_المحاضر_${trainerName || analysisResult.primary_specialty || "الاستشاري"}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Filter saved records on name, specialty, or experience level
  const filteredCvs = savedCvs.filter((cv) => {
    const term = searchTerm.toLowerCase();
    return (
      cv.fileName.toLowerCase().includes(term) ||
      cv.primarySpecialty.toLowerCase().includes(term) ||
      cv.experienceLevel.toLowerCase().includes(term)
    );
  });

  const formatDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString("ar-SA", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoStr;
    }
  };

  // Render level badges with consistent branding colors
  const getLevelColor = (level: string) => {
    if (level.includes("خبير")) return "bg-emerald-50 text-emerald-700 border-emerald-100";
    if (level.includes("متوسط")) return "bg-teal-50 text-teal-700 border-teal-100";
    return "bg-sky-50 text-sky-700 border-sky-100";
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4" id="saved-cvs-archive-widget">
      {/* Header section with database count */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3" id="saved-cvs-header">
        <div className="flex items-center gap-2.5">
          <Database className="w-5 h-5 text-emerald-600" />
          <div>
            <h3 className="font-bold text-slate-800 text-sm">السير الذاتية المخزنة</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">سجل التحليلات المحفوظة على جهازك</p>
          </div>
        </div>
        <span className="bg-emerald-50 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full border border-emerald-100">
          {savedCvs.length} ملفات
        </span>
      </div>

      {savedCvs.length > 0 ? (
        <div className="space-y-3.5" id="saved-cvs-content">
          {/* Search Input */}
          <div className="relative" id="saved-cvs-search">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="البحث بالاسم، التخصص أو مستوى الخبرة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-3 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
              id="saved-cvs-search-input"
            />
          </div>

          {/* List display */}
          <div className="max-h-[600px] overflow-y-auto space-y-2 pr-1" id="saved-cvs-list-scroll">
            {filteredCvs.length > 0 ? (
              filteredCvs.map((cv) => {
                const isActive = cv.id === activeCvId;
                return (
                  <div
                    key={cv.id}
                    onClick={() => onSelectCv(cv)}
                    className={`group w-full text-right p-3 rounded-xl border transition-all duration-200 cursor-pointer flex items-start gap-3 relative overflow-hidden ${
                      isActive
                        ? "border-emerald-500 bg-emerald-50/40 shadow-xs"
                        : "border-slate-100 hover:border-emerald-150 hover:bg-slate-50/50"
                    }`}
                    id={`saved-cv-item-${cv.id}`}
                  >
                    {/* Active accent border */}
                    {isActive && (
                      <div className="absolute top-0 bottom-0 right-0 w-1 bg-emerald-600 animate-pulse" />
                    )}

                    <div className={`p-2 rounded-lg shrink-0 mt-0.5 transition-colors ${
                      isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500 group-hover:bg-emerald-50 group-hover:text-emerald-600"
                    }`}>
                      {isActive ? <BookmarkCheck className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1.5">
                        <h4 className="font-bold text-xs text-slate-800 truncate leading-snug group-hover:text-emerald-900 transition-colors">
                          {cv.fileName}
                        </h4>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                        <span className="text-[10px] text-slate-500 truncate max-w-[140px]" title={cv.primarySpecialty}>
                          {cv.primarySpecialty}
                        </span>
                        <span className="text-slate-300 text-[9px]">•</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded border ${getLevelColor(cv.experienceLevel)} shrink-0 font-medium`}>
                          {cv.experienceLevel}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 mt-2 text-slate-400">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span className="text-[9px]">{formatDate(cv.savedAt)}</span>
                      </div>
                    </div>

                    {/* Action buttons (Download & Delete) */}
                    <div className="flex items-center gap-1.5 self-center shrink-0" id="item-actions-stack">
                      {/* Button 1: Download Original CV */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownloadOriginalFile(cv, e);
                        }}
                        className="p-1.5 text-slate-400 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-all"
                        title="تنزيل ملف السيرة الذاتية الأصلي المرفوع (بدون تعديل)"
                        id={`btn-download-original-${cv.id}`}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>

                      {/* Button 2: Download Analyzed CV */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownloadAnalyzedReport(cv, e);
                        }}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                        title="تصدير تقرير السيرة الذاتية بعد تحليلها (ملف Word)"
                        id={`btn-download-analyzed-${cv.id}`}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      </button>

                      <button
                        onClick={(e) => onDeleteCv(cv.id, e)}
                        className="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                        title="حذف من السجل"
                        id={`btn-delete-${cv.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <ChevronLeft className={`w-3.5 h-3.5 text-slate-300 transition-transform ${
                        isActive ? "text-emerald-500 translate-x-0.5" : "group-hover:text-emerald-500 group-hover:translate-x-0.5"
                      }`} />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-slate-400" id="no-search-results">
                <AlertCircle className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                <p className="text-xs">لا توجد نتائج مطابقة لبحثك.</p>
              </div>
            )}
          </div>

          {/* Clean all button or confirm */}
          <div className="border-t border-slate-100 pt-3" id="saved-cvs-footer">
            {showConfirmClear ? (
              <div className="bg-rose-50/50 rounded-xl p-3 border border-rose-100 space-y-2.5" id="clear-all-confirmation">
                <p className="text-[11px] text-rose-800 font-bold leading-relaxed text-center">
                  ⚠️ هل أنت متأكد من رغبتك في حذف السجل بالكامل؟ (لا يمكن التراجع)
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      onClearAll();
                      setShowConfirmClear(false);
                    }}
                    className="flex-1 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs"
                    id="btn-confirm-clear-all"
                  >
                    تأكيد الحذف النهائي
                  </button>
                  <button
                    onClick={() => setShowConfirmClear(false)}
                    className="flex-1 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-semibold transition-all"
                    id="btn-cancel-clear-all"
                  >
                    تراجع
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowConfirmClear(true)}
                className="w-full text-center py-2 text-xs text-slate-400 hover:text-rose-600 transition-colors font-semibold border border-dashed border-slate-200 hover:border-rose-200 hover:bg-rose-50/25 rounded-xl flex items-center justify-center gap-1.5"
                id="btn-trigger-clear-all"
              >
                <Trash2 className="w-3.5 h-3.5" /> مسح كامل السجل المخزن
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="p-6 text-center text-slate-400 rounded-xl border border-dashed border-slate-100 bg-slate-50/35" id="saved-cvs-empty">
          <Database className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <h4 className="font-bold text-xs text-slate-600">لا توجد سير ذاتية مخزنة بعد</h4>
          <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
            عند رفع سيرة ذاتية وبدء فحصها بنجاح بالذكاء الاصطناعي، سيتم حفظ نتائج التحليل تلقائياً هنا للرجوع إليها مستقبلاً في أي وقت ومن أي متصفح!
          </p>
        </div>
      )}
    </div>
  );
}
