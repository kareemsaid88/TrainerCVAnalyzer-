import React from "react";
import { Sparkles, BrainCircuit } from "lucide-react";

export function CVAnalyzerHeader() {
  return (
    <header className="w-full max-w-7xl mx-auto mb-8 relative" id="header-container">
      {/* Dynamic Ambient Background Blur */}
      <div className="absolute top-0 left-10 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="bg-gradient-to-r from-emerald-50/60 via-teal-50/30 to-white/95 backdrop-blur-md rounded-3xl border border-emerald-100/40 p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-center md:justify-between gap-6 relative overflow-hidden" id="header-card">
        {/* Subtle accent bar */}
        <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-l from-emerald-400 via-teal-400 to-emerald-500" />

        <div className="flex items-center gap-5 text-right flex-1 w-full" id="header-title-box">
          <div className="relative flex items-center justify-center shrink-0" id="header-logo-container">
            {/* Ambient dynamic pulse ring */}
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-400/20 to-teal-400/25 rounded-2xl blur-md scale-110 animate-pulse" />
            
            {/* Main high-fidelity Logo Badge */}
            <div className="relative p-4 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-2xl shadow-md border border-emerald-400/20 flex items-center justify-center transition-all duration-300 hover:scale-105" id="header-icon-wrapper">
              <Sparkles className="absolute -top-1.5 -right-1.5 w-4 h-4 text-amber-300 drop-shadow-sm animate-bounce" style={{ animationDuration: '3s' }} />
              <BrainCircuit className="w-7 h-7 text-white drop-shadow-sm" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1" id="sub-header-tag">
              <span className="px-2.5 py-0.5 bg-emerald-100/60 text-emerald-800 text-xs font-semibold rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> ذكاء اصطناعي متطور
              </span>
              <span className="text-slate-400 text-xs font-mono">• تحليل السيرة الذاتية المهنية للحقائب التدريبية</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight leading-normal font-sans" id="app-main-title">
              CV Smart Analyzer - محلل السير الذاتية الذكي <span className="text-xs md:text-sm font-normal text-slate-400 select-all" dir="ltr">(By Kareem Abdelhamid)</span>
            </h1>
            <p className="text-slate-500 text-sm mt-1 max-w-2xl leading-relaxed" id="app-main-desc">
              قم برفع السيرة الذاتية للمحاضر والمدرب لاستخراج البيانات وتصنيف مستوى الخبرة بذكاء، مع ترشيح فوري لحقائب ومسارات تدريبية تخصصية ومفصلة.
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
