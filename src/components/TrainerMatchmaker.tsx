import React, { useState } from "react";
import {
  Sparkles,
  Loader2,
  AlertCircle,
  GraduationCap,
  Sliders,
  CheckCircle2,
  Bookmark,
  TrendingUp,
  Award,
  Users,
  Search,
  UserCheck,
  ChevronLeft,
  BookOpen,
  ArrowRight,
  ShieldAlert,
  HelpCircle,
  Clock
} from "lucide-react";
import { SavedCV, BatchMatchingResult, MatchingRecommendation } from "../types";

interface TrainerMatchmakerProps {
  savedCvs: SavedCV[];
  onSelectActiveCv: (id: string) => void;
}

export function TrainerMatchmaker({ savedCvs, onSelectActiveCv }: TrainerMatchmakerProps) {
  const [programName, setProgramName] = useState("");
  const [programTopics, setProgramTopics] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BatchMatchingResult | null>(null);



  const handleMatch = async () => {
    if (savedCvs.length === 0) {
      setError("يُرجى أولاً رفع وحفظ سيرة ذاتية واحدة على الأقل بالضغط على زر 'بدء التحليل' للسير في الجانب المتخصص ليتسنى مطابقتها.");
      return;
    }
    if (!programName.trim()) {
      setError("يُرجى توفير وكتابة عنوان أو اسم البرنامج التدريبي أولاً.");
      return;
    }
    if (!programTopics.trim()) {
      setError("يُرجى تعبئة أو كتابة المحاور الفنية للحقيبة التدريبية.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    // Dynamic loading step simulation for rich feedback
    const steps = [
      "جاري استقراء المحاور الفنية ومصطلحات الحقيبة المعرفية...",
      "بدء فحص السجلات السحابية وقراءة السير الذاتية المحفوظة...",
      "موازنة مصفوفة المهارات وعوامل الخبرة للـ " + savedCvs.length + " مدربين...",
      "إجراء عمليات الفرز وحساب التوافق الدقيق للمحاور التدريبية...",
      "صياغة التوجيهات وترتيب المرشحين تصاعدياً..."
    ];

    let currentStep = 0;
    setLoadingStep(steps[0]);
    const stepInterval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setLoadingStep(steps[currentStep]);
      }
    }, 1200);

    try {
      const response = await fetch("/api/match-cvs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          programName: programName.trim(),
          programTopics: programTopics.trim(),
          candidates: savedCvs
        }),
      });

      clearInterval(stepInterval);

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData?.error || "حدث خطأ غير متوقع أثناء مطابقة السير.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      clearInterval(stepInterval);
      setError(err?.message || "فشلت عملية المطابقة التقنية والتصنيف الذكي.");
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", badge: "bg-emerald-600 text-white", text: "text-emerald-700", level: "ملاءمة ممتازة (خيار أول)" };
    if (score >= 75) return { bg: "bg-teal-50 text-teal-700 border-teal-200", badge: "bg-teal-600 text-white", text: "text-teal-700", level: "ملاءمة مرتفعة جداً" };
    if (score >= 60) return { bg: "bg-amber-50 text-amber-700 border-amber-200", badge: "bg-amber-600 text-white", text: "text-amber-700", level: "ملاءمة مقبولة" };
    return { bg: "bg-rose-50 text-rose-700 border-rose-200", badge: "bg-rose-600 text-white", text: "text-rose-700", level: "ملاءمة منخفضة" };
  };

  return (
    <div className="space-y-6" id="trainer-matchmaker-root">
      
      {/* Informative Dashboard Jumbotron */}
      <div className="bg-gradient-to-l from-emerald-600 to-teal-700 text-white rounded-3xl p-6 shadow-md relative overflow-hidden" id="matchmaker-jumbotron">
        <div className="absolute top-0 left-0 w-36 h-36 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-5 text-right w-full">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 bg-white/10 text-emerald-100 text-[10px] font-bold rounded-full inline-block mb-1.5 uppercase tracking-wide">
              مكتب التوظيف والمطابقة الذكي
            </span>
            <h3 className="text-xl font-extrabold">مطابقة وتصفية المدربين للحقائب التدريبية</h3>
            <p className="text-emerald-50 text-xs max-w-2xl leading-relaxed">
              تصفية السير الذاتية وترشيح أفضل الكفاءات لتقديم برامج تدريبية محددة. بمجرد توفير موضوع المادة التدريبية، سيبحث النظام مجهرياً في قاعدة بيانات السير الذاتية المحفوظة لديك لترتيب المدربين من الأكفأ للأقل ملاءمة.
            </p>
          </div>
          <div className="px-5 py-3.5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 text-center shrink-0 min-w-[130px]" id="database-indicator">
            <span className="text-[10px] block font-bold text-emerald-150">السير المحفوظة بالنظام</span>
            <span className="text-3xl font-black font-sans block mt-0.5">{savedCvs.length}</span>
            <span className="text-[9px] text-emerald-200">سير ذاتية نشطة حالياً</span>
          </div>
        </div>
      </div>

      {/* Primary Split: Left for Parameters Inputs, Right for Interactive Match Rankings */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="matchmaker-split-grid">
        
        {/* INPUT AND CONFIG PANEL (5 COLS) */}
        <div className="xl:col-span-5 space-y-4" id="matchmaker-inputs-area">
          <div className="bg-white rounded-2xl p-5 border border-slate-150 shadow-sm space-y-4">
            <h4 className="font-extrabold text-slate-800 text-xs flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
              <Sliders className="w-4 h-4 text-emerald-600" />
              <span>معطيات المحتوى التدريبي المطلوب</span>
            </h4>



            {/* Text Inputs */}
            <div className="space-y-3" id="matchmaker-fields">
              <div>
                <label className="text-[10px] text-slate-500 font-bold block mb-1">اسم/عنوان الحقيبة التدريبية:</label>
                <input
                  type="text"
                  placeholder="مثال: الأمن السيبراني المتقدم وتأمين تدفق البيانات..."
                  value={programName}
                  onChange={(e) => setProgramName(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-semibold"
                  id="matching-prog-name-input"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-500 font-bold block mb-1">المحاور الفنية والمواضيع الرئيسية (محور لكل سطر):</label>
                <textarea
                  placeholder="اكتب المحاور أو المواضيع الفرعية بالتفصيل للحقيبة التدريبية..."
                  value={programTopics}
                  onChange={(e) => setProgramTopics(e.target.value)}
                  rows={6}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all font-semibold leading-relaxed"
                  id="matching-prog-topics-input"
                />
              </div>
            </div>

            {/* Run Match Action Button */}
            <button
              onClick={handleMatch}
              disabled={loading || savedCvs.length === 0}
              className={`w-full py-3.5 bg-gradient-to-br from-teal-600 to-indigo-700 hover:from-teal-700 hover:to-indigo-800 text-white rounded-xl text-xs font-extrabold transition-all shadow-md flex items-center justify-center gap-2 ${
                loading || savedCvs.length === 0 ? "opacity-60 cursor-not-allowed" : "active:scale-[0.98]"
              }`}
              id="btn-execute-matching"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>عملية المطابقة التخصصية جارية...</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4 text-emerald-300" />
                  <span>فرز وتصفية الكفاءات المناسبة للحقيبة</span>
                </>
              )}
            </button>

            {savedCvs.length === 0 && (
              <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-2 text-[10px] text-amber-800 leading-relaxed font-bold" id="saved-cvs-empty-warning">
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>عذراً، لا تتوفر أي سيرة ذاتية محفوظة لتصفيتها. يرجى البدء أولاً برفع بعض السير الذاتية وتحليلها لتتمكن من استخدام نظام المطابقة والفرز الذكي.</span>
              </div>
            )}

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-2 text-xs text-rose-800 leading-relaxed font-semibold animate-shake" id="matching-error-box">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

          </div>
        </div>

        {/* RESULTS RANKINGS COLUMN (7 COLS) */}
        <div className="xl:col-span-7 flex flex-col justify-start min-h-[400px]" id="matching-results-area">
          
          {loading ? (
            <div className="flex-1 min-h-[400px] border border-dashed border-slate-200 bg-white rounded-3xl p-12 flex flex-col items-center justify-center text-center space-y-4 shadow-sm" id="matching-loading-view">
              <div className="p-4 bg-emerald-50 rounded-full text-emerald-600 animate-pulse border border-emerald-100">
                <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-slate-800 text-sm">يقوم معالج الذكاء الاصطناعي بمقارنة المرشحين</h4>
                <p className="text-xs text-indigo-700 font-bold tracking-tight">
                  {loadingStep}
                </p>
                <p className="text-[10px] text-slate-400 max-w-sm mt-1 mx-auto leading-relaxed">
                  يتم مقارنة تخصص كل مدرب وقائمة مهاراته وتجاربه التدريبية السابقة مع المحاور الفنية لبرنامج "{programName}"...
                </p>
              </div>
            </div>
          ) : result ? (
            <div className="space-y-5" id="matchmaker-results-list-box">
              
              {/* Results statistics header card */}
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4" id="matchmaker-stats-tag">
                <div className="flex items-center gap-2" id="stats-inner-text">
                  <div className="p-2 bg-teal-100 rounded-lg text-teal-800">
                    <Users className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold">نتائج الفحص والمطابقة:</span>
                    <h5 className="font-bold text-xs text-slate-700">
                      تم تصنيف <span className="text-teal-600 font-extrabold">{result.recommendations.length}</span> مدربين لهذه المادة التدريبية
                    </h5>
                  </div>
                </div>

                <div className="flex items-center gap-1.5" id="stats-badges">
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800">
                    فرز فوري وآلي
                  </span>
                  {result.is_fallback && (
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      محرك مطابقة السير التقريبي المحلي
                    </span>
                  )}
                </div>
              </div>

              {/* Loop candidates scored matches */}
              <div className="space-y-4" id="ranking-list-container">
                {result.recommendations.map((rec, index) => {
                  const correspondingCv = savedCvs.find(c => c.id === rec.cv_id);
                  if (!correspondingCv) return null;

                  const colorInfo = getScoreColor(rec.match_percentage);

                  return (
                    <div
                      key={rec.cv_id}
                      className="bg-white border border-slate-150 hover:border-emerald-200 rounded-2xl shadow-sm hover:shadow-md transition-all relative overflow-hidden flex flex-col md:flex-row gap-5 p-5"
                      id={`ranked-card-${rec.cv_id}`}
                    >
                      {/* Ribbon / Rank badge */}
                      <div className="absolute top-0 right-0 w-10 h-10 bg-slate-150 text-slate-700 font-black text-xs flex items-center justify-center rounded-bl-xl border-b border-l border-slate-200/50" id="rank-indicator">
                        #{index + 1}
                      </div>

                      {/* Candidate Avatar & Meta Side (Right) */}
                      <div className="md:w-1/3 space-y-3.5 shrink-0 border-l border-slate-100 pl-4" id="rank-candidate-details">
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-wide block">ملف المرشح</span>
                          <h5 className="font-black text-slate-800 text-sm truncate" title={correspondingCv.fileName}>
                            {correspondingCv.fileName.replace(/\.[^/.]+$/, "")}
                          </h5>
                          <p className="text-[10px] text-slate-400 leading-normal truncate" title={correspondingCv.primarySpecialty}>
                            {correspondingCv.primarySpecialty}
                          </p>
                        </div>

                        {/* Stored experiences level */}
                        <div className="grid grid-cols-2 gap-1.5 text-[9px] font-bold">
                          <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-100 text-slate-600">
                            <span className="text-slate-400 block">الخبرة</span>
                            <span className="text-slate-700 truncate block">{correspondingCv.experienceLevel}</span>
                          </div>
                          <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-100 text-slate-600">
                            <span className="text-slate-400 block">رقم السلسلة</span>
                            <span className="text-slate-700 font-mono truncate block">{correspondingCv.id.substring(0,6)}</span>
                          </div>
                        </div>

                        {/* Target Select Action to load full resume view */}
                        <button
                          onClick={() => onSelectActiveCv(correspondingCv.id)}
                          className="w-full py-2 px-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-100 rounded-xl text-[10px] font-extrabold flex items-center justify-center gap-1 transition-all"
                          id={`btn-view-profile-${rec.cv_id}`}
                        >
                          <span>معاينة وتحميل السيرة الكاملة</span>
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* AI Matching Analysis Body (Left) */}
                      <div className="flex-1 space-y-3" id="rank-compatibility-details">
                        
                        {/* Match percentage with dynamic text color */}
                        <div className="flex items-center justify-between gap-3 border-b border-slate-50 pb-2 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="text-xl font-black font-sans text-slate-900 leading-none">{rec.match_percentage}%</span>
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${colorInfo.bg}`}>
                              {colorInfo.level}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-1 text-[9px] text-slate-400 font-medium">
                            <Clock className="w-3 h-3" />
                            <span>تطابق تدريبي رقمي</span>
                          </div>
                        </div>

                        {/* Suitability Statement */}
                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-400 font-bold block">ملاءمة المرشح للدورة:</span>
                          <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                            {rec.suitability_description}
                          </p>
                        </div>

                        {/* Details bullet highlights */}
                        <div className="p-3 bg-slate-50/60 rounded-xl space-y-2.5 border border-slate-100/50" id="bullet-metrics">
                          <div className="flex items-start gap-1.5 text-xs text-slate-700">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <div>
                              <strong className="text-slate-800 font-bold text-[10px] block mb-0.5">نقطة القوة الأساسية للحقيبة:</strong>
                              <span className="text-[11px] font-medium text-slate-600 block leading-normal">{rec.key_strength}</span>
                            </div>
                          </div>
                          <div className="flex items-start gap-1.5 text-xs text-slate-700">
                            <TrendingUp className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                            <div>
                              <strong className="text-slate-800 font-bold text-[10px] block mb-0.5">توصية تعديل المحتوى طبقاً لخلفيته:</strong>
                              <span className="text-[11px] font-medium text-slate-600 block leading-normal">{rec.suggested_tailoring}</span>
                            </div>
                          </div>
                        </div>

                      </div>

                    </div>
                  );
                })}
              </div>

            </div>
          ) : (
            <div className="flex-1 min-h-[400px] border-2 border-dashed border-slate-200 bg-slate-50/50 rounded-3xl p-8 flex flex-col items-center justify-center text-center space-y-3 shadow-2xs" id="matchmaker-empty-state">
              <div className="p-3 bg-white shadow-xs rounded-full border border-slate-100 text-slate-400" id="empty-state-bell">
                <Search className="w-7 h-7 text-slate-350" />
              </div>
              <div className="max-w-xs mx-auto space-y-1.5">
                <h4 className="text-xs font-black text-slate-800">بانتظار تلقي معطيات البرنامج الفني</h4>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                  بمجرد كتابة اسم برنامجك التدريبي وصياغة الخطوط العريضة لمحاوره، وانقر على زر "فرز وتصفية الكفاءات"، سيقوم الذكاء الاصطناعي بربطها وتقييم ملاءمة كل السير الذاتية وإصدار جدول ترتيب مباشر للمرشحين.
                </p>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
