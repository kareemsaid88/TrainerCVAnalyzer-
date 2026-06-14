import React, { useState } from "react";
import {
  Award,
  Sparkles,
  Loader2,
  AlertCircle,
  TrendingUp,
  Sliders,
  CheckCircle2,
  HelpCircle,
  Gauge,
  HelpCircle as QuestionIcon,
  ChevronLeft,
  BookOpen,
  ArrowRightLeft,
  ShieldCheck,
  Target
} from "lucide-react";
import { CustomProgramAnalysisResult } from "../types";

interface CustomProgramEvaluationProps {
  cvText: string;
  athleteName: string; // Instructor/Trainer name for custom report greeting
  onClose?: () => void;
}

export function CustomProgramEvaluation({ cvText, athleteName, onClose }: CustomProgramEvaluationProps) {
  const [programName, setProgramName] = useState("");
  const [programTopics, setProgramTopics] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CustomProgramAnalysisResult | null>(null);

  const handleEvaluate = async () => {
    if (!cvText) {
      setError("يُرجى أولاً رفع أو لصق ملف السيرة الذاتية ليتسنى للذكاء الاصطناعي مواءمة مادتك التدريبية معها وبدء التقييم.");
      return;
    }
    if (!programName.trim()) {
      setError("يُرجى كتابة أو لصق اسم البرنامج التدريبي أولاً.");
      return;
    }
    if (!programTopics.trim()) {
      setError("يُرجى توفير وكتابة المحاور الفنية الخاصة بالبرنامج التدريبي.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/analyze-custom-program", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cvText,
          programName: programName.trim(),
          programTopics: programTopics.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("فشلت عملية المواءمة، يرجى المحاولة بشكل آخر.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err?.message || "حدث خطأ غير متوقع أثناء التقييم الفني للمحاور والبرنامج.");
    } finally {
      setLoading(false);
    }
  };

  const getScoreBg = (score: number) => {
    if (score >= 90) return "bg-emerald-55 text-emerald-800 border-emerald-300";
    if (score >= 80) return "bg-teal-55 text-teal-800 border-teal-300";
    return "bg-amber-55 text-amber-800 border-amber-300";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-slate-900/60 backdrop-blur-md" id="custom-program-evaluator-modal-overlay">
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col w-full max-w-6xl max-h-[92vh] animate-fade-in-up" id="custom-program-evaluator-root">
        
        {/* Modal Header */}
        <div className="p-5 md:p-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between" id="modal-header">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-2xl">
              <Sliders className="w-6 h-6 text-emerald-600 animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-850 text-base md:text-lg">تقييم ومواءمة الحقيبة التدريبية المخصصة</h3>
              <p className="text-xs text-slate-500">فحص مدى تطابق المعارف والخبرات مع محاور المادة وتخصيصها بدقة متناهية</p>
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-all"
              title="إغلاق والعودة"
              id="btn-close-modal"
            >
              <svg className="w-6.5 h-6.5 stroke-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 md:p-8 overflow-y-auto space-y-6 flex-1 bg-white text-right" dir="rtl" id="modal-scrollbar-body">
          {/* Informative Header Description */}
          <div className="p-5 bg-emerald-50 border border-emerald-150 rounded-2xl text-[13px] text-slate-700 leading-relaxed flex items-start gap-3.5 shadow-xs">
            <Sliders className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-850 text-sm block mb-1">تخصيص ومواءمة برنامج تدريبي يدوي مخصص:</span>
              هل تملك حقيبة تدريبية أو ملفاً لمادة ترغب بالتحقق من مدى تطابق سيرتك الذاتية لتدريسها؟ الصق اسمها ومحاورها الأساسية بالتفصيل أدناه، وسيقوم الذكاء الاصطناعي بحساب نسبة الجاهزية وإصدار تقرير تفصيلي لتخصيص محاور المادة طبقاً لواقع مهاراتك.
            </div>
          </div>

          {/* Main layout split (Input form on the right, Analysis report on the left) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start" id="custom-program-grid">
            
            {/* INPUT FORM COLUMN (5 COLS) */}
            <div className="xl:col-span-5 space-y-4" id="custom-program-input-form">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-5">
                <h4 className="font-bold text-slate-850 text-[13px] flex items-center gap-2 border-b border-slate-250 pb-3">
                  <Award className="w-5 h-5 text-emerald-600" />
                  <span>تفاصيل حقيبتك التدريبية (البرنامج المستهدف)</span>
                </h4>

                {/* Form Fields - Larger text and fields */}
                <div className="space-y-4" id="form-inputs-group">
                  <div>
                    <label className="text-xs text-slate-600 font-bold block mb-1.5">اسم أو عنوان البرنامج التدريبي:</label>
                    <input
                      type="text"
                      placeholder="مثال: مهارات التواصل التنظيمي المتكامِل..."
                      value={programName}
                      onChange={(e) => setProgramName(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-slate-250 rounded-xl text-sm text-slate-850 placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition-all font-medium"
                      id="custom-program-name-input"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 font-bold block mb-1.5">المحاور الفنية والمحتوى الرئيسي للبرنامج (محور لكل سطر):</label>
                    <textarea
                      placeholder="اكتب أو الصق المحاور الفنية (مثال: مفاهيم الاتصال الإنساني، توجيه فرق العمل)..."
                      value={programTopics}
                      onChange={(e) => setProgramTopics(e.target.value)}
                      rows={8}
                      className="w-full px-4 py-3 bg-white border border-slate-250 rounded-xl text-sm text-slate-850 placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition-all font-medium leading-relaxed"
                      id="custom-program-topics-input"
                    />
                  </div>
                </div>

                {/* Submit Action */}
                <button
                  onClick={handleEvaluate}
                  disabled={loading}
                  className={`w-full py-3.5 bg-gradient-to-br from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white rounded-xl text-xs sm:text-sm font-bold transition-all shadow-md flex items-center justify-center gap-2 ${
                    loading ? "opacity-75 cursor-wait" : "active:scale-[0.98]"
                  }`}
                  id="btn-evaluate-custom-program"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4.5 h-4.5 animate-spin" />
                      <span>جاري مطابقة وتخطيط المواءمة الفنية...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4.5 h-4.5 text-amber-300 animate-pulse" />
                      <span>بدء تقييم السيرة ومواءمة الحقيبة</span>
                    </>
                  )}
                </button>

                {error && (
                  <div className="p-4 bg-rose-50 border border-rose-150 rounded-xl flex items-start gap-2 text-xs md:text-sm text-rose-800 leading-relaxed font-bold shadow-xs" id="eval-error-box">
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}
              </div>
            </div>

            {/* REPORT RESULTS COLUMN (7 COLS) */}
            <div className="xl:col-span-7 flex flex-col justify-start min-h-[350px]" id="custom-program-results-view">
              {loading ? (
                <div className="flex-1 min-h-[350px] border border-dashed border-slate-300 bg-white rounded-2xl p-12 flex flex-col items-center justify-center text-center space-y-4 shadow-sm" id="eval-loading-state">
                  <div className="p-4 bg-emerald-50 rounded-full text-emerald-600 animate-pulse border border-emerald-100">
                    <Loader2 className="w-10 h-10 animate-spin" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-800 text-base">يقوم الذكاء الاصطناعي بمطابقة الحقيبة المخصصة وصياغة مقترحات التعديل</h4>
                    <p className="text-xs text-slate-450 leading-relaxed max-w-sm mt-1 mx-auto">
                      يتم مقارنة كفاءات المدرب وسنوات خبرته والمشاركات السابقة مع محاور الحقيبة المختارة وتخصيصها طبقًا لخلفيته المهنية...
                    </p>
                  </div>
                </div>
              ) : result ? (
                <div className="space-y-5" id="custom-program-report-card font-medium">
                  {/* Report Header Card */}
                  <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden" id="report-inner-card">
                    
                    {/* Score panel with full alignment detail */}
                    <div className="p-6 bg-gradient-to-r from-emerald-50/60 via-teal-50/30 to-white/95 border-b border-slate-200 flex flex-col md:flex-row items-center justify-between gap-5">
                      <div className="flex items-center gap-4 text-right flex-1 w-full" id="report-profile-header">
                        <div className="p-3 bg-emerald-600 rounded-2xl shadow-md text-white shrink-0">
                          <ShieldCheck className="w-7 h-7" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-black px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">تقرير ذكي ومعزز مهنياً</span>
                            {result.is_fallback && <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-100 text-amber-800 rounded">تحليل محلي مدعم</span>}
                          </div>
                          <h4 className="font-extrabold text-slate-800 text-base md:text-lg tracking-tight mt-1.5 truncate max-w-md">
                            تحليل مواءمة: {result.program_name}
                          </h4>
                          <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                            صمم خصيصاً للمدرب المحاضر: <span className="font-bold text-slate-700">{athleteName || "الموقر"}</span>
                          </p>
                        </div>
                      </div>

                      {/* Compatibility Circle */}
                      <div className={`p-4 rounded-2xl text-center border font-bold flex flex-col items-center justify-center shrink-0 min-w-[130px] ${getScoreBg(result.match_percentage)}`} id="compatibility-score-badge">
                        <span className="text-[10px] uppercase font-mono tracking-wider text-slate-600 font-bold mb-1">نسبة المواءمة</span>
                        <span className="text-3xl font-black font-sans leading-none">{result.match_percentage}%</span>
                      </div>
                    </div>

                    {/* Report Suitability Body Statement */}
                    <div className="p-6 space-y-6" id="report-suitability-body">
                      
                      <div className="space-y-2" id="suitability-paragraph-box">
                        <span className="text-xs text-slate-500 font-bold block">الملخص التنفيذي وتبرير التقييم:</span>
                        <p className="text-sm text-slate-755 leading-relaxed font-semibold bg-slate-50 border border-slate-150 p-4.5 rounded-xl">
                          {result.suitability_analysis}
                        </p>
                      </div>

                      {/* High Quality Analysis Blocks Grid (Strengths vs Gaps) */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="report-strengths-gaps-grid">
                        
                        {/* Strengths for this course */}
                        <div className="bg-white border border-emerald-100 rounded-xl p-5 space-y-3.5 shadow-2xs" id="strengths-report-block">
                          <div className="flex items-center gap-2 border-b border-slate-150 pb-2.5">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            <h5 className="font-extrabold text-xs md:text-sm text-slate-850">نقاط القوة المعرفية المباشرة للحقيبة</h5>
                          </div>
                          <ul className="space-y-3 text-xs md:text-sm font-semibold text-slate-600 list-none leading-relaxed" id="strengths-ul">
                            {result.strengths.map((str, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="w-2 h-2 bg-emerald-500 rounded-full shrink-0 mt-2" />
                                <span className="font-medium text-[12px] md:text-sm text-slate-700">{str}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Technical Preparedness & Gaps suggestions */}
                        <div className="bg-white border border-amber-100 rounded-xl p-5 space-y-3.5 shadow-2xs" id="gaps-report-block">
                          <div className="flex items-center gap-2 border-b border-slate-150 pb-2.5">
                            <TrendingUp className="w-5 h-5 text-amber-600" />
                            <h5 className="font-extrabold text-xs md:text-sm text-slate-850">جوانب التطوير والاستعداد المسبق</h5>
                          </div>
                          <ul className="space-y-3 text-xs md:text-sm font-semibold text-slate-600 list-none leading-relaxed" id="gaps-ul">
                            {result.gaps.map((gp, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="w-2 h-2 bg-amber-500 rounded-full shrink-0 mt-2" />
                                <span className="font-medium text-[12px] md:text-sm text-slate-700">{gp}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                      </div>

                      {/* Recommended program tailoring solutions */}
                      <div className="bg-teal-50/15 border border-teal-150 rounded-xl p-5 space-y-4" id="tailoring-report-block">
                        <div className="flex items-center gap-2 border-b border-teal-200/50 pb-2.5">
                          <Target className="w-5 h-5 text-teal-700" />
                          <h5 className="font-extrabold text-xs md:text-sm text-teal-900">محاور الحقيبة المعدلة والمفتوحة للدراسة طبقاً لمهاراتك</h5>
                        </div>
                        <ul className="space-y-3 text-xs md:text-sm text-slate-750" id="tailoring-ul">
                          {result.tailoring_recommendations.map((rec, i) => (
                            <li key={i} className="flex items-start gap-3 bg-white border border-slate-150 p-3 rounded-xl" id={`tailoring-li-${i}`}>
                              <div className="w-5.5 h-5.5 bg-teal-100 text-teal-800 rounded-full flex items-center justify-center font-extrabold text-xs shrink-0 mt-0.5">
                                {i + 1}
                              </div>
                              <span className="font-medium text-[12px] md:text-[13.5px] text-slate-700 leading-normal">{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                    </div>

                  </div>
                </div>
              ) : (
                <div className="flex-1 min-h-[350px] border-2 border-dashed border-slate-300 bg-slate-50 rounded-2xl p-12 flex flex-col items-center justify-center text-center space-y-4" id="eval-empty-state">
                  <div className="p-4 bg-white shadow-sm rounded-full border border-slate-100 text-slate-400" id="empty-state-icon">
                    <Sliders className="w-8 h-8 text-slate-400" />
                  </div>
                  <div className="max-w-md mx-auto space-y-2">
                    <h4 className="text-sm font-bold text-slate-750">بانتظار إدخال مواضيع حقيبتك التدريبية المخصصة</h4>
                    <p className="text-[11.5px] text-slate-450 leading-relaxed md:text-xs">
                      بمجرد كتابة اسم برنامجك التدريبي وصياغة الخطوط العريضة لمحاوره، وانقر على زر "فحص التوائم في اليمين"، سيظهر هنا التحليل والتقييم المتكامل للجودة فوراً ومقترحات التعديل بالتفصيل.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer actions */}
        <div className="p-4 md:p-5 bg-slate-50 border-t border-slate-200 flex justify-end gap-3" id="modal-footer">
          {onClose && (
            <button
              onClick={onClose}
              className="py-2.5 px-6 bg-slate-700 text-white rounded-xl text-xs md:text-sm font-bold shadow-sm hover:bg-slate-800 transition-colors"
            >
              الرجوع إلى لوحة التحكم
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
