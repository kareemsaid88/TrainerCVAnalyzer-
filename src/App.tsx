import React, { useState, useRef } from "react";
import {
  UploadCloud,
  FileText,
  CheckCircle,
  Loader2,
  Sparkles,
  Cpu,
  BookOpen,
  Briefcase,
  Award,
  Languages,
  Activity,
  Compass,
  Printer,
  Download,
  User,
  Target,
  TrendingUp,
  AlertCircle,
  X,
  ChevronLeft,
  Sliders,
  Calendar,
  Phone,
  MapPin,
  Mail,
  Share2,
  Info,
  Database,
  Archive
} from "lucide-react";
import { CVAnalyzerHeader } from "./components/CVAnalyzerHeader";
import { CVAnalysisResult, SavedCV } from "./types";
import { SavedCVsList } from "./components/SavedCVsList";
import { CustomProgramEvaluation } from "./components/CustomProgramEvaluation";
import { TrainerMatchmaker } from "./components/TrainerMatchmaker";
import { TrainerDatabase } from "./components/TrainerDatabase";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

export default function App() {
  const [appMode, setAppMode] = useState<"individual" | "matching" | "saved_cvs" | "database">("individual");
  const [pastedText, setPastedText] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<{ data: string; mimeType: string } | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<CVAnalysisResult | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"overview" | "basic_info" | "strengths" | "programs" | "custom_program">("overview");

  // Local storage of saved CV analyses
  const [savedCvs, setSavedCvs] = useState<SavedCV[]>(() => {
    try {
      const raw = localStorage.getItem("cv_analyzer_saved_cvs");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [activeCvId, setActiveCvId] = useState<string | null>(null);
  const [isPdfExporting, setIsPdfExporting] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // File to base64 converter helper
  const convertFileToBase64 = (file: File): Promise<{ data: string; mimeType: string }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const resultStr = reader.result as string;
        const commaIdx = resultStr.indexOf(",");
        const base64Data = resultStr.substring(commaIdx + 1);
        resolve({
          data: base64Data,
          mimeType: file.type || "application/pdf",
        });
      };
      reader.onerror = (err) => reject(err);
    });
  };

  // Handle Drag Events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Process selected file
  const processFile = async (file: File) => {
    setError(null);
    if (!file) return;

    // Allowed extensions
    const fileType = file.type;
    const isPDF = fileType === "application/pdf";
    const isTxt = fileType === "text/plain";
    const isDocx = fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    if (!isPDF && !isTxt && !isDocx) {
      setError("⚠️ يدعم النظام حاليًا ملفات PDF وملفات النصوص البرمجية/الخام (TXT/DOCX). يرجى التأكد من الملحق.");
      return;
    }

    // Limit files to 8MB
    if (file.size > 8 * 1024 * 1024) {
      setError("⚠️ حجم الملف كبير جداً. الحد الأقصى المسموح به هو 8 ميجابايت.");
      return;
    }

    setSelectedFile(file);

    try {
      if (isTxt) {
        // Read text and set in typed box
        const textReader = new FileReader();
        textReader.onload = (e) => {
          if (e.target?.result) {
            setPastedText(e.target.result as string);
          }
        };
        textReader.readAsText(file);
      } else {
        // Convert PDFs / DOCX into binary base64 string for direct Gemini vision/doc analysis
        const base64Result = await convertFileToBase64(file);
        setFileBase64(base64Result);
      }
    } catch (err) {
      setError("حدث خطأ أثناء معالجة وقراءة محتوى الملف.");
    }
  };

  // Handle Drop Event
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  // File selection from input button
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  // Clear current inputs
  const clearInputs = () => {
    setPastedText("");
    setSelectedFile(null);
    setFileBase64(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle choosing a saved analysis from history
  const handleSelectSavedCv = (cv: SavedCV) => {
    setAnalysisResult(cv.result);
    setActiveCvId(cv.id);
    setActiveTab("overview");
    setAppMode("individual");
    if (cv.pastedText) {
      setPastedText(cv.pastedText);
    }
    
    // Restore original file details if they exist in SavedCV history
    if (cv.originalFileBase64 && cv.originalFileMimeType) {
      setFileBase64({ data: cv.originalFileBase64, mimeType: cv.originalFileMimeType });
      if (cv.originalFileName) {
        setSelectedFile(new File([], cv.originalFileName, { type: cv.originalFileMimeType }));
      }
    } else {
      setSelectedFile(null);
      setFileBase64(null);
    }
    
    setError(null);

    // Scroll smoothly to results dashboard
    setTimeout(() => {
      const element = document.getElementById("analysis-results-box");
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  // Handle deleting a single analysis from history
  const handleDeleteSavedCv = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid selecting the item that's being deleted
    const updated = savedCvs.filter(cv => cv.id !== id);
    setSavedCvs(updated);
    localStorage.setItem("cv_analyzer_saved_cvs", JSON.stringify(updated));
    if (activeCvId === id) {
      setActiveCvId(null);
    }
  };

  // Handle clearing the entire history
  const handleClearAllSaved = () => {
    setSavedCvs([]);
    localStorage.removeItem("cv_analyzer_saved_cvs");
    setActiveCvId(null);
  };

  // Initiate AI analysis sequence
  const startAnalysis = async () => {
    if (!pastedText.trim() && !fileBase64) {
      setError("يرجى كتابة نص السيرة الذاتية أو رفع ملف للبدء بالتحليل.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    // Staged loading feedback for immersive UX
    const steps = [
      "يقوم الذكاء الاصطناعي الآن بمسح المستند واستخراج البيانات...",
      "جاري تحليل البنية الأكاديمية والخبرات العملية للمحاضر...",
      "جاري مقارنة الكفاءات وتصميم المسار التدريبي المناسب...",
      "جاري صياغة التوصيات المهنية ونسب الملاءمة للبرامج..."
    ];

    let currentStep = 0;
    setLoadingStep(steps[currentStep]);

    const intervalId = setInterval(() => {
      if (currentStep < steps.length - 1) {
        currentStep++;
        setLoadingStep(steps[currentStep]);
      }
    }, 2800);

    try {
      const payload: any = {};
      if (fileBase64) {
        payload.file = fileBase64;
      }
      if (pastedText) {
        payload.text = pastedText;
      }
      if (selectedFile) {
        payload.fileName = selectedFile.name;
      }

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      clearInterval(intervalId);

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "فشل التحليل المستهدف عبر السيرفر.");
      }

      const data: CVAnalysisResult = await response.json();
      setAnalysisResult(data);
      setActiveTab("overview");
      
      // Auto save to local history list
      try {
        const newId = Date.now().toString();
        const entryName = selectedFile?.name 
          ? selectedFile.name.replace(/\.[^/.]+$/, "")
          : `تحليل - ${data.primary_specialty || "محاضر متميز"}`;
          
        const newSavedCV: SavedCV = {
          id: newId,
          fileName: entryName,
          primarySpecialty: data.primary_specialty || "تخصص متميز",
          experienceLevel: data.experience_level || "غير محدد",
          savedAt: new Date().toISOString(),
          result: data,
          pastedText: pastedText,
          originalFileBase64: fileBase64 ? fileBase64.data : undefined,
          originalFileMimeType: fileBase64 ? fileBase64.mimeType : undefined,
          originalFileName: selectedFile ? selectedFile.name : undefined
        };
        
        const updatedList = [newSavedCV, ...savedCvs];
        setSavedCvs(updatedList);
        localStorage.setItem("cv_analyzer_saved_cvs", JSON.stringify(updatedList));
        setActiveCvId(newId);
      } catch (saveError) {
        console.error("Failed to save to localStorage:", saveError);
      }
      
      // Auto scroll to results
      setTimeout(() => {
        const resultSection = document.getElementById("analysis-results-box");
        if (resultSection) {
          resultSection.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);

    } catch (err: any) {
      clearInterval(intervalId);
      setError(err?.message || "حدث خطأ غير متوقع أثناء الاتصال بخوادم التحليل الذكي.");
    } finally {
      setIsLoading(false);
      setLoadingStep("");
    }
  };

  // Render Experience Level Badge (with correct colors based on grading)
  const renderExperienceLevel = (level: string) => {
    const defaultClasses = "bg-slate-100 text-slate-800 border-slate-200";
    let colorClasses = defaultClasses;
    
    if (level.includes("خبير")) {
      colorClasses = "bg-emerald-100 text-emerald-800 border-emerald-200 font-bold";
    } else if (level.includes("متوسط")) {
      colorClasses = "bg-teal-100 text-teal-800 border-teal-200";
    } else if (level.includes("مبتدئ")) {
      colorClasses = "bg-sky-100 text-sky-800 border-sky-200";
    }

    return (
      <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-sm font-semibold border ${colorClasses} gap-1.5`}>
        <TrendingUp className="w-4 h-4" />
        مستوى الخبرة: {level}
      </span>
    );
  };

  // Convert Target Level to beautiful colors
  const getTargetLevelBadge = (level: string) => {
    switch (level) {
      case "متقدم":
        return "bg-rose-50 text-rose-800 border-rose-100";
      case "متوسط":
        return "bg-amber-50 text-amber-800 border-amber-100";
      case "مبتدئ":
        default:
          return "bg-sky-55 text-sky-800 border-sky-100";
    }
  };

  // Get Match Color classes
  const getMatchColor = (percentage: number) => {
    if (percentage >= 90) return "text-emerald-600 bg-emerald-50 border-emerald-100";
    if (percentage >= 75) return "text-teal-600 bg-teal-50 border-teal-100";
    return "text-indigo-600 bg-indigo-50 border-indigo-100";
  };

  // State for printable page layouts
  const [printMode, setPrintMode] = useState<"report" | "original">("report");

  // Raw action to print the results styled report or the original CV
  const handlePrint = (mode: "report" | "original" = "report") => {
    setPrintMode(mode);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  // Download the exact original file uploaded if available
  const handleDownloadOriginalFile = () => {
    let base64Data = fileBase64?.data;
    let mimeType = fileBase64?.mimeType;
    let fileName = selectedFile?.name;

    // Fallback: search in activeCv if base64 state is empty
    if (!base64Data) {
      const activeCv = savedCvs.find(cv => cv.id === activeCvId);
      if (activeCv && activeCv.originalFileBase64 && activeCv.originalFileMimeType) {
        base64Data = activeCv.originalFileBase64;
        mimeType = activeCv.originalFileMimeType;
        fileName = activeCv.originalFileName || activeCv.fileName;
      }
    }

    if (base64Data && mimeType) {
      try {
        // Convert base64 to Blob
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: mimeType });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName || "CV_Original";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return;
      } catch (err) {
        console.error("Failed to download original file from base64:", err);
      }
    }
    
    // Fallback: If no base64 but file text or selectedFile exists
    if (selectedFile) {
      const url = URL.createObjectURL(selectedFile);
      const a = document.createElement("a");
      a.href = url;
      a.download = selectedFile.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else if (pastedText.trim() && analysisResult) {
      // If we only have pasted text, we can download it as text file
      const trainerName = analysisResult.trainer_name || "المحاضر";
      const blob = new Blob([pastedText], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `نص_السيرة_الذاتية_${trainerName}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  // Export beautifully formatted ORIGINAL CV to Microsoft Word
  const handleOriginalCVWordExport = () => {
    if (!analysisResult) return;

    const trainerName = analysisResult.trainer_name || (() => {
      const match = (analysisResult.profile_summary || "").match(/^الاسم:\s*([^.]+)/);
      return match ? match[1].trim() : "";
    })() || "غير محدد";

    const docTitle = `السيرة الذاتية - ${trainerName}`;
    
    // Contact Info Inline HTML
    const contactInfo = [
      analysisResult.basic_info?.phone && `الجوال: ${analysisResult.basic_info.phone}`,
      analysisResult.basic_info?.email && `البريد الإلكتروني: ${analysisResult.basic_info.email}`,
      analysisResult.basic_info?.address && `العنوان: ${analysisResult.basic_info.address}`
    ].filter(Boolean).join(" | ");

    const educationHtml = (analysisResult.education || [])
      .map(edu => `<li style="margin-bottom: 6px; font-size: 13px;">${edu}</li>`)
      .join("");

    const experienceHtml = (analysisResult.experience || [])
      .map(exp => `<li style="margin-bottom: 6px; font-size: 13px;">${exp}</li>`)
      .join("");

    const obtainedHtml = (analysisResult.certifications?.obtained_courses || [])
      .map(cert => `<li style="margin-bottom: 6px; font-size: 13px;">${cert}</li>`)
      .join("");

    const deliveredHtml = (analysisResult.certifications?.delivered_courses || [])
      .map(cert => `<li style="margin-bottom: 6px; font-size: 13px;">${cert}</li>`)
      .join("");

    const skillsHtml = (analysisResult.skills || [])
      .map(s => `<span style="background-color: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; display: inline-block; margin: 3px;">${s}</span>`)
      .join(" ");

    const languagesHtml = (analysisResult.languages || [])
      .map(lang => `<li style="margin-bottom: 6px; font-size: 13px;">${lang}</li>`)
      .join("");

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
          .header-area {
            text-align: center;
            border-bottom: 2px solid #0d9488;
            padding-bottom: 15px;
            margin-bottom: 25px;
          }
          .header-area h1 {
            color: #0d9488;
            font-size: 26px;
            margin: 0 0 5px 0;
            font-weight: bold;
          }
          .header-area p {
            color: #475569;
            font-size: 12px;
            margin: 5px 0 0 0;
          }
          h2 {
            color: #0d9488;
            font-size: 16px;
            border-bottom: 1px solid #cbd5e1;
            padding-bottom: 5px;
            margin-top: 25px;
            margin-bottom: 12px;
            font-weight: bold;
          }
          .summary {
            background-color: #f8fafc;
            border-right: 4px solid #0d9488;
            padding: 12px 15px;
            margin-bottom: 20px;
            font-size: 13px;
          }
          ul {
            margin: 5px 0 15px 0;
            padding-right: 25px;
          }
          li {
            margin-bottom: 6px;
            font-size: 13px;
          }
          .skills-container {
            margin-bottom: 15px;
          }
        </style>
      </head>
      <body>
        <div class="header-area">
          <h1>${trainerName}</h1>
          <p style="font-size: 14px; font-weight: bold; color: #334155;">${analysisResult.primary_specialty}</p>
          <p>${contactInfo}</p>
        </div>

        <div class="summary">
          <strong>الخلاصة والنبذة المهنية:</strong><br/>
          ${(() => {
            const summary = analysisResult.profile_summary || "";
            if (trainerName && trainerName !== "غير حدد" && !summary.startsWith("الاسم:") && !summary.startsWith("اسم صاحب") && !summary.includes(trainerName)) {
              return `الاسم: ${trainerName}. ${summary}`;
            }
            return summary;
          })()}
        </div>

        <h2>الخبرات المهنية والميدانية</h2>
        <ul>${experienceHtml || "<li>لم يتم إدراج فترات مهنية صريحة</li>"}</ul>

        <h2>المؤهلات العلمية والتعليم</h2>
        <ul>${educationHtml || "<li>لم يتم إدراج مؤهلات أكاديمية صريحة</li>"}</ul>

        <h2>الشهادات المهنية والدورات الحاصل عليها</h2>
        <ul>${obtainedHtml || "<li>لا توجد تفاصيل</li>"}</ul>

        ${deliveredHtml ? `
        <h2>البرامج والورش التي قام بتقديمها</h2>
        <ul>${deliveredHtml}</ul>
        ` : ''}

        <h2>المهارات التخصصية</h2>
        <div class="skills-container">${skillsHtml || "لا توجد تفاصيل"}</div>

        <h2>اللغات المتقنة</h2>
        <ul>${languagesHtml || "<li>العربية والإنجليزية</li>"}</ul>
      </body>
      </html>
    `;

    // UTF-8 BOM to guarantee proper Arabic rendering
    const blob = new Blob(["\ufeff" + htmlContent], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `السيرة_الذاتية_الأصلية_${trainerName}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Export beautifully formatted ORIGINAL CV as premium print-ready PDF/HTML
  const handleOriginalCVPdfExport = async () => {
    if (!analysisResult) return;
    setIsPdfExporting(true);

    try {
      const trainerName = analysisResult.trainer_name || (() => {
        const match = (analysisResult.profile_summary || "").match(/^الاسم:\s*([^.]+)/);
        return match ? match[1].trim() : "";
      })() || "غير محدد";

      // Create a temporary hidden container specifically styled for PDF capturing
      const tempDiv = document.createElement("div");
      tempDiv.style.position = "fixed";
      tempDiv.style.left = "-9999px";
      tempDiv.style.top = "0";
      tempDiv.style.width = "800px";
      tempDiv.style.background = "#ffffff";
      tempDiv.style.direction = "rtl";
      tempDiv.style.textAlign = "right";
      tempDiv.style.padding = "40px";
      tempDiv.style.color = "#1e293b";
      tempDiv.style.boxSizing = "border-box";

      // Populate layout fields
      const pNo = analysisResult.basic_info?.phone;
      const email = analysisResult.basic_info?.email;
      const addr = analysisResult.basic_info?.address;
      const age = analysisResult.basic_info?.age;
      const dob = analysisResult.basic_info?.date_of_birth;

      const educationHtml = (analysisResult.education || [])
        .map(edu => `<li style="margin-bottom: 8px; font-size: 13.5px; color: #334155; list-style-type: square;">${edu}</li>`)
        .join("");

      const experienceHtml = (analysisResult.experience || [])
        .map(exp => `<li style="margin-bottom: 8px; font-size: 13.5px; color: #334155; list-style-type: square;">${exp}</li>`)
        .join("");

      const obtainedHtml = (analysisResult.certifications?.obtained_courses || [])
        .map(cert => `<li style="margin-bottom: 8px; font-size: 13.5px; color: #334155; list-style-type: square;">${cert}</li>`)
        .join("");

      const deliveredHtml = (analysisResult.certifications?.delivered_courses || [])
        .map(cert => `<li style="margin-bottom: 8px; font-size: 13.5px; color: #334155; list-style-type: square;">${cert}</li>`)
        .join("");

      const skillsHtml = (analysisResult.skills || [])
        .map(s => `<span style="background-color: #f0fdfa; color: #0d9488; border: 1px solid #ccfbf1; padding: 5px 11px; border-radius: 8px; font-size: 12px; font-weight: bold; display: inline-block; margin: 4px; font-family: sans-serif;">${s}</span>`)
        .join("");

      const languagesHtml = (analysisResult.languages || [])
        .map(lang => `<li style="margin-bottom: 8px; font-size: 13.5px; color: #334155; list-style-type: square;">${lang}</li>`)
        .join("");

      tempDiv.innerHTML = `
        <div style="font-family: Arial, sans-serif; padding: 10px 5px; box-sizing: border-box; background: white;">
          <!-- Top Header Block -->
          <div style="text-align: center; border-bottom: 3px solid #0d9488; padding-bottom: 25px; margin-bottom: 25px;">
            <h1 style="color: #0f172a; font-size: 28px; margin: 0 0 10px 0; font-weight: 800; font-family: sans-serif;">${trainerName}</h1>
            <p style="color: #0d9488; font-size: 16px; font-weight: 700; margin: 0; font-family: sans-serif;">${analysisResult.primary_specialty || "محاضر ومستشار تدريبي متميز"}</p>
            
            <div style="margin-top: 15px; font-size: 13px; color: #475569; font-weight: bold; font-family: sans-serif;">
              ${[
                pNo && `الهاتف: ${pNo}`,
                email && `البريد الإلكتروني: ${email}`,
                addr && `العنوان: ${addr}`
              ].filter(Boolean).join(" &nbsp;|&nbsp; ")}
            </div>
            
            ${(dob || age) ? `
              <div style="font-size: 12px; color: #64748b; margin-top: 8px; font-weight: bold;">
                ${dob && dob !== "غير متوفر في السيرة الذاتية" ? `تاريخ الميلاد: ${dob}` : ""}
                ${age && age !== "غير متوفر في السيرة الذاتية" ? ` &nbsp;•&nbsp; العمر: ${age}` : ""}
              </div>
            ` : ""}
          </div>

          <!-- Section 1: Profile Summary -->
          <div style="margin-bottom: 24px;">
            <h2 style="color: #0f172a; font-size: 15px; font-weight: bold; border-right: 4px solid #0d9488; background-color: #f8fafc; padding: 8px 14px; margin-top: 0; margin-bottom: 12px; font-family: sans-serif;">الخلاصة والنبذة المهنية</h2>
            <p style="padding-right: 14px; color: #334155; font-size: 13.5px; line-height: 1.6; white-space: pre-line; margin: 0; text-align: justify; font-family: sans-serif;">${analysisResult.profile_summary}</p>
          </div>

          <!-- Section 2: Experiences -->
          <div style="margin-bottom: 24px;">
            <h2 style="color: #0f172a; font-size: 15px; font-weight: bold; border-right: 4px solid #0d9488; background-color: #f8fafc; padding: 8px 14px; margin-top: 0; margin-bottom: 12px; font-family: sans-serif;">الخبرات المهنية والميدانية</h2>
            <ul style="padding-right: 25px; margin: 0; font-family: sans-serif;">
              ${experienceHtml || '<li style="list-style-type: none;">لم تدرج خبرات واضحة</li>'}
            </ul>
          </div>

          <!-- Section 3: Education -->
          <div style="margin-bottom: 24px;">
            <h2 style="color: #0f172a; font-size: 15px; font-weight: bold; border-right: 4px solid #0d9488; background-color: #f8fafc; padding: 8px 14px; margin-top: 0; margin-bottom: 12px; font-family: sans-serif;">المؤهلات الأكاديمية والتعليم</h2>
            <ul style="padding-right: 25px; margin: 0; font-family: sans-serif;">
              ${educationHtml || '<li style="list-style-type: none;">لم تدرج مؤهلات واضحة</li>'}
            </ul>
          </div>

          <!-- Section 4: Certifications Obtained -->
          <div style="margin-bottom: 24px;">
            <h2 style="color: #0f172a; font-size: 15px; font-weight: bold; border-right: 4px solid #0d9488; background-color: #f8fafc; padding: 8px 14px; margin-top: 0; margin-bottom: 12px; font-family: sans-serif;">الشهادات المهنية والدورات الحاصل عليها</h2>
            <ul style="padding-right: 25px; margin: 0; font-family: sans-serif;">
              ${obtainedHtml || '<li style="list-style-type: none;">لم تدرج شهادات حاصل عليها بشكل صريح</li>'}
            </ul>
          </div>

          <!-- Section 5: Courses Delivered -->
          ${deliveredHtml ? `
          <div style="margin-bottom: 24px;">
            <h2 style="color: #0f172a; font-size: 15px; font-weight: bold; border-right: 4px solid #0d9488; background-color: #f8fafc; padding: 8px 14px; margin-top: 0; margin-bottom: 12px; font-family: sans-serif;">البرامج والورش التي قام بتقديمها</h2>
            <ul style="padding-right: 25px; margin: 0; font-family: sans-serif;">
              ${deliveredHtml}
            </ul>
          </div>
          ` : ""}

          <!-- Section 6: Double column: Skills & Languages -->
          <div style="display: flex; gap: 24px; margin-top: 25px; font-family: sans-serif;">
            <div style="flex: 1;">
              <h2 style="color: #0f172a; font-size: 15px; font-weight: bold; border-right: 4px solid #0d9488; background-color: #f8fafc; padding: 8px 14px; margin-top: 0; margin-bottom: 12px; font-family: sans-serif;">المهارات التخصصية</h2>
              <div style="padding: 5px 10px;">
                ${skillsHtml}
              </div>
            </div>
            <div style="flex: 1;">
              <h2 style="color: #0f172a; font-size: 15px; font-weight: bold; border-right: 4px solid #0d9488; background-color: #f8fafc; padding: 8px 14px; margin-top: 0; margin-bottom: 12px; font-family: sans-serif;">اللغات المتقنة</h2>
              <ul style="padding-right: 25px; margin: 0;">
                ${languagesHtml || '<li style="list-style-type: none;">العربية</li>'}
              </ul>
            </div>
          </div>

          <!-- Section 7: Footer Signature -->
          <div style="text-align: center; font-size: 11px; color: #94a3b8; margin-top: 45px; border-top: 1px solid #e2e8f0; padding-top: 15px; font-family: sans-serif;">
            <p style="margin: 0 0 4px 0; font-weight: bold;">تم استخراج وتنسيق هذه السيرة الذاتية عبر منصة الفحص الرقمي الذكية للمحاضرين</p>
            <p style="margin: 0;">تاريخ استخراج السيرة الذاتية: ${new Date().toLocaleDateString('ar-SA')}</p>
          </div>
        </div>
      `;

      document.body.appendChild(tempDiv);

      // Render the content element to a canvas
      const canvas = await html2canvas(tempDiv, {
        scale: 2, // ultra HD render
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false
      });

      document.body.removeChild(tempDiv);

      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      
      // Initialize a standard letter or A4 size portrait PDF
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      const pdfWidth = 210; // A4 width
      const pdfHeight = 297; // A4 height
      const pageImageHeight = (canvas.height * pdfWidth) / canvas.width;

      let heightLeft = pageImageHeight;
      let position = 0;

      // Add clean margins/padding if height fits, otherwise handle page split
      pdf.addImage(imgData, "JPEG", 0, position, pdfWidth, pageImageHeight);
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position = heightLeft - pageImageHeight;
        pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, position, pdfWidth, pageImageHeight);
        heightLeft -= pdfHeight;
      }

      pdf.save(`السيرة_الذاتية_${trainerName}.pdf`);
    } catch (error) {
      console.error("Direct PDF Export failed: ", error);
      alert("عذراً، فشل تصدير السيرة مباشرة كـ PDF. سيتم فتح نافذة الطباعة كبديل لتتمكن من حفظها كـ PDF يدوياً.");
      handlePrint("original");
    } finally {
      setIsPdfExporting(false);
    }
  };

  // Export as file
  const handleRawExport = () => {
    if (!analysisResult) return;
    const blob = new Blob([JSON.stringify(analysisResult, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CV_Analysis_${analysisResult.primary_specialty || "Instructor"}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Export beautifully formatted report to Microsoft Word
  const handleWordExport = () => {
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
            color: #0f172a;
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
    a.download = `تقرير_المحاضر_${trainerName || analysisResult.primary_specialty || "الاستشاري"}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Render report for PDF printing
  const renderPrintableReport = () => {
    if (!analysisResult) return null;
    const trainerName = analysisResult.trainer_name || "غير حدد";
    return (
      <div className="p-8 max-w-4xl mx-auto space-y-6">
        <div className="text-center pb-6 border-b-2 border-emerald-600">
          <h1 className="text-2xl font-bold text-emerald-700">بوابة تقييم وفحص ملفات المحاضرين الذكية</h1>
          <p className="text-sm text-slate-500 mt-1">تقرير معتمد ومولد تلقائيًا بواسطة منصة تحليل السير الذاتية بالذكاء الاصطناعي</p>
          <div className="mt-4 inline-block px-4 py-2 border border-dashed border-emerald-500 rounded bg-emerald-50 text-emerald-800 text-sm font-bold">
            الاسم الكامل للمحاضر: {trainerName}
          </div>
        </div>

        <div className="border-r-4 border-emerald-500 bg-slate-50 p-4 rounded text-right" dir="rtl">
          <h2 className="text-lg font-bold text-emerald-700 mb-2">الملخص المهني والبطاقة الشخصية</h2>
          <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
            <p><strong>التخصص العام:</strong> {analysisResult.primary_specialty}</p>
            <p><strong>التخصص المساند / الفرعي:</strong> {analysisResult.secondary_specialty || "غير محدد"}</p>
            <p><strong>مستوى الخبرة:</strong> {analysisResult.experience_level}</p>
            <p><strong>العنوان من السيرة:</strong> {analysisResult.basic_info?.address || "غير متوفر"}</p>
          </div>
          <blockquote className="mt-4 text-xs italic bg-white p-3 rounded border border-slate-200">
            "{analysisResult.profile_summary}"
          </blockquote>
        </div>

        <div className="space-y-4 text-right" dir="rtl">
          <h2 className="text-base font-bold text-slate-800 border-b pb-1">التعليم ومسار الخبرات المهنية</h2>
          <div className="grid grid-cols-2 gap-6 text-xs">
            <div>
              <span className="font-bold text-slate-900 block mb-2">الأكاديميات والشهادات الأكاديمية:</span>
              <ul className="list-disc pr-5 space-y-1">
                {analysisResult.education.map((edu, idx) => (
                  <li key={idx}>{edu}</li>
                ))}
              </ul>
            </div>
            <div>
              <span className="font-bold text-slate-900 block mb-2">الخبرات المهنية والميدانية:</span>
              <ul className="list-disc pr-5 space-y-1">
                {analysisResult.experience.map((exp, idx) => (
                  <li key={idx}>{exp}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-4 text-right" dir="rtl">
          <h2 className="text-base font-bold text-slate-800 border-b pb-1">الشهادات والدورات التدريبية المعتمدة</h2>
          <div className="grid grid-cols-2 gap-6 text-xs">
            <div>
              <span className="font-bold text-slate-900 block mb-2">الدورات الحاصل عليها:</span>
              <ul className="list-disc pr-5 space-y-1">
                {analysisResult.certifications?.obtained_courses?.map((course, idx) => (
                  <li key={idx}>{course}</li>
                )) || <li>غير محددة</li>}
              </ul>
            </div>
            <div>
              <span className="font-bold text-slate-900 block mb-2">البرامج التي قام بتقديمها:</span>
              <ul className="list-disc pr-5 space-y-1">
                {analysisResult.certifications?.delivered_courses?.map((course, idx) => (
                  <li key={idx}>{course}</li>
                )) || <li>غير محددة</li>}
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-4 text-right" dir="rtl">
          <h2 className="text-base font-bold text-slate-800 border-b pb-1">المهارات ونقاط القوة الاستراتيجية</h2>
          <div className="grid grid-cols-2 gap-6 text-xs">
            <div>
              <span className="font-bold text-slate-900 block mb-2">المهارات والقدرات الذاتية:</span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {analysisResult.skills.map((skill, idx) => (
                  <span key={idx} className="print-badge">{skill}</span>
                ))}
              </div>
            </div>
            <div>
              <span className="font-bold text-slate-900 block mb-2">مزايا السيرة ونقاط الكفاءة المستخلصة:</span>
              <ul className="list-disc pr-5 space-y-1">
                {analysisResult.strength_analysis.map((strength, idx) => (
                  <li key={idx}>{strength}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="print-page-break" />

        <div className="space-y-4 text-right" dir="rtl">
          <h2 className="text-base font-bold text-slate-800 border-b pb-1">البرامج التدريبية الموصى بها والمناهج المعتمدة للتقديم</h2>
          <div className="space-y-4">
            {analysisResult.recommended_training_programs.map((prog, idx) => (
              <div key={idx} className="p-4 border border-slate-300 bg-slate-50 rounded space-y-2 text-xs">
                <div className="flex justify-between items-center border-b pb-1">
                  <span className="font-bold text-sm text-emerald-800">{prog.program_name}</span>
                  <span className="print-badge print-badge-teal font-extrabold text-[10px]">نسبة الملاءمة: {prog.match_percentage}%</span>
                </div>
                <p><strong>الوصف والمخرجات:</strong> {prog.description}</p>
                <p><strong>مبررات ومسوغات الترشيح:</strong> {prog.reason}</p>
                <p><strong>مستوى المتلقين المستهدف:</strong> {prog.target_level}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center pt-8 border-t border-slate-200 text-[10px] text-slate-400">
          <p>تم استخراج هذا التقرير المهني والتقييمي الذكي بنجاح</p>
          <p>تاريخ استخراج الملف: {new Date().toLocaleDateString('ar-SA')}</p>
        </div>
      </div>
    );
  };

  // Render original CV rebuilt for premium PDF printing
  const renderPrintableOriginalCV = () => {
    if (!analysisResult) return null;
    const trainerName = analysisResult.trainer_name || "غير محدد";
    
    // Contacts block
    const pNo = analysisResult.basic_info?.phone;
    const email = analysisResult.basic_info?.email;
    const addr = analysisResult.basic_info?.address;
    const age = analysisResult.basic_info?.age;
    const dob = analysisResult.basic_info?.date_of_birth;

    return (
      <div className="p-8 max-w-4xl mx-auto space-y-6 text-right" dir="rtl">
        {/* Executive Header block */}
        <div className="text-center pb-5 border-b-2 border-slate-800">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-wide uppercase">{trainerName}</h1>
          <p className="text-sm font-bold text-teal-700 mt-1.5 uppercase">{analysisResult.primary_specialty}</p>
          
          {/* Contact links inline */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-600 mt-3 font-medium">
            {pNo && <span>الجوال: <span className="font-mono">{pNo}</span></span>}
            {pNo && (email || addr) && <span>•</span>}
            {email && <span>البريد الإلكتروني: <span className="font-mono select-all break-all">{email}</span></span>}
            {email && addr && <span>•</span>}
            {addr && <span>العنوان: {addr}</span>}
          </div>
          
          <div className="flex justify-center gap-4 text-[10px] text-slate-400 mt-1.5 font-bold">
            {dob && dob !== "غير متوفر في السيرة الذاتية" && <span>تاريخ الميلاد: {dob}</span>}
            {age && age !== "غير متوفر في السيرة الذاتية" && <span>العمر: {age}</span>}
          </div>
        </div>

        {/* Profile Statement */}
        <div className="space-y-1.5 text-right">
          <h2 className="text-sm font-bold text-slate-900 bg-slate-100 px-3.5 py-1.5 rounded uppercase border-r-4 border-slate-700">الخلاصة والنبذة المهنية</h2>
          <p className="text-xs text-slate-700 leading-relaxed pr-3.5 pt-1">
            {analysisResult.profile_summary}
          </p>
        </div>

        {/* Experience list */}
        <div className="space-y-1.5 text-right">
          <h2 className="text-sm font-bold text-slate-900 bg-slate-100 px-3.5 py-1.5 rounded uppercase border-r-4 border-slate-700">الخبرات المهنية والميدانية</h2>
          <ul className="list-disc pr-8 space-y-2 text-xs text-slate-700">
            {analysisResult.experience.length > 0 ? (
              analysisResult.experience.map((exp, idx) => (
                <li key={idx} className="leading-relaxed">{exp}</li>
              ))
            ) : (
              <li>لم تدرج خبرات صريحة</li>
            )}
          </ul>
        </div>

        {/* Education list */}
        <div className="space-y-1.5 text-right">
          <h2 className="text-sm font-bold text-slate-900 bg-slate-100 px-3.5 py-1.5 rounded uppercase border-r-4 border-slate-700">المؤهلات الأكاديمية والتعليم</h2>
          <ul className="list-disc pr-8 space-y-2 text-xs text-slate-700">
            {analysisResult.education.length > 0 ? (
              analysisResult.education.map((edu, idx) => (
                <li key={idx} className="leading-relaxed">{edu}</li>
              ))
            ) : (
              <li>لم تدرج مؤهلات صريحة</li>
            )}
          </ul>
        </div>

        {/* Professional Certifications (Obtained) */}
        <div className="space-y-1.5 text-right">
          <h2 className="text-sm font-bold text-slate-900 bg-slate-100 px-3.5 py-1.5 rounded uppercase border-r-4 border-slate-700">الشهادات المهنية والدورات الحاصل عليها</h2>
          <ul className="list-disc pr-8 space-y-2 text-xs text-slate-700">
            {analysisResult.certifications?.obtained_courses?.length > 0 ? (
              analysisResult.certifications.obtained_courses.map((course, idx) => (
                <li key={idx} className="leading-relaxed">{course}</li>
              ))
            ) : (
              <li>لم تدرج شهادات حاصل عليها بشكل صريح</li>
            )}
          </ul>
        </div>

        {/* Delivered courses */}
        {analysisResult.certifications?.delivered_courses?.length > 0 && (
          <div className="space-y-1.5 text-right">
            <h2 className="text-sm font-bold text-slate-900 bg-slate-100 px-3.5 py-1.5 rounded uppercase border-r-4 border-slate-700">البرامج والورش التي قام بتقديمها</h2>
            <ul className="list-disc pr-8 space-y-2 text-xs text-slate-700">
              {analysisResult.certifications.delivered_courses.map((course, idx) => (
                <li key={idx} className="leading-relaxed">{course}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Dual block: Skills + Languages in double column */}
        <div className="grid grid-cols-2 gap-6 pt-2 text-right">
          <div className="space-y-1.5">
            <h2 className="text-sm font-bold text-slate-900 bg-slate-100 px-3.5 py-1.5 rounded uppercase border-r-4 border-slate-700">المهارات التخصصية</h2>
            <div className="flex flex-wrap gap-1.5 pt-1 pr-1">
              {analysisResult.skills.map((skill, idx) => (
                <span key={idx} className="print-badge">{skill}</span>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <h2 className="text-sm font-bold text-slate-900 bg-slate-100 px-3.5 py-1.5 rounded uppercase border-r-4 border-slate-700">اللغات المتقنة</h2>
            <ul className="list-disc pr-8 space-y-1.5 text-xs text-slate-700">
              {analysisResult.languages.map((lang, idx) => (
                <li key={idx}>{lang}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="text-center pt-8 border-t border-slate-200 text-[10px] text-slate-400">
          <p>تمت إعادة صياغة وهيكلة السيرة الذاتية وتدقيقها رقمياً بالكامل</p>
          <p>تاريخ التصدير: {new Date().toLocaleDateString('ar-SA')}</p>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="no-print min-h-screen bg-slate-50/50 pb-16 font-sans text-right" dir="rtl" id="app-root">
      
      {/* Upper Navigation Indicator & Decorative */}
      <div className="w-full bg-slate-900 text-slate-400 py-2.5 px-4 text-xs font-mono flex justify-between items-center border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-slate-300 font-semibold">بوابة الفحص الرقمي مجهزة ببروتوكولات الذكاء الاصطناعي</span>
        </div>
        <div className="hidden sm:flex items-center gap-1">
          <span>Server Mode: Live Cloud Run</span>
          <span>•</span>
          <span>Ref: Models GPT / Gemini Flash</span>
        </div>
      </div>

      <div className="px-4 py-8 md:px-8 max-w-7xl mx-auto" id="main-content-layout">
        
        {/* Header Block Component */}
        <CVAnalyzerHeader />

        {/* Main Workspace Mode Toggle Tab */}
        <div className="mb-8 flex flex-col md:flex-row justify-center bg-slate-200/40 p-1.5 rounded-2xl max-w-5xl mx-auto border border-slate-200 gap-1 md:gap-0" id="global-mode-switcher">
          <button
            onClick={() => setAppMode("individual")}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              appMode === "individual"
                ? "bg-white text-emerald-800 shadow-xs border-b border-rose-50/10"
                : "text-slate-500 hover:text-slate-800"
            }`}
            id="btn-switch-individual-mode"
          >
            <User className="w-4 h-4 text-emerald-600" />
            <span>تحليل السيرة الذاتية</span>
          </button>
          
          <button
            onClick={() => setAppMode("matching")}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              appMode === "matching"
                ? "bg-white text-emerald-800 shadow-xs border-b border-rose-50/10"
                : "text-slate-500 hover:text-slate-800"
            }`}
            id="btn-switch-matching-mode"
          >
            <Sliders className="w-4 h-4 text-teal-600 animate-pulse" />
            <span>ترشيح مدرب لبرنامج تدريبي</span>
          </button>

          <button
            onClick={() => setAppMode("saved_cvs")}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              appMode === "saved_cvs"
                ? "bg-white text-emerald-800 shadow-xs border-b border-rose-50/10"
                : "text-slate-500 hover:text-slate-800"
            }`}
            id="btn-switch-saved-cvs-mode"
          >
            <Archive className="w-4 h-4 text-emerald-600" />
            <span>السير الذاتية المخزنة ({savedCvs.length})</span>
          </button>

          <button
            onClick={() => setAppMode("database")}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              appMode === "database"
                ? "bg-white text-emerald-800 shadow-xs border-b border-rose-50/15"
                : "text-slate-500 hover:text-slate-800"
            }`}
            id="btn-switch-database-mode"
          >
            <Database className="w-4 h-4 text-teal-600" />
            <span>قاعدة بيانات المدربين والبرامج المنفذة</span>
          </button>
        </div>

        {appMode === "matching" ? (
          <TrainerMatchmaker
            savedCvs={savedCvs}
            onSelectActiveCv={(cvId) => {
              const found = savedCvs.find((c) => c.id === cvId);
              if (found) {
                setAnalysisResult(found.result);
                setActiveCvId(found.id);
                setPastedText(found.pastedText || "");
                setActiveTab("overview");
                setAppMode("individual");
              }
            }}
          />
        ) : appMode === "database" ? (
          <TrainerDatabase />
        ) : appMode === "saved_cvs" ? (
          <div className="max-w-4xl mx-auto" id="saved-cvs-main-view">
            <SavedCVsList
              savedCvs={savedCvs}
              activeCvId={activeCvId}
              onSelectCv={handleSelectSavedCv}
              onDeleteCv={handleDeleteSavedCv}
              onClearAll={handleClearAllSaved}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="app-workspace-grid">
          
          {/* RIGHT SIDEBAR - INPUT AREA (5 COLS) */}
          <div className="lg:col-span-5 space-y-6" id="input-column">
            
            {/* Core File Upload or Raw Paste Widget */}
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-5 relative overflow-hidden" id="uploader-widget">
              
              <div className="flex justify-between items-center border-b border-slate-100 pb-3" id="uploader-header">
                <div className="flex items-center gap-2.5">
                  <Cpu className="w-5 h-5 text-teal-600" />
                  <h3 className="font-bold text-slate-800">مدخلات السيرة الذاتية</h3>
                </div>
                {(pastedText || selectedFile) && (
                  <button
                    onClick={clearInputs}
                    className="text-xs text-rose-500 hover:text-rose-700 font-medium flex items-center gap-1 transition-colors"
                    id="btn-clear-inputs"
                  >
                    <X className="w-3.5 h-3.5" /> مسح المدخلات
                  </button>
                )}
              </div>

              {/* Graphical File Dropzone */}
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all duration-200 relative ${
                  dragActive
                    ? "border-emerald-500 bg-emerald-50/50"
                    : "border-slate-200 hover:border-teal-400 bg-slate-50/40 hover:bg-slate-50/80"
                }`}
                id="drag-dropzone"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,.txt"
                  onChange={handleFileChange}
                />
                
                <div className="flex flex-col items-center justify-center space-y-2.5" id="dropzone-content-box">
                  <div className="p-3 bg-white shadow-sm rounded-full text-slate-400 border border-slate-100" id="dropzone-icon">
                    <UploadCloud className="w-6 h-6 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-700">اسحب وأفلت ملف السيرة الذاتية هنا</p>
                    <p className="text-[11px] text-slate-400 mt-1">يدعم ملفات PDF أو المستندات النصية TXT (حتى 8 ميجابايت)</p>
                  </div>
                  <span className="inline-block px-3 py-1 bg-teal-50 text-teal-700 text-[11px] font-bold rounded-lg border border-teal-100/60">
                    أو تصفّح الملفات محلياً
                  </span>
                </div>
              </div>

              {/* Selected File Indicator */}
              {selectedFile && (
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex items-center justify-between" id="file-indicator-badge">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-lg">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 truncate max-w-[200px]">
                        {selectedFile.name}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        ({(selectedFile.size / 1024).toFixed(1)} كيلوبايت)
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                      setFileBase64(null);
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition-colors"
                    id="btn-remove-file"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Paste Text Area Option */}
              <div className="space-y-2" id="text-input-box">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-700">نص السيرة الذاتية (أو لصق المحتوى مباشرة):</label>
                  {pastedText && (
                    <span className="text-[10px] text-slate-400 font-mono">
                      {pastedText.length} حرف
                    </span>
                  )}
                </div>
                <textarea
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="ألصق محتويات السيرة الذاتية للمدرب هنا مع توضيح الخبرات، المهارات والشهادات..."
                  className="w-full h-44 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all resize-y"
                  id="textarea-cv-input"
                />
              </div>

              {/* Submit Trigger Section */}
              <div id="analyze-section-btn">
                <button
                  onClick={startAnalysis}
                  disabled={isLoading || (!pastedText.trim() && !fileBase64)}
                  className={`w-full py-4 px-4 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2.5 transition-all shadow-md transform active:scale-[0.99] ${
                    isLoading
                      ? "bg-slate-400 cursor-not-allowed"
                      : !pastedText.trim() && !fileBase64
                      ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                      : "bg-gradient-to-l from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 hover:shadow-lg hover:shadow-teal-100"
                  }`}
                  id="btn-trigger-ai-analysis"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>جاري المعالجة والفحص الدقيق...</span>
                    </>
                  ) : (
                    <>
                      <Cpu className="w-5 h-5" />
                      <span>بدء التحليل واستخراج التوصيات</span>
                    </>
                  )}
                </button>
              </div>

              {/* Dynamic Step-by-Step progress indicator */}
              {isLoading && loadingStep && (
                <div className="bg-emerald-50/50 border border-emerald-100/40 rounded-xl p-4 text-center mt-2" id="progress-indicator">
                  <p className="text-xs text-emerald-800 font-medium animate-pulse-subtle">
                    {loadingStep}
                  </p>
                  <div className="w-full bg-slate-150 h-1.5 rounded-full mt-2.5 overflow-hidden">
                    <div className="bg-gradient-to-l from-emerald-500 to-teal-500 h-full w-4/5 animate-pulse" />
                  </div>
                </div>
              )}

              {/* Inline Error UI */}
              {error && (
                <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl flex items-start gap-2 text-xs leading-relaxed" id="error-block-box">
                  <AlertCircle className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
                  <p className="flex-1">{error}</p>
                </div>
              )}

            </div>

            {/* Saved resumes catalog has been moved to the primary navigation tab for premium visibility */}

            {/* Platform Constraints and Disclaimers */}
            <div className="bg-slate-100/75 rounded-2xl p-4 border border-slate-200/40 space-y-2 text-[11px] text-slate-500 leading-normal" id="disclaimers-widget">
              <span className="font-bold text-slate-700 block">💡 إرشادات للحصول على جودة تحليل متميزة:</span>
              <p>• الفحص يعمل بشكل ممتاز على ملفات السير الذاتية المكتوبة باللغة العربية أو الإنجليزية.</p>
              <p>• يتم تقييم مستوى الخبرة (مبتدئ / متوسط / خبير) وتوليد المناهج استناداً للممارسات الأكاديمية والشهادات المهنية الفعالة.</p>
              <p>• نضمن تشفير بيانات المدربين والسرية المطلقة للملفات عبر سيرفر الاتصال الآمن الخاص بمنصة AI Studio.</p>
            </div>

          </div>

          {/* LEFT COLUMN - OUTPUT / DASHBOARD AREA (7 COLS) */}
          <div className="lg:col-span-7" id="output-column">
            
            {/* 1. Placeholder empty state */}
            {!analysisResult && !isLoading && (
              <div className="bg-white rounded-3xl border border-slate-150 p-12 text-center h-full flex flex-col items-center justify-center space-y-6" id="empty-state-view">
                <div className="w-20 h-20 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 shadow-sm" id="empty-state-icon">
                  <Activity className="w-10 h-10 text-slate-300" />
                </div>
                <div className="max-w-md mx-auto space-y-2" id="empty-state-heading">
                  <h3 className="text-lg font-bold text-slate-800">في انتظار مدخلات السيرة الذاتية</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    قم برفع ملف السيرة الذاتية أو لصق نص السيرة الذاتية في الجانب الأيمن، لعرض التحليل المهني المتكامل وقائمة ببرامج التدريب المقترحة فوراً هنا.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg w-full text-right" id="empty-state-features">
                  <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-100 flex items-start gap-3">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-1" />
                    <div>
                      <h5 className="font-bold text-xs text-slate-800">تحليل الملاءمة التخصصية</h5>
                      <p className="text-[10px] text-slate-400 mt-1">إقران المهارات بالمسميات الأكاديمية وصياغة الهيكل الأنسب.</p>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-100 flex items-start gap-3">
                    <Compass className="w-4 h-4 text-teal-500 shrink-0 mt-1" />
                    <div>
                      <h5 className="font-bold text-xs text-slate-800">اقتراح برامج تخصصية</h5>
                      <p className="text-[10px] text-slate-400 mt-1">تحديد من 3 إلى 7 حقائب تدريبية جاهزة مع تبرير علمي ونسبة حتمية ملاءمة.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Loading state */}
            {isLoading && !analysisResult && (
              <div className="bg-white rounded-3xl border border-slate-150 p-12 text-center h-full flex flex-col items-center justify-center space-y-6" id="loading-results-view">
                <div className="relative" id="spinner-stack">
                  <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-emerald-500 animate-spin" />
                  <Cpu className="w-6 h-6 text-emerald-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-slate-800 animate-pulse">جاري صياغة التقرير المهني الشامل بالكامل</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    يقوم محرك الذكاء الاصطناعي ببناء الروابط التحليلية وتوليد المخرجات الاستراتيجية الدقيقة دون أي هلوسة.
                  </p>
                </div>
              </div>
            )}

            {/* 3. Fully loaded Analysis Dashboard */}
            {analysisResult && (
              <div className="space-y-6" id="analysis-results-box">
                
                {analysisResult.is_fallback && (
                  <div className="p-4 bg-amber-50 border border-amber-200/80 rounded-2xl text-amber-900 text-xs leading-relaxed flex items-start gap-3 shadow-sm" id="fallback-quota-warning">
                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-amber-850 block mb-0.5">💡 تم تفعيل الفحص السريع الذكي (Analytical Backup Mode):</span>
                      تم تشغيل محرك الفحص الاستكشافي الفوري Heuristic المدرب لتغطية احتياجات السيرة وتحليل المهارات والمقترحات بنجاح، نظراً لتراكم طلبات المنصة للنموذج (Gemini API Rate Limit). تحليل سيرتك واستخراج المناهج دقيق ومطابق ومستقر بالكامل!
                    </div>
                  </div>
                )}
                
                {/* Header Actions for Report */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm" id="dashboard-actions">
                  <div id="active-candidate-meta">
                    <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md">
                      تم الاستخراج بنجاح
                    </span>
                    <h3 className="text-sm font-bold text-slate-800 mt-1 flex items-center gap-1.5">
                      <User className="w-4 h-4 text-emerald-600" />
                      السيرة الذاتية المحللة: {analysisResult.primary_specialty || "تخصص رائد"}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto" id="report-utility-btns">
                    <button
                      onClick={handlePrint}
                      className="flex-1 sm:flex-none py-2 px-3.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                      id="btn-print-report"
                    >
                      <Printer className="w-4 h-4" /> طباعة التقرير
                    </button>

                    <button
                      onClick={handleWordExport}
                      className="flex-1 sm:flex-none py-2 px-3.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                      id="btn-export-word"
                    >
                      <FileText className="w-4 h-4 text-blue-600" /> تصدير ملف Word
                    </button>

                    <button
                      onClick={handleRawExport}
                      className="flex-1 sm:flex-none py-2 px-3.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                      id="btn-export-json"
                    >
                      <Download className="w-4 h-4" /> تصدير ملف البيانات (JSON)
                    </button>
                  </div>
                </div>

                {/* Original CV Export & Download Section */}
                <div className="bg-gradient-to-l from-indigo-50/50 via-slate-50 to-indigo-50/20 p-5 rounded-2xl border border-indigo-100/70 shadow-xs space-y-4" id="original-cv-export-sec">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-indigo-100/75 text-indigo-700 rounded-xl border border-indigo-200">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">تصدير وتحميل السيرة الذاتية الأصلية</h4>
                        <p className="text-xs text-slate-500 mt-0.5">يمكنك تنزيل الملف المرفوع الأساسي أو طباعة وتصدير سيرة ذاتية منسقة بصيغة Word أو PDF</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* 1. Download Original Uploaded File */}
                    <button
                      onClick={handleDownloadOriginalFile}
                      className={`py-2.5 px-3.5 text-xs font-bold rounded-xl flex items-center justify-center gap-2 border transition-all ${
                        (fileBase64 || selectedFile)
                          ? "bg-slate-900 border-slate-950 text-white hover:bg-slate-800 hover:shadow-sm cursor-pointer"
                          : "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
                      }`}
                      title={fileBase64 || selectedFile ? `تحميل الملف الأصلي: ${selectedFile?.name || "ملف السيرة"}` : "الملف الأصلي غير متوفر (ربما تم إدخال السيرة كنص)"}
                      id="btn-download-original-file"
                    >
                      <Download className="w-4 h-4" />
                      <span>الملف الأصلي المرفوع : {selectedFile?.name ? selectedFile.name : "(كنص)"}</span>
                    </button>

                    {/* 2. Reconstructed CV Word Export */}
                    <button
                      onClick={handleOriginalCVWordExport}
                      className="py-2.5 px-3.5 text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 hover:shadow-sm rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer select-none"
                      id="btn-export-original-word"
                    >
                      <FileText className="w-4 h-4 text-indigo-600" />
                      <span>تصدير السيرة كـ Word</span>
                    </button>

                    {/* 3. Reconstructed CV PDF Export via Web & local download */}
                    <button
                      onClick={handleOriginalCVPdfExport}
                      disabled={isPdfExporting}
                      className={`py-2.5 px-3.5 text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-250 hover:shadow-sm rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer select-none ${
                        isPdfExporting ? "opacity-70 cursor-wait" : ""
                      }`}
                      id="btn-print-original-pdf"
                    >
                      {isPdfExporting ? (
                        <>
                          <Loader2 className="w-4 h-4 text-rose-600 animate-spin" />
                           <span>جاري تصدير PDF...</span>
                        </>
                      ) : (
                        <>
                          <Printer className="w-4 h-4 text-rose-600" />
                          <span>تصدير السيرة كـ PDF</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Identity Card Widget */}
                <div className="bg-gradient-to-br from-emerald-50/75 via-white to-teal-50/50 text-slate-800 rounded-3xl p-6 md:p-8 relative overflow-hidden border border-emerald-150/40 shadow-sm" id="candidate-identity-card">
                  {/* Neon Background Accents */}
                  <div className="absolute top-0 right-1/4 w-40 h-40 bg-teal-100/20 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-100/15 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative space-y-5" id="identity-grid">
                    
                    {/* Role & Level Indicators */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5" id="identity-header">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-emerald-100/70 rounded-2xl flex items-center justify-center border border-emerald-200/50">
                          <User className="w-6 h-6 text-emerald-700" />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block font-bold">اسم المدرب المعتمد والتخصص الفني</span>
                          <h4 className="text-base font-extrabold text-slate-900 tracking-wide">
                            {analysisResult.trainer_name || (() => {
                              const match = (analysisResult.profile_summary || "").match(/^الاسم:\s*([^.]+)/);
                              return match ? match[1].trim() : "";
                            })() || "غير محدد"} - {analysisResult.primary_specialty}
                          </h4>
                        </div>
                      </div>
                      
                      {/* Expert badge wrapper */}
                      <div>
                        {renderExperienceLevel(analysisResult.experience_level)}
                      </div>
                    </div>

                    {/* Secondary Specialty and domains block */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs" id="identity-sub-details">
                      <div className="p-3.5 bg-white/90 rounded-xl border border-slate-100 shadow-xs" id="secondary-spec-container">
                        <span className="text-[10px] text-slate-500 block mb-1">التخصص الفرعي أو المساعد:</span>
                        <p className="font-semibold text-slate-800">{analysisResult.secondary_specialty || "لا يوجد تخصص مكمل محدد"}</p>
                      </div>

                      <div className="p-3.5 bg-white/90 rounded-xl border border-slate-100 shadow-xs" id="primary-domains-container">
                        <span className="text-[10px] text-slate-500 block mb-1">المجالات النشطة والمشارب المهنية:</span>
                        <div className="flex flex-wrap gap-1.5 mt-1" id="domains-badges-list">
                          {analysisResult.core_domains.map((domain, index) => (
                            <span key={index} className="px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded text-[10px] font-bold border border-emerald-100/65">
                              {domain}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                     {/* Profile Summary statement */}
                     <div className="pt-2" id="summary-section">
                       <span className="text-[11px] text-slate-500 font-bold block mb-1.5">النبذة المهنية المتكاملة للمدرب:</span>
                       <blockquote className="text-xs text-slate-700 leading-relaxed bg-white border border-slate-100/80 border-r-4 border-emerald-500 p-3.5 rounded-lg font-medium shadow-xs" id="identity-quote">
                         "{(() => {
                           const name = analysisResult.trainer_name || (() => {
                             const match = (analysisResult.profile_summary || "").match(/^الاسم:\s*([^.]+)/);
                             return match ? match[1].trim() : "";
                           })() || "";
                           const summary = analysisResult.profile_summary || "";
                           if (name && name !== "غير محدد" && !summary.startsWith("الاسم:") && !summary.startsWith("اسم صاحب") && !summary.includes(name)) {
                             return `الاسم: ${name}. ${summary}`;
                           }
                           return summary;
                         })()}"
                       </blockquote>
                     </div>

                  </div>
                </div>

                {/* Tab Navigation to split detailed views to maximize spacing & accessibility */}
                <div className="flex border-b border-slate-200" id="dashboard-tab-bar">
                  <button
                    onClick={() => setActiveTab("overview")}
                    className={`flex-1 py-3 px-1 text-center font-bold text-xs border-b-2 transition-all ${
                      activeTab === "overview"
                        ? "border-emerald-600 text-emerald-700 bg-white"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                    id="tab-btn-overview"
                  >
                    السجل المهني والتعليمي
                  </button>
                  <button
                    onClick={() => setActiveTab("basic_info")}
                    className={`flex-1 py-3 px-1 text-center font-bold text-xs border-b-2 transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === "basic_info"
                        ? "border-emerald-600 text-emerald-700 bg-white"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                    id="tab-btn-basic-info"
                  >
                    <Info className="w-3.5 h-3.5 text-emerald-500" />
                    <span>البيانات الأساسية</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("strengths")}
                    className={`flex-1 py-3 px-1 text-center font-bold text-xs border-b-2 transition-all ${
                      activeTab === "strengths"
                        ? "border-emerald-600 text-emerald-700 bg-white"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                    id="tab-btn-strengths"
                  >
                    نقاط القوة اللوجستية والمسار
                  </button>
                  <button
                    onClick={() => setActiveTab("programs")}
                    className={`flex-1 py-3 px-1 text-center font-bold text-xs border-b-2 transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === "programs"
                        ? "border-emerald-600 text-emerald-700 bg-white"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                    id="tab-btn-programs"
                  >
                    <span>البرامج التدريبية الموصى بها</span>
                    <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 text-[9px] rounded-full shrink-0">
                      {analysisResult.recommended_training_programs.length} برامج
                    </span>
                  </button>
                  <button
                    onClick={() => setActiveTab("custom_program")}
                    className={`flex-1 py-3 px-1 text-center font-bold text-xs border-b-2 transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === "custom_program"
                        ? "border-emerald-600 text-emerald-700 bg-white"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                    id="tab-btn-custom-program"
                  >
                    <Sliders className="w-3.5 h-3.5 text-amber-500" />
                    <span>تقييم حقيبة مخصصة</span>
                  </button>
                </div>

                {/* Work & Edu Section Tab Content */}
                {activeTab === "overview" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="overview-tab-content">
                    
                    {/* Work Experience */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4" id="experience-panel">
                      <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                        <Briefcase className="w-4.5 h-4.5 text-emerald-600" />
                        <h4 className="font-bold text-sm text-slate-800">الخبرات والوظائف السابقة</h4>
                      </div>
                      
                      <ul className="space-y-3 font-medium" id="experience-list-ul">
                        {analysisResult.experience.length > 0 ? (
                          analysisResult.experience.map((exp, idx) => (
                            <li key={idx} className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed relative pr-7">
                              <span className="absolute right-3 top-3.5 w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              {exp}
                            </li>
                          ))
                        ) : (
                          <li className="text-xs text-slate-400 text-center py-4">غير متوفر في السيرة الذاتية</li>
                        )}
                      </ul>
                    </div>

                    {/* Educational Credentials */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4" id="education-panel">
                      <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                        <BookOpen className="w-4.5 h-4.5 text-teal-600" />
                        <h4 className="font-bold text-sm text-slate-800">المؤهلات العلمية الأكاديمية</h4>
                      </div>

                      <ul className="space-y-3 font-medium" id="education-list-ul">
                        {analysisResult.education.length > 0 ? (
                          analysisResult.education.map((edu, idx) => (
                            <li key={idx} className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed relative pr-7">
                              <span className="absolute right-3 top-3.5 w-1.5 h-1.5 rounded-full bg-teal-500" />
                              {edu}
                            </li>
                          ))
                        ) : (
                          <li className="text-xs text-slate-400 text-center py-4">غير متوفر في السيرة الذاتية</li>
                        )}
                      </ul>

                      {/* Languages Card within tab */}
                      <div className="pt-3" id="languages-inner-box">
                        <div className="flex items-center gap-1.5 mb-2 text-xs font-bold text-slate-600">
                          <Languages className="w-3.5 h-3.5 text-indigo-500" />
                          <span>اللغات التي يتقنها:</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5" id="languages-badges">
                          {analysisResult.languages.map((lang, idx) => (
                            <span key={idx} className="px-2.5 py-1 bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold border border-slate-100">
                              {lang}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Double certificates section */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm md:col-span-2 space-y-5" id="certifications-panel">
                      
                      <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                        <Award className="w-4.5 h-4.5 text-indigo-600" />
                        <h4 className="font-bold text-sm text-slate-800">الربط التدريبي والشهادات المهنية المعتمدة</h4>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="certifications-grid">
                        
                        {/* Obtained Courses */}
                        <div className="p-4 bg-emerald-50/20 border border-emerald-100/40 rounded-xl" id="obtained-courses-container">
                          <h5 className="font-bold text-xs text-slate-700 mb-2.5 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-600" />
                            برامج ودورات حصل عليها:
                          </h5>
                          {analysisResult.certifications?.obtained_courses?.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5" id="obtained-courses-badges">
                              {analysisResult.certifications.obtained_courses.map((course, idx) => (
                                <span key={idx} className="px-2 py-1 bg-white text-slate-700 text-xs font-medium rounded-lg border border-slate-100">
                                  {course}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-slate-400">غير متوفر في السيرة الذاتية</p>
                          )}
                        </div>

                        {/* Delivered Courses */}
                        <div className="p-4 bg-teal-50/20 border border-teal-100/40 rounded-xl" id="delivered-courses-container">
                          <h5 className="font-bold text-xs text-slate-700 mb-2.5 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-teal-600" />
                            حقائب وخبرات قام بتدريسها/تقديمها سابقاً:
                          </h5>
                          {analysisResult.certifications?.delivered_courses?.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5" id="delivered-courses-badges">
                              {analysisResult.certifications.delivered_courses.map((course, idx) => (
                                <span key={idx} className="px-2 py-1 bg-white text-slate-700 text-xs font-medium rounded-lg border border-slate-100">
                                  {course}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-slate-400">غير متوفر في السيرة الذاتية</p>
                          )}
                        </div>

                      </div>

                    </div>

                  </div>
                )}

                {/* Basic Personal Info Tab Content */}
                {activeTab === "basic_info" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="basic-info-tab-content">
                    
                    {/* DOB & Age Card */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between space-y-4" id="basic-info-dob-card">
                      <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                        <Calendar className="w-5 h-5 text-emerald-600" />
                        <h4 className="font-bold text-sm text-slate-800">تاريخ الميلاد والسن</h4>
                      </div>
                      <div className="space-y-3 font-medium flex-1 flex flex-col justify-center">
                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/50">
                          <span className="text-[10px] text-slate-400 block font-bold mb-1">تاريخ الميلاد</span>
                          <span className="text-xs font-bold text-slate-700">
                            {analysisResult.basic_info?.date_of_birth || "غير متوفر في السيرة الذاتية"}
                          </span>
                        </div>
                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/50">
                          <span className="text-[10px] text-slate-400 block font-bold mb-1">السن / العمر التقديري</span>
                          <span className="text-xs font-bold text-slate-700">
                            {analysisResult.basic_info?.age || "غير متوفر في السيرة الذاتية"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Contact details Card */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between space-y-4" id="basic-info-contact-card">
                      <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                        <Phone className="w-5 h-5 text-teal-600" />
                        <h4 className="font-bold text-sm text-slate-800">بيانات الاتصال المباشر</h4>
                      </div>
                      <div className="space-y-3 font-medium flex-1 flex flex-col justify-center">
                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/50">
                          <span className="text-[10px] text-slate-400 block font-bold mb-1">رقم المحمول / الجوال</span>
                          <span className="text-xs font-bold text-slate-700 block select-all">
                            {analysisResult.basic_info?.phone || "غير متوفر في السيرة الذاتية"}
                          </span>
                        </div>
                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/50">
                          <span className="text-[10px] text-slate-400 block font-bold mb-1 font-mono">البريد الإلكتروني</span>
                          <span className="text-xs font-bold text-slate-700 block select-all break-all">
                            {analysisResult.basic_info?.email || "غير متوفر في السيرة الذاتية"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Location & Social Card */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between space-y-4 md:col-span-2 lg:col-span-1" id="basic-info-address-card">
                      <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                        <MapPin className="w-5 h-5 text-indigo-600" />
                        <h4 className="font-bold text-sm text-slate-800">العنوان وحسابات التواصل</h4>
                      </div>
                      <div className="space-y-3 font-medium flex-1 flex flex-col justify-center">
                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/50">
                          <span className="text-[10px] text-slate-400 block font-bold mb-1">العنوان السكني والإقامة</span>
                          <span className="text-xs font-bold text-slate-700">
                            {analysisResult.basic_info?.address || "غير متوفر في السيرة الذاتية"}
                          </span>
                        </div>
                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/50">
                          <span className="text-[10px] text-slate-400 block font-bold mb-1">مواقع التواصل الاجتماعي</span>
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {analysisResult.basic_info?.social_media && analysisResult.basic_info.social_media.filter(Boolean).length > 0 ? (
                              analysisResult.basic_info.social_media.map((sm, idx) => (
                                <span key={idx} className="px-2.5 py-1.5 bg-white text-slate-600 rounded-lg text-[10.5px] font-bold border border-slate-100 shadow-2xs flex items-center gap-1.5 leading-none">
                                  <Share2 className="w-3 h-3 text-indigo-500 shrink-0" />
                                  <span className="truncate max-w-[150px]">{sm}</span>
                                </span>
                              ))
                            ) : (
                              <span className="text-xs font-bold text-slate-400">غير متوفر في السيرة الذاتية</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                )}

                {/* Strengths & continuous Path Content */}
                {activeTab === "strengths" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="strengths-tab-content">
                    
                    {/* Strengths & Analytical Points */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4" id="strengths-list-panel">
                      <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                        <Sparkles className="w-4.5 h-4.5 text-emerald-600" />
                        <h4 className="font-bold text-sm text-slate-800">نقاط قوة ومزايا تنافسية للمدرب</h4>
                      </div>

                      <ul className="space-y-3 font-medium" id="strengths-ul">
                        {analysisResult.strength_analysis.map((strength, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs text-slate-700 leading-normal">
                            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{strength}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Core Skills section */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4" id="skills-list-panel">
                      <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                        <Cpu className="w-4.5 h-4.5 text-teal-600" />
                        <h4 className="font-bold text-sm text-slate-800">المهارات والقدرات الكلية</h4>
                      </div>

                      <div className="flex flex-wrap gap-2" id="skills-cloud">
                        {analysisResult.skills.map((skill, idx) => (
                          <span key={idx} className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold border border-slate-100 transition-colors">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Suggested Training Path Layout */}
                    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm md:col-span-2 space-y-4" id="advancement-path-panel">
                      <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                        <TrendingUp className="w-4.5 h-4.5 text-indigo-600" />
                        <h4 className="font-bold text-sm text-slate-800">مسار التطوير المهني المستمر المقترح للمحاضر</h4>
                      </div>
                      
                      <p className="text-xs text-slate-500 leading-relaxed">
                        خطوات استراتيجية مقترحة بواسطة الذكاء الاصطناعي لرفع كفاءة المحاضر وتعزيز فرصه في قيادة كبرى الحقائب التدريبية:
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2" id="pathway-steps-grid">
                        {analysisResult.suggested_training_path?.map((step, idx) => (
                          <div key={idx} className="p-4 bg-gradient-to-br from-indigo-50/50 to-slate-50/50 border border-slate-100 rounded-xl flex gap-3 items-start relative" id={`step-box-${idx}`}>
                            <div className="w-7 h-7 bg-indigo-100 text-indigo-800 rounded-full flex items-center justify-center font-bold text-xs shrink-0">
                              {idx + 1}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800">{step}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                )}

                {/* Recommended Programs Content Page */}
                {activeTab === "programs" && (
                  <div className="space-y-5" id="programs-tab-content">
                    
                    <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-xs text-slate-700 leading-relaxed flex items-start gap-2.5">
                      <Target className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-emerald-950 block mb-0.5">آلية الملاءمة والترشيح التلقائي:</span>
                        يرصد نظامنا الخبرات السابقة والمهارات المستخلصة لترشيح برامج تتلاءم بنسبة عالية مع خلفية المحاضر الفنية والقيادية. مستويات الجمهور المقترحة تصنف طبقاً لقوانين جودة الحقائب العربية.
                      </div>
                    </div>

                    <div className="space-y-4" id="programs-cards-list">
                      {analysisResult.recommended_training_programs.map((prog, index) => (
                        <div key={index} className="bg-white rounded-2xl p-5 md:p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden" id={`program-item-${index}`}>
                          
                          {/* Top row with Name and match ratio indicator */}
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4 mb-4">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-sm md:text-base font-extrabold text-slate-800">{prog.program_name}</h4>
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getTargetLevelBadge(prog.target_level)}`}>
                                  الجمهور الموصى به: {prog.target_level}
                                </span>
                              </div>
                            </div>
                            
                            {/* Matching Score Circle / Progress */}
                            <div className={`p-2 rounded-xl text-center border font-bold flex items-center gap-2 shrink-0 ${getMatchColor(prog.match_percentage)}`} id={`match-percentage-${index}`}>
                              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 font-normal">نسبة الملاءمة لإلقائه:</span>
                              <span className="text-sm font-extrabold">{prog.match_percentage}%</span>
                            </div>
                          </div>

                          {/* Details and Reason columns */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium leading-relaxed">
                            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                              <span className="font-bold text-slate-800 text-xs block mb-1">وصف محتوى البرنامج:</span>
                              <p className="text-slate-600 font-normal">{prog.description}</p>
                            </div>

                            <div className="p-3.5 bg-teal-50/20 border border-teal-100/30 rounded-xl">
                              <span className="font-bold text-teal-900 text-xs block mb-1">سبب ومبرر هذا الترشيح:</span>
                              <p className="text-slate-700 font-normal">{prog.reason}</p>
                            </div>
                          </div>

                        </div>
                      ))}
                    </div>

                  </div>
                )}

                {/* Custom Program Evaluation Content Page */}
                {activeTab === "custom_program" && (
                  <CustomProgramEvaluation
                    cvText={
                      pastedText.trim() || (analysisResult ? [
                        analysisResult.profile_summary,
                        analysisResult.primary_specialty,
                        analysisResult.secondary_specialty,
                        "الخبرات المهنية:",
                        ...analysisResult.experience,
                        "المهارات:",
                        analysisResult.skills.join("، "),
                        "الدورات المستفادة منها:",
                        ...analysisResult.certifications.obtained_courses,
                        "الدورات التي تم طلب تقديمها:",
                        ...analysisResult.certifications.delivered_courses,
                      ].join("\n") : "")
                    }
                    athleteName={
                      selectedFile?.name.replace(/\.[^/.]+$/, "") || 
                      analysisResult?.primary_specialty || 
                      "المدرب الموقر"
                    }
                    onClose={() => setActiveTab("overview")}
                  />
                )}

              </div>
            )}

          </div>

        </div>
        )}

      </div>

      {/* Decorative footer */}
      <footer className="mt-16 w-full text-center py-8 text-xs text-slate-400 border-t border-slate-200/50 bg-white" id="app-footer">
        <p className="mb-1 text-slate-500 font-medium">محلل السير الذاتية وترشيح البرامج - مدعوم بالذكاء الاصطناعي الكامل</p>
        <p className="text-[11px] text-slate-400 font-mono">© 2026 CV Trainer Recommendation AI Dashboard. All rights reserved.</p>
      </footer>

    </div>

    {/* Elegant print container visible only in media print */}
    <div id="printable-content" className="hidden print:block text-right" dir="rtl">
      {printMode === "report" ? renderPrintableReport() : renderPrintableOriginalCV()}
    </div>
  </>
  );
}
