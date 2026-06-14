import React, { useState, useEffect } from "react";
import {
  Database,
  Plus,
  Search,
  Trash2,
  Filter,
  CheckCircle,
  X,
  Calendar,
  Phone,
  User,
  Award,
  BookOpen,
  AlertCircle,
  TrendingUp,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  GraduationCap,
  CalendarDays,
  Sparkles,
  Pencil,
  FileText,
  Download,
  Upload
} from "lucide-react";

export interface SessionRecord {
  id: string;
  startDate: string;
  endDate: string;
  rating: number; // 0 - 100
}

export interface ProgramRecord {
  id: string;
  name: string;
  sessions: SessionRecord[];
}

export interface TrainerDatabaseRecord {
  id: string;
  name: string;
  nationalId: string;
  phone: string;
  qualification: string;
  programs: ProgramRecord[];
  originalFileBase64?: string;
  originalFileMimeType?: string;
  originalFileName?: string;
}

const DEFAULT_RECORDS: TrainerDatabaseRecord[] = [
  {
    id: "db-rec-1",
    name: "م. أحمد الشافعي",
    nationalId: "29208150102456",
    phone: "01012345678",
    qualification: "بكالوريوس هندسة برمجيات وتطوير الحلول السحابية",
    programs: [
      {
        id: "p-1-1",
        name: "تطوير الويب المتكامل وتطبيقات الذكاء الاصطناعي التوليدي",
        sessions: [
          {
            id: "s-1-1-1",
            startDate: "2026-05-01",
            endDate: "2026-05-15",
            rating: 94
          },
          {
            id: "s-1-1-2",
            startDate: "2026-05-18",
            endDate: "2026-05-25",
            rating: 96
          }
        ]
      },
      {
        id: "p-1-2",
        name: "أساسيات لغة بايثون للتحليل المتقدم وتطوير خوارزميات التعلم الآلي",
        sessions: [
          {
            id: "s-1-2-1",
            startDate: "2026-04-10",
            endDate: "2026-04-22",
            rating: 88
          }
        ]
      }
    ]
  },
  {
    id: "db-rec-2",
    name: "د. سارة عبد الرحمن",
    nationalId: "29504120108923",
    phone: "01287654321",
    qualification: "دكتوراه في إدارة الموارد البشرية والتطوير القيادي",
    programs: [
      {
        id: "p-2-1",
        name: "الالتحاق بالمهارات القيادية الإبداعية وحل النزاعات المؤسسية والأزمات",
        sessions: [
          {
            id: "s-2-1-1",
            startDate: "2026-04-10",
            endDate: "2026-04-20",
            rating: 97
          }
        ]
      }
    ]
  },
  {
    id: "db-rec-3",
    name: "أ.د. خالد سليم",
    nationalId: "27811230103456",
    phone: "01598765432",
    qualification: "بروفيسور العلوم الدوائية السريرية ورعاية سلامة المرضى",
    programs: [
      {
        id: "p-3-1",
        name: "الجودة والأمان الطبي السريري والبحث العلمي المسند بالدليل",
        sessions: [
          {
            id: "s-3-1-1",
            startDate: "2026-03-05",
            endDate: "2026-03-12",
            rating: 90
          }
        ]
      }
    ]
  }
];

export function TrainerDatabase() {
  const [records, setRecords] = useState<TrainerDatabaseRecord[]>(() => {
    try {
      const saved = localStorage.getItem("cv_trainer_database_programs");
      if (saved) {
        const parsed = JSON.parse(saved);
        // Safely migrate old flat schema
        return parsed.map((item: any) => {
          if (item.programs && Array.isArray(item.programs)) {
            return item;
          }
          // Conversion pattern:
          return {
            id: item.id || "rec-" + Math.random().toString(36).substr(2, 9),
            name: item.name || "اسم غير معروف",
            nationalId: item.nationalId || "29208150102456",
            phone: item.phone || "01012345678",
            qualification: item.qualification || "غير محدد",
            programs: [
              {
                id: "p-" + Math.random().toString(36).substr(2, 9),
                name: item.programName || "البرنامج التدريبي العام",
                sessions: [
                  {
                    id: "s-" + Math.random().toString(36).substr(2, 9),
                    startDate: item.startDate || "2026-05-01",
                    endDate: item.endDate || "2026-05-15",
                    rating: typeof item.rating === "number" ? item.rating : 90
                  }
                ]
              }
            ]
          };
        });
      }
      return DEFAULT_RECORDS;
    } catch {
      return DEFAULT_RECORDS;
    }
  });

  // Save to localStorage whenever records change
  useEffect(() => {
    try {
      localStorage.setItem("cv_trainer_database_programs", JSON.stringify(records));
    } catch (e) {
      console.error("Error saving records to localStorage", e);
    }
  }, [records]);

  // Trainer Expansion State
  const [expandedTrainerId, setExpandedTrainerId] = useState<string | null>(null);

  // Trainer Editing State
  const [editingTrainerId, setEditingTrainerId] = useState<string | null>(null);

  // Custom Delete Confirmation state for sandboxed iframe compatibility
  const [deleteConf, setDeleteConf] = useState<{
    id: string;
    name: string;
    type: "trainer" | "program" | "session";
    programId?: string;
    programName?: string;
    sessionId?: string;
  } | null>(null);

  // Load saved CVs to link each trainer to their original uploaded file
  const [savedCvs, setSavedCvs] = useState<any[]>(() => {
    try {
      const raw = localStorage.getItem("cv_analyzer_saved_cvs");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Keep saved CVs in sync when the component renders or periodically
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const raw = localStorage.getItem("cv_analyzer_saved_cvs");
        if (raw) {
          setSavedCvs(JSON.parse(raw));
        }
      } catch (e) {
        console.error("Error updating savedCvs from localStorage", e);
      }
    };

    // Sync on window focus or storage event
    window.addEventListener("focus", handleStorageChange);
    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("focus", handleStorageChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const handleDownloadOriginalCV = (rec: any) => {
    // 1. Priority 1: Check if the trainer record itself has the original file attached directly (uploaded in the trainer database form)
    if (rec.originalFileBase64 && rec.originalFileMimeType) {
      try {
        const byteCharacters = atob(rec.originalFileBase64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: rec.originalFileMimeType });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = rec.originalFileName || `السيرة_الذاتية_${rec.name}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        triggerAlert(`تم تحميل ملف السيرة الذاتية المرفق للمدرب "${rec.name}" بنجاح.`);
        return;
      } catch (err) {
        console.error("Failed to download original trainer file from base64:", err);
      }
    }

    // 2. Priority 2: Try to match from CV Analyzer saved documents (savedCvs in localStorage)
    const cleanPhone = (p: string) => p.replace(/\D/g, "");
    const recPhone = cleanPhone(rec.phone || "");
    
    let matchedCv = null;
    
    if (recPhone) {
      matchedCv = savedCvs.find(cv => {
        const cvPhone = cleanPhone(cv.result?.basic_info?.phone || "");
        return cvPhone && (cvPhone.endsWith(recPhone) || recPhone.endsWith(cvPhone));
      });
    }

    if (!matchedCv) {
      const cleanName = (n: string) => {
        return n
          .toLowerCase()
          .replace(/^(مهندس|دكتور|أستاذ|م\.|د\.|أ\.د\.|المهندس|الدكتور|أ|د)\s+/, "")
          .replace(/\s+/g, "")
          .trim();
      };
      const recNameCleaned = cleanName(rec.name || "");
      if (recNameCleaned) {
        matchedCv = savedCvs.find(cv => {
          const cvNameCleaned = cleanName(cv.result?.trainer_name || "");
          return cvNameCleaned && (cvNameCleaned.includes(recNameCleaned) || recNameCleaned.includes(cvNameCleaned));
        });
      }
    }

    // Download execution based on matched CV
    if (matchedCv) {
      // If we have original base64 and mime type
      if (matchedCv.originalFileBase64 && matchedCv.originalFileMimeType) {
        try {
          const byteCharacters = atob(matchedCv.originalFileBase64);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: matchedCv.originalFileMimeType });
          
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = matchedCv.originalFileName || matchedCv.fileName || `السيرة_الذاتية_${rec.name}`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          triggerAlert(`تم تحميل ملف السيرة الذاتية الأصلي للمدرب "${rec.name}" بنجاح.`);
          return;
        } catch (err) {
          console.error("Failed to download original file from base64:", err);
          triggerAlert("حدث خطأ أثناء تنزيل الملف المرفوع الأصلي، جاري تصدير النص كبديل.", "error");
        }
      }

      // If we only have pasted text or fallback
      if (matchedCv.pastedText?.trim()) {
        const blob = new Blob([matchedCv.pastedText], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `نص_السيرة_الذاتية_${rec.name}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        triggerAlert(`تم تصدير نص السيرة الذاتية للمدرب "${rec.name}" كملف نصي بنجاح.`);
        return;
      }
    }

    // 3. Fallback: If no matched CV in uploaded documents (like for default database records),
    // we dynamically build a beautiful Word document (.doc) from the profile data of the Trainer!
    try {
      const docTitle = `السيرة الذاتية الرسمية والمؤهلات المعتمدة - ${rec.name}`;
      const sessionsHtml = rec.programs.map((p: any) => {
        const sessDetails = p.sessions.map((s: any) => `
          <li style="margin-bottom: 4px; font-size: 11px; color: #475569;">
            الفترة التدريبية: من <strong>${s.startDate}</strong> إلى <strong>${s.endDate}</strong> | التقييم: <strong style="color: #0d9488;">${s.rating}%</strong>
          </li>
        `).join("");
        return `
          <li style="margin-bottom: 12px;">
            <strong style="font-size: 13px; color: #0f172a;">${p.name}</strong>
            ${sessDetails ? `<ul style="margin-top: 4px; padding-right: 15px; list-style-type: circle;">${sessDetails}</ul>` : '<p style="font-size: 10px; color: #64748b; margin: 2px 0;">لا توجد فترات عمل مسجلة</p>'}
          </li>
        `;
      }).join("");

      const htmlContent = `
        <html dir="rtl" lang="ar">
        <head>
          <meta charset="utf-8">
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #334155;
              padding: 20px;
            }
            h1 {
              color: #115e59;
              border-bottom: 2px solid #115e59;
              padding-bottom: 8px;
              font-size: 22px;
            }
            h2 {
              color: #1e293b;
              border-bottom: 1px solid #e2e8f0;
              padding-bottom: 6px;
              margin-top: 20px;
              font-size: 16px;
            }
            .info-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 15px;
            }
            .info-table td {
              padding: 6px;
              vertical-align: top;
            }
            .info-label {
              font-weight: bold;
              color: #0f172a;
              width: 150px;
            }
          </style>
        </head>
        <body>
          <h1>${docTitle}</h1>
          <h2>البيانات الأساسية للمدرب</h2>
          <table class="info-table">
            <tr>
              <td class="info-label">اسم المدرب المعتمد:</td>
              <td>${rec.name}</td>
            </tr>
            <tr>
              <td class="info-label">الرقم القومي المصري:</td>
              <td>${rec.nationalId || "غير مدرج"}</td>
            </tr>
            <tr>
              <td class="info-label">رقم المحمول/الجوال:</td>
              <td>${rec.phone || "غير مدرج"}</td>
            </tr>
            <tr>
              <td class="info-label">المؤهل الأكاديمي:</td>
              <td>${rec.qualification || "غير محدد"}</td>
            </tr>
          </table>

          <h2>البرامج التدريبية المعتمدة وتاريخ التنفيذ</h2>
          ${sessionsHtml ? `<ol style="padding-right: 20px;">${sessionsHtml}</ol>` : '<p style="color: #64748b;">لا توجد برامج مسجلة حتى الآن.</p>'}
        </body>
        </html>
      `;

      const blob = new Blob(["\ufeff" + htmlContent], { type: "application/msword;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `السيرة_الذاتية_المستخرجة_${rec.name}.doc`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      triggerAlert(`تم توليد وتنزيل السيرة الذاتية الرسمية للمدرب "${rec.name}" من سجلات المنصة بنجاح.`);
    } catch (e) {
      console.error(e);
      triggerAlert("فشل تصدير السيرة الذاتية للمدرب.", "error");
    }
  };

  // Form Fields State (Trainer Basic Profile)
  const [name, setName] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [phone, setPhone] = useState("");
  const [qualification, setQualification] = useState("");

  // Custom CV uploaded file state
  const [cvFileBase64, setCvFileBase64] = useState<string>("");
  const [cvFileMimeType, setCvFileMimeType] = useState<string>("");
  const [cvFileName, setCvFileName] = useState<string>("");

  const handleCVFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      triggerAlert("حجم الملف كبير جداً. الحد الأقصى المسموح به هو 15 ميجابايت.", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        const base64Data = result.split(",")[1];
        setCvFileBase64(base64Data);
        setCvFileMimeType(file.type);
        setCvFileName(file.name);
        triggerAlert(`تم استيراد السيرة الذاتية "${file.name}" بنجاح، وسيتم ربطها بالمدرب عند الحفظ.`);
      }
    };
    reader.onerror = () => {
      triggerAlert("حدث خطأ أثناء تحميل وقراءة الملف.", "error");
    };
    reader.readAsDataURL(file);
  };

  // Sub-Form program items build state for Creator
  interface FormSession {
    id?: string;
    startDate: string;
    endDate: string;
    rating: number | "";
  }
  interface FormProgram {
    id?: string;
    name: string;
    sessions: FormSession[];
  }
  const [formPrograms, setFormPrograms] = useState<FormProgram[]>([
    { name: "", sessions: [{ startDate: "", endDate: "", rating: "" }] }
  ]);

  const resetForm = () => {
    setName("");
    setNationalId("");
    setPhone("");
    setQualification("");
    setCvFileBase64("");
    setCvFileMimeType("");
    setCvFileName("");
    setFormPrograms([
      { name: "", sessions: [{ startDate: "", endDate: "", rating: "" }] }
    ]);
    setEditingTrainerId(null);
    setShowAddForm(false);
    setFormErrors({});
  };

  const handleEditClick = (rec: TrainerDatabaseRecord) => {
    setEditingTrainerId(rec.id);
    setName(rec.name);
    setNationalId(rec.nationalId);
    setPhone(rec.phone);
    setQualification(rec.qualification);
    setCvFileBase64(rec.originalFileBase64 || "");
    setCvFileMimeType(rec.originalFileMimeType || "");
    setCvFileName(rec.originalFileName || "");
    setFormPrograms(
      rec.programs.map(p => ({
        id: p.id,
        name: p.name,
        sessions: p.sessions.map(s => ({
          id: s.id,
          startDate: s.startDate,
          endDate: s.endDate,
          rating: s.rating
        }))
      }))
    );
    setShowAddForm(true);
    setFormErrors({});
    setTimeout(() => {
      document.getElementById("add-trainer-form-container")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  // Filter States for each field (All fields allowed for filtration)
  const [filterName, setFilterName] = useState("");
  const [filterNationalId, setFilterNationalId] = useState("");
  const [filterPhone, setFilterPhone] = useState("");
  const [filterQualification, setFilterQualification] = useState("");
  const [filterProgramName, setFilterProgramName] = useState("");
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");
  const [filterMinRating, setFilterMinRating] = useState<number | "">("");

  // Alerts & Notifications
  const [alertMessage, setAlertMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Field errors for input validation on Creator
  const [formErrors, setFormErrors] = useState<{
    name?: string;
    nationalId?: string;
    phone?: string;
    qualification?: string;
    programs?: {
      [pIdx: number]: {
        name?: string;
        sessions?: {
          [sIdx: number]: {
            startDate?: string;
            endDate?: string;
            rating?: string;
          };
        };
      };
    };
  }>({});

  // Inline dynamic inputs state (inside Expanded View to add a program or session seamlessly)
  const [inlineNewProgramNames, setInlineNewProgramNames] = useState<{ [trainerId: string]: string }>({});
  const [inlineNewSessions, setInlineNewSessions] = useState<{
    [programId: string]: { startDate: string; endDate: string; rating: number | "" };
  }>({});

  const triggerAlert = (text: string, type: "success" | "error" = "success") => {
    setAlertMessage({ text, type });
    setTimeout(() => {
      setAlertMessage(null);
    }, 5000);
  };

  const handleNumericInput = (val: string, setter: (s: string) => void) => {
    const clean = val.replace(/\D/g, "");
    setter(clean);
  };

  // Dynamic Add / Remove program block in Creation Form
  const addFormProgram = () => {
    setFormPrograms(prev => [
      ...prev,
      { name: "", sessions: [{ startDate: "", endDate: "", rating: "" }] }
    ]);
  };

  const removeFormProgram = (pIdx: number) => {
    if (formPrograms.length > 1) {
      setFormPrograms(prev => prev.filter((_, idx) => idx !== pIdx));
    }
  };

  const addFormSession = (pIdx: number) => {
    setFormPrograms(prev => prev.map((p, idx) => {
      if (idx === pIdx) {
        return {
          ...p,
          sessions: [...p.sessions, { startDate: "", endDate: "", rating: "" }]
        };
      }
      return p;
    }));
  };

  const removeFormSession = (pIdx: number, sIdx: number) => {
    setFormPrograms(prev => prev.map((p, idx) => {
      if (idx === pIdx && p.sessions.length > 1) {
        return {
          ...p,
          sessions: p.sessions.filter((_, s) => s !== sIdx)
        };
      }
      return p;
    }));
  };

  const updateFormProgramName = (pIdx: number, value: string) => {
    setFormPrograms(prev => prev.map((p, idx) => {
      if (idx === pIdx) {
        return { ...p, name: value };
      }
      return p;
    }));
  };

  const updateFormSessionField = (pIdx: number, sIdx: number, field: keyof FormSession, value: any) => {
    setFormPrograms(prev => prev.map((p, idx) => {
      if (idx === pIdx) {
        const updated = p.sessions.map((s, sindex) => {
          if (sindex === sIdx) {
            return { ...s, [field]: value };
          }
          return s;
        });
        return { ...p, sessions: updated };
      }
      return p;
    }));
  };

  // Complex validation for nested form builder
  const validateForm = (): boolean => {
    const errors: typeof formErrors = {};
    let isValid = true;

    if (!name.trim()) {
      errors.name = "يجب إدخال اسم المدرب ثنائياً أو ثلاثياً على الأقل";
      isValid = false;
    }

    if (nationalId.length !== 14) {
      errors.nationalId = "الرقم القومي المصري يجب أن يتكون من 14 رقماً بالضبط";
      isValid = false;
    }

    if (phone.length !== 11) {
      errors.phone = "رقم المحمول يجب أن يتكون من 11 رقماً بالضبط (مثال: 01012345678)";
      isValid = false;
    }

    if (!qualification.trim()) {
      errors.qualification = "يجب تحديد المؤهل التعليمي أو الأكاديمي للمدرب";
      isValid = false;
    }

    // Validate Programs Array
    const progErrors: any = {};
    formPrograms.forEach((prog, pIdx) => {
      const progErr: any = {};
      
      if (!prog.name.trim()) {
        progErr.name = "يرجى كتابة اسم البرنامج التدريبي";
        isValid = false;
      }

      const sessErrors: any = {};
      prog.sessions.forEach((sess, sIdx) => {
        const sessErr: any = {};
        
        if (!sess.startDate) {
          sessErr.startDate = "تاريخ البداية مطلوب";
          isValid = false;
        }
        
        if (!sess.endDate) {
          sessErr.endDate = "تاريخ النهاية مطلوب";
          isValid = false;
        } else if (sess.startDate && new Date(sess.endDate) < new Date(sess.startDate)) {
          sessErr.endDate = "تاريخ النهاية سابق للبداية";
          isValid = false;
        }

        if (sess.rating === "" || isNaN(Number(sess.rating))) {
          sessErr.rating = "التقييم مطلوب";
          isValid = false;
        } else {
          const numRating = Number(sess.rating);
          if (numRating < 0 || numRating > 100) {
            sessErr.rating = "التقييم بين 0 و 100";
            isValid = false;
          }
        }

        if (Object.keys(sessErr).length > 0) {
          sessErrors[sIdx] = sessErr;
        }
      });

      if (Object.keys(sessErrors).length > 0) {
        progErr.sessions = sessErrors;
      }

      if (Object.keys(progErr).length > 0) {
        progErrors[pIdx] = progErr;
        isValid = false;
      }
    });

    if (Object.keys(progErrors).length > 0) {
      errors.programs = progErrors;
    }

    setFormErrors(errors);
    return isValid;
  };

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      triggerAlert("يرجى تصحيح الأخطاء الموضحة في النموذج وحاول مجدداً.", "error");
      return;
    }

    const compiledPrograms: ProgramRecord[] = formPrograms.map((fp, fpIdx) => ({
      id: fp.id || `p-${Date.now()}-${fpIdx}`,
      name: fp.name.trim(),
      sessions: fp.sessions.map((fs, fsIdx) => ({
        id: fs.id || `s-${Date.now()}-${fpIdx}-${fsIdx}`,
        startDate: fs.startDate,
        endDate: fs.endDate,
        rating: Number(fs.rating)
      }))
    }));

    if (editingTrainerId) {
      setRecords(prev => prev.map(rec => {
        if (rec.id === editingTrainerId) {
          return {
            ...rec,
            name: name.trim(),
            nationalId: nationalId.trim(),
            phone: phone.trim(),
            qualification: qualification.trim(),
            programs: compiledPrograms,
            originalFileBase64: cvFileBase64 || undefined,
            originalFileMimeType: cvFileMimeType || undefined,
            originalFileName: cvFileName || undefined
          };
        }
        return rec;
      }));
      triggerAlert("تم تحديث بيانات المدرب بنجاح !");
    } else {
      const newRecord: TrainerDatabaseRecord = {
        id: "rec-" + Date.now(),
        name: name.trim(),
        nationalId: nationalId.trim(),
        phone: phone.trim(),
        qualification: qualification.trim(),
        programs: compiledPrograms,
        originalFileBase64: cvFileBase64 || undefined,
        originalFileMimeType: cvFileMimeType || undefined,
        originalFileName: cvFileName || undefined
      };
      setRecords(prev => [newRecord, ...prev]);
      triggerAlert("تم تسجيل المدرب وبرامجه وفترات تنفيذها المحددة بنجاح !");
    }

    resetForm();
  };

  const exportToExcel = () => {
    // UTF-8 BOM so Excel opens it correctly in Arabic
    let csvContent = "\uFEFF";
    
    // Header
    const headers = [
      "اسم المدرب",
      "الرقم القومي",
      "رقم الهاتف",
      "المؤهل الدراسي",
      "اسم البرنامج التدريبي",
      "تاريخ البداية (تنفيذ)",
      "تاريخ النهاية (تنفيذ)",
      "التقييم (%)"
    ];
    
    csvContent += headers.map(h => `"${h.replace(/"/g, '""')}"`).join(",") + "\n";
    
    filteredRecords.forEach(rec => {
      // Filter programs and sessions based on current filter values
      const matchedPrograms = rec.programs.filter(prog => {
        const matchProgName = !filterProgramName || prog.name.toLowerCase().includes(filterProgramName.toLowerCase());
        return matchProgName;
      }).map(prog => {
        const matchedSessions = prog.sessions.filter(sess => {
          const matchStart = !filterStartDate || sess.startDate >= filterStartDate;
          const matchEnd = !filterEndDate || sess.endDate <= filterEndDate;
          const matchRating = filterMinRating === "" || sess.rating >= Number(filterMinRating);
          return matchStart && matchEnd && matchRating;
        });
        return {
          ...prog,
          sessions: matchedSessions
        };
      }).filter(prog => {
        // If session filters exist, only keep programs that have matching sessions
        const hasSessionFilter = !!filterStartDate || !!filterEndDate || filterMinRating !== "";
        if (hasSessionFilter) {
          return prog.sessions.length > 0;
        }
        return true;
      });

      const hasAnyProgramFilter = !!filterProgramName || !!filterStartDate || !!filterEndDate || filterMinRating !== "";
      const progsToUse = hasAnyProgramFilter ? matchedPrograms : rec.programs;

      if (progsToUse.length === 0) {
        const row = [
          rec.name,
          rec.nationalId,
          rec.phone,
          rec.qualification,
          "لا توجد برامج مطابقة للفلترة",
          "",
          "",
          ""
        ];
        csvContent += row.map(val => `"${(val || "").replace(/"/g, '""')}"`).join(",") + "\n";
      } else {
        progsToUse.forEach(prog => {
          if (prog.sessions.length === 0) {
            const row = [
              rec.name,
              rec.nationalId,
              rec.phone,
              rec.qualification,
              prog.name,
              "لا توجد فترات مطابقة للفلترة",
              "",
              ""
            ];
            csvContent += row.map(val => `"${(val || "").replace(/"/g, '""')}"`).join(",") + "\n";
          } else {
            prog.sessions.forEach(sess => {
              const row = [
                rec.name,
                ` ${rec.nationalId}`, // Prepend space so Excel doesn't trim leading zeros
                ` ${rec.phone}`,      // Prepend space so Excel keeps leading zero
                rec.qualification,
                prog.name,
                sess.startDate,
                sess.endDate,
                `${sess.rating}%`
              ];
              csvContent += row.map(val => `"${(val || "").toString().replace(/"/g, '""')}"`).join(",") + "\n";
            });
          }
        });
      }
    });
    
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `سجل_المدربين_والبرامج_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerAlert("تم تصدير قاعدة بيانات المدربين بصيغة CSV المتوافقة مع Excel بنجاح !");
  };

  const handleDeleteRecord = (id: string, name: string) => {
    setDeleteConf({
      id,
      name,
      type: "trainer"
    });
  };

  const confirmDeletion = () => {
    if (!deleteConf) return;

    const { id, type, programId, sessionId, name } = deleteConf;

    if (type === "trainer") {
      setRecords(prev => prev.filter(r => r.id !== id));
      triggerAlert(`تم حذف سجل المدرب "${name}" بنجاح.`);
      if (expandedTrainerId === id) {
        setExpandedTrainerId(null);
      }
      if (editingTrainerId === id) {
        resetForm();
      }
    } else if (type === "program") {
      setRecords(prev => prev.map(rec => {
        if (rec.id === id) {
          return {
            ...rec,
            programs: rec.programs.filter(p => p.id !== programId)
          };
        }
        return rec;
      }));
      triggerAlert(`تم حذف البرنامج التدريبي "${name}" بنجاح.`);
    } else if (type === "session") {
      setRecords(prev => prev.map(rec => {
        if (rec.id === id) {
          return {
            ...rec,
            programs: rec.programs.map(p => {
              if (p.id === programId) {
                return {
                  ...p,
                  sessions: p.sessions.filter(s => s.id !== sessionId)
                };
              }
              return p;
            })
          };
        }
        return rec;
      }));
      triggerAlert("تم حذف تاريخ الفترة التدريبية بنجاح.");
    }

    setDeleteConf(null);
  };

  const clearAllFilters = () => {
    setFilterName("");
    setFilterNationalId("");
    setFilterPhone("");
    setFilterQualification("");
    setFilterProgramName("");
    setFilterStartDate("");
    setFilterEndDate("");
    setFilterMinRating("");
    triggerAlert("تم تصفير وإعادة تعيين جميع مدخلات الفلترة بنجاح.");
  };

  // Core Filtering Algorithm supporting Hierarchical fields concurrently
  const filteredRecords = records.filter(rec => {
    // Basic Trainer Profile Matching
    const matchName = !filterName || rec.name.toLowerCase().includes(filterName.toLowerCase());
    const matchNationalId = !filterNationalId || rec.nationalId.includes(filterNationalId);
    const matchPhone = !filterPhone || rec.phone.includes(filterPhone);
    const matchQual = !filterQualification || rec.qualification.toLowerCase().includes(filterQualification.toLowerCase());

    const hasProgramFilter = !!filterProgramName;
    const hasSessionFilter = !!filterStartDate || !!filterEndDate || filterMinRating !== "";

    if (!hasProgramFilter && !hasSessionFilter) {
      return matchName && matchNationalId && matchPhone && matchQual;
    }

    // Checking down the nested hierarchy if program-specific or session-specific is valid
    const matchesAnyProgramAndSession = rec.programs.some(prog => {
      const matchProgName = !filterProgramName || prog.name.toLowerCase().includes(filterProgramName.toLowerCase());
      
      const matchAnySession = prog.sessions.some(sess => {
        const matchStart = !filterStartDate || sess.startDate >= filterStartDate;
        const matchEnd = !filterEndDate || sess.endDate <= filterEndDate;
        const matchRating = filterMinRating === "" || sess.rating >= Number(filterMinRating);
        return matchStart && matchEnd && matchRating;
      });

      return matchProgName && (hasSessionFilter ? matchAnySession : true);
    });

    return matchName && matchNationalId && matchPhone && matchQual && matchesAnyProgramAndSession;
  });

  // Calculate stats for a trainer
  const calculateTrainerStats = (trainer: TrainerDatabaseRecord) => {
    let programCount = trainer.programs.length;
    let totalSessions = 0;
    let sumRating = 0;
    let totalRatingsCount = 0;

    trainer.programs.forEach(p => {
      totalSessions += p.sessions.length;
      p.sessions.forEach(s => {
        sumRating += s.rating;
        totalRatingsCount++;
      });
    });

    const averageRating = totalRatingsCount > 0 ? Math.round(sumRating / totalRatingsCount) : 0;
    return {
      programCount,
      totalSessions,
      averageRating
    };
  };

  // Inline Handlers: ADD / REMOVE Program under existing Trainer
  const handleInlineAddProgram = (trainerId: string) => {
    const pName = inlineNewProgramNames[trainerId]?.trim();
    if (!pName) {
      triggerAlert("يرجى كتابة اسم البرنامج التدريبي أولاً تمهيداً لإضافته.", "error");
      return;
    }

    setRecords(prev => prev.map(rec => {
      if (rec.id === trainerId) {
        return {
          ...rec,
          programs: [
            ...rec.programs,
            {
              id: `p-inline-${Date.now()}`,
              name: pName,
              sessions: []
            }
          ]
        };
      }
      return rec;
    }));

    setInlineNewProgramNames(prev => ({ ...prev, [trainerId]: "" }));
    triggerAlert("تمت إضافة البرنامج الجديد بنجاح! يمكنك الآن تسجيل فترات تنفيذه أدناه.");
  };

  const handleInlineDeleteProgram = (trainerId: string, programId: string, programName: string) => {
    setDeleteConf({
      id: trainerId,
      name: programName,
      type: "program",
      programId
    });
  };

  // Inline Handlers: ADD / REMOVE Session under existing Program
  const handleInlineAddSession = (trainerId: string, programId: string) => {
    const sessInputs = inlineNewSessions[programId];
    if (!sessInputs || !sessInputs.startDate || !sessInputs.endDate || sessInputs.rating === "") {
      triggerAlert("يرجى إكمال كافة خانات الفترة (البداية، النهاية، التقييم كنسبة مئوية) لإضافتها.", "error");
      return;
    }

    if (new Date(sessInputs.endDate) < new Date(sessInputs.startDate)) {
      triggerAlert("لا يمكن لتاريخ النهاية أن يسبق تاريخ بداية التنفيذ.", "error");
      return;
    }

    const ratingNum = Number(sessInputs.rating);
    if (ratingNum < 0 || ratingNum > 100) {
      triggerAlert("التقييم كنسبة مئوية يجب أن يكون بين 0 و 100 %", "error");
      return;
    }

    setRecords(prev => prev.map(rec => {
      if (rec.id === trainerId) {
        return {
          ...rec,
          programs: rec.programs.map(p => {
            if (p.id === programId) {
              return {
                ...p,
                sessions: [
                  ...p.sessions,
                  {
                    id: `s-inline-${Date.now()}`,
                    startDate: sessInputs.startDate,
                    endDate: sessInputs.endDate,
                    rating: ratingNum
                  }
                ]
              };
            }
            return p;
          })
        };
      }
      return rec;
    }));

    // Reset inline inputs for this program only
    setInlineNewSessions(prev => ({
      ...prev,
      [programId]: { startDate: "", endDate: "", rating: "" }
    }));
    triggerAlert("تمت إضافة وتسجيل فترة التنفيذ الجديدة للبرنامج بنجاح !");
  };

  const handleInlineDeleteSession = (trainerId: string, programId: string, sessionId: string) => {
    setDeleteConf({
      id: trainerId,
      name: "فترة كشف المواعيد",
      type: "session",
      programId,
      sessionId
    });
  };

  return (
    <div className="space-y-6 animate-fade-in" id="trainer-database-nested-module" dir="rtl">
      
      {/* Alert Toast Component */}
      {alertMessage && (
        <div 
          className={`fixed top-5 left-5 z-50 p-4 rounded-xl shadow-lg flex items-center gap-3 transition-transform duration-300 transform translate-y-0 ${
            alertMessage.type === "success" 
              ? "bg-emerald-50 text-emerald-800 border border-emerald-100" 
              : "bg-rose-50 text-rose-800 border border-rose-100"
          }`}
          id="database-alert-toast"
        >
          {alertMessage.type === "success" ? (
            <CheckCircle className="w-5 h-5 text-emerald-600 animate-bounce" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600" />
          )}
          <span className="text-xs font-bold font-sans">{alertMessage.text}</span>
          <button 
            onClick={() => setAlertMessage(null)} 
            className="text-slate-400 hover:text-slate-600 mr-2"
            id="btn-alert-dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteConf && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all animate-fade-in" id="delete-confirmation-overlay">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 text-right space-y-5 transform transition-all scale-100 animate-in zoom-in-95 duration-250" id="delete-confirmation-dialog">
            <div className="flex items-center gap-3 border-b border-rose-50 pb-3" id="delete-dialog-header">
              <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600 animate-pulse" />
              </div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-sm text-slate-800">تأكيد عملية الحذف النهائي</h3>
                <p className="text-[10px] text-slate-400 font-bold">يرجى تأكيد رغبتك قبل الإجراء النهائي.</p>
              </div>
            </div>
            
            <div className="space-y-3" id="delete-dialog-body">
              <p className="text-xs text-slate-600 font-bold leading-relaxed">
                {deleteConf.type === "trainer" && (
                  <>
                    هل أنت متأكد من رغبتك في حذف سجل المدرب <strong className="text-rose-600 font-extrabold">{deleteConf.name}</strong> بالكامل من قاعدة البيانات؟ سيتسبب ذلك في مسح كافة البرامج وفترات التدريب المسجلة باسمه نهائياً.
                  </>
                )}
                {deleteConf.type === "program" && (
                  <>
                    هل أنت متأكد من حذف البرنامج التدريبي <strong className="text-rose-650 font-extrabold">"{deleteConf.name}"</strong>؟ سيندثر معه كافة تاريخ التنفيذ والتقييمات للبرنامج نهائياً.
                  </>
                )}
                {deleteConf.type === "session" && (
                  <>
                    هل أنت متأكد من حذف فترة التنفيذ المحددة؟ لا يمكن استرجاع هذه البيانات بعد حذفها.
                  </>
                )}
              </p>
              <div className="bg-amber-50 border border-amber-200/60 rounded-xl p-3 text-[10.5px] text-amber-800 font-bold leading-relaxed flex items-start gap-2 select-none animate-pulse" id="delete-dialog-warning">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>تحذير: لا يمكن التراجع عن هذا الإجراء بمجرد تأكيده بصفة تامة ومسحه من الذاكرة اللحظية والتخزين المحلي للمتصفح.</span>
              </div>
            </div>

            <div className="flex gap-3 pt-2" id="delete-dialog-actions">
              <button
                type="button"
                onClick={confirmDeletion}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-extrabold transition-all shadow-sm hover:shadow-md cursor-pointer select-none"
                id="btn-confirm-delete-dialog"
              >
                تأكيد الحذف النهائي
              </button>
              <button
                type="button"
                onClick={() => setDeleteConf(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-755 rounded-xl text-xs font-extrabold transition-all cursor-pointer select-none"
                id="btn-cancel-delete-dialog"
              >
                تراجع وإلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Database Introduction Banner */}
      <div className="bg-gradient-to-r from-teal-600 to-emerald-700 rounded-3xl p-6 text-white shadow-md relative overflow-hidden" id="db-promo-banner">
        <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
        <div className="absolute left-10 bottom-0 w-24 h-24 bg-teal-500/10 rounded-full blur-xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10" id="db-promo-content">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-[10px] font-bold tracking-wider uppercase">
              <Database className="w-3.5 h-3.5 animate-pulse" />
              <span>إدارة متعددة العلاقات للجرعة التدريبية</span>
            </div>
            <h2 className="text-xl md:text-2xl font-extrabold tracking-tight">
              قاعدة بيانات المدربين والبرامج المنفذة المعتمدة
            </h2>
            <p className="text-xs text-emerald-100 max-w-2xl leading-relaxed">
              تتيح تسجيل تفاصيل المدربين ومؤهلاتهم مع إمكانية ربط <strong className="text-amber-300">أكثر من برنامج تدريبي</strong> للمدرب الواحد، و <strong className="text-amber-300">أكثر من فترة تنفيذ</strong> (تاريخ بداية ونهاية مع التقييم المئوي المرتبط بها) لكل برنامج وتطبيق فلاتر ذكية.
            </p>
          </div>
          <div>
            <button
              onClick={() => {
                setShowAddForm(!showAddForm);
                setFormErrors({});
              }}
              className="px-5 py-3 bg-white text-teal-900 font-extrabold text-xs rounded-xl shadow-xs hover:bg-slate-50 transition-all flex items-center justify-center gap-2 shrink-0 border border-emerald-50"
              id="btn-toggle-add-form"
            >
              {showAddForm ? (
                <>
                  <X className="w-4 h-4 text-rose-500" />
                  <span>إغلاق نموذج الإدخال</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 text-teal-600" />
                  <span>تسجيل مدرب جديد بالكامل</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* NESTED DYNAMIC REGISTRATION FORM */}
      {showAddForm && (
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6 animate-in fade-in slide-in-from-top-4 duration-300" id="add-trainer-form-container">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className={`p-1.5 ${editingTrainerId ? 'bg-amber-50' : 'bg-teal-50'} rounded-lg`}>
              {editingTrainerId ? (
                <Pencil className="w-5 h-5 text-amber-600 animate-pulse" />
              ) : (
                <Plus className="w-5 h-5 text-teal-600" />
              )}
            </div>
            <h3 className="font-extrabold text-slate-800 text-sm">
              {editingTrainerId ? (
                <span>تعديل سجل المدرب: <strong className="text-teal-700">{records.find(r => r.id === editingTrainerId)?.name}</strong></span>
              ) : (
                <span>إدخال سجل مدرب جديد (متعدد البرامج التدريبية وفترات التنفيذ)</span>
              )}
            </h3>
          </div>

          <form onSubmit={handleAddRecord} className="space-y-6 text-right" id="form-add-trainer">
            
            {/* Section A: Trainer basic info */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md">أولاً: البيانات الأساسية للمدرب</span>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="form-grid-inputs">
                
                {/* Trainer Name */}
                <div className="space-y-1.5" id="field-group-name">
                  <label className="text-[11px] text-slate-500 font-bold block">اسم المدرب بالكامل:</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="أستاذ شريف عبد العال..."
                      className={`w-full pr-10 pl-3 py-2.5 text-xs bg-slate-50 border rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-bold ${
                        formErrors.name ? "border-rose-300 ring-2 ring-rose-200/20 bg-rose-50/10" : "border-slate-200"
                      }`}
                      id="input-new-name"
                    />
                  </div>
                  {formErrors.name && (
                    <p className="text-[10px] font-bold text-rose-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{formErrors.name}</p>
                  )}
                </div>

                {/* National ID */}
                <div className="space-y-1.5" id="field-group-nationalId">
                  <label className="text-[11px] text-slate-500 font-bold block">الرقم القومي المصري (14 رقماً):</label>
                  <div className="relative">
                    <span className="absolute right-3.5 top-3 text-[10px] text-slate-400 font-bold">14#</span>
                    <input
                      type="text"
                      maxLength={14}
                      value={nationalId}
                      onChange={(e) => handleNumericInput(e.target.value, setNationalId)}
                      placeholder="29208151201456"
                      className={`w-full pr-10 pl-3 py-2.5 text-xs font-mono bg-slate-50 border rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-bold text-right tracking-widest ${
                        formErrors.nationalId ? "border-rose-300 ring-2 ring-rose-200/20 bg-rose-50/10" : "border-slate-200"
                      }`}
                      id="input-new-national-id"
                    />
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[9px] text-slate-400 font-semibold font-mono">طول المدخل: {nationalId.length} / 14</span>
                    {formErrors.nationalId && (
                      <span className="text-[10px] font-bold text-rose-500 block">{formErrors.nationalId}</span>
                    )}
                  </div>
                </div>

                {/* Mobile Phone */}
                <div className="space-y-1.5" id="field-group-phone">
                  <label className="text-[11px] text-slate-500 font-bold block">رقم المحمول المصري (11 رقماً):</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
                    <input
                      type="text"
                      maxLength={11}
                      value={phone}
                      onChange={(e) => handleNumericInput(e.target.value, setPhone)}
                      placeholder="01012345678"
                      className={`w-full pr-10 pl-3 py-2.5 text-xs font-mono bg-slate-50 border rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-bold text-right tracking-widest ${
                        formErrors.phone ? "border-rose-300 ring-2 ring-rose-200/20 bg-rose-50/10" : "border-slate-200"
                      }`}
                      id="input-new-phone"
                    />
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[9px] text-slate-400 font-semibold font-mono">طول المدخل: {phone.length} / 11</span>
                    {formErrors.phone && (
                      <span className="text-[10px] font-bold text-rose-500 block">{formErrors.phone}</span>
                    )}
                  </div>
                </div>

                {/* Qualification */}
                <div className="space-y-1.5" id="field-group-qualification">
                  <label className="text-[11px] text-slate-500 font-bold block">المؤهل الأكاديمي والتحصيل الدراسي:</label>
                  <div className="relative">
                    <Award className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
                    <input
                      type="text"
                      value={qualification}
                      onChange={(e) => setQualification(e.target.value)}
                      placeholder="ماجستير تكنولوجيا المعلومات أو دكتوراة في القانون الحركي..."
                      className={`w-full pr-10 pl-3 py-2.5 text-xs bg-slate-50 border rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-bold ${
                        formErrors.qualification ? "border-rose-300 ring-2 ring-rose-200/20 bg-rose-50/10" : "border-slate-200"
                      }`}
                      id="input-new-qualification"
                    />
                  </div>
                  {formErrors.qualification && (
                    <p className="text-[10px] font-bold text-rose-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{formErrors.qualification}</p>
                  )}
                </div>

              </div>

              {/* CV File Attachment section */}
              <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-2 mt-2" id="cv-attachment-section">
                <label className="text-[11px] text-slate-600 font-extrabold block">إرفاق السيرة الذاتية الأصلية للمدرب (إن توفرت):</label>
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <div className="relative w-full sm:w-auto shrink-0">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt,image/*"
                      onChange={handleCVFileUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10 font-bold cursor-pointer"
                      id="input-cv-file-upload"
                    />
                    <div className="px-4 py-2.5 bg-white border border-slate-200 hover:border-teal-500 rounded-xl text-xs font-bold text-slate-700 transition-all flex items-center justify-center gap-2 shadow-xs hover:shadow-sm cursor-pointer">
                      <Upload className="w-4 h-4 text-teal-600" />
                      <span>اختر ملف السيرة الذاتية</span>
                    </div>
                  </div>
                  {cvFileName ? (
                    <div className="flex items-center gap-2 bg-teal-50/80 border border-teal-100 px-3 py-1.5 rounded-xl text-[11px] text-teal-800 font-bold w-full sm:w-auto justify-between sm:justify-start" id="attached-cv-info">
                      <div className="flex items-center gap-1.5 truncate max-w-[250px]">
                        <FileText className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                        <span className="truncate">{cvFileName}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCvFileBase64("");
                          setCvFileMimeType("");
                          setCvFileName("");
                          triggerAlert("تم إلغاء الملف المرفق بنجاح.");
                        }}
                        className="text-rose-500 hover:text-rose-700 p-0.5 rounded-md hover:bg-rose-50 transition-all cursor-pointer"
                        title="حذف الملف"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-[10.5px] text-slate-400 font-bold">لم يتم إرفاق أي ملف بعد. يمكنك تحميل ملف (PDF, Word, TXT, أو صورة CV).</p>
                  )}
                </div>
              </div>

            </div>

            {/* Section B: Nested dynamic programs and their sessions */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
                  ثانياً: البرامج التدريبية المنفذة وفترات تنفيذها
                </span>
                <button
                  type="button"
                  onClick={addFormProgram}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10.5px] rounded-lg shadow-xs transition-all flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة برنامج تدريبي آخر للمدرب</span>
                </button>
              </div>

              {/* Programs loop */}
              <div className="space-y-6" id="form-programs-loop">
                {formPrograms.map((prog, pIdx) => {
                  const progErr = formErrors.programs?.[pIdx];

                  return (
                    <div 
                      key={pIdx} 
                      className="bg-slate-50/50 p-5 rounded-2xl border border-dashed border-slate-200 relative space-y-4"
                      id={`form-prog-block-${pIdx}`}
                    >
                      {/* Close button for program block */}
                      {formPrograms.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeFormProgram(pIdx)}
                          className="absolute left-4 top-4 text-slate-400 hover:text-rose-500 transition-colors p-1 hover:bg-white rounded-lg border border-transparent hover:border-slate-100"
                          title="حذف هذا البرنامج"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}

                      <div className="max-w-md space-y-1">
                        <label className="text-[11px] text-slate-600 font-bold block flex items-center gap-1.5">
                          <span className="w-5 h-5 bg-teal-600 text-white rounded-full flex items-center justify-center text-[10px] font-mono">{pIdx + 1}</span>
                          <span>اسم البرنامج التدريبي المنفذ:</span>
                        </label>
                        <input
                          type="text"
                          value={prog.name}
                          onChange={(e) => updateFormProgramName(pIdx, e.target.value)}
                          placeholder="تطوير التطبيقات بلغة سويفت، الأمن السيبراني..."
                          className={`w-full px-3 py-2 text-xs bg-white border rounded-lg focus:ring-1 focus:ring-teal-500 font-bold ${
                            progErr?.name ? "border-rose-300 ring-2 ring-rose-250/25" : "border-slate-200"
                          }`}
                        />
                        {progErr?.name && (
                          <span className="text-[10px] text-rose-500 font-bold block">{progErr.name}</span>
                        )}
                      </div>

                      {/* Sessions inside this program */}
                      <div className="space-y-2 border-r-2 border-emerald-500/20 pr-4 mt-3">
                        <div className="flex justify-between items-center pb-1">
                          <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                            <CalendarDays className="w-3.5 h-3.5 text-emerald-600" />
                            فترات وتواريخ تنفيذ هذا البرنامج وتقييم المدرب كنسبة مئوية:
                          </span>
                          <button
                            type="button"
                            onClick={() => addFormSession(pIdx)}
                            className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-250 text-slate-700 font-bold text-[10px] rounded-md transition-all flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3 text-emerald-600" />
                            <span>إضافة فترة/ميعاد تنفيذ آخر للبرنامج</span>
                          </button>
                        </div>

                        {/* Sessions Grid */}
                        <div className="space-y-3">
                          {prog.sessions.map((sess, sIdx) => {
                            const sessErr = progErr?.sessions?.[sIdx];

                            return (
                              <div 
                                key={sIdx} 
                                className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end bg-white p-3 rounded-xl border border-slate-100"
                                id={`form-sess-block-${pIdx}-${sIdx}`}
                              >
                                {/* Start Date */}
                                <div className="space-y-1">
                                  <span className="text-[10px] text-slate-400 font-bold block">تاريخ بداية التنفيذ:</span>
                                  <input
                                    type="date"
                                    value={sess.startDate}
                                    onChange={(e) => updateFormSessionField(pIdx, sIdx, "startDate", e.target.value)}
                                    className={`w-full px-2.5 py-1.5 text-xs border rounded-lg focus:ring-1 focus:ring-teal-500 font-bold font-mono ${
                                      sessErr?.startDate ? "border-rose-300 ring-1 ring-rose-200" : "border-slate-250"
                                    }`}
                                  />
                                </div>

                                {/* End Date */}
                                <div className="space-y-1">
                                  <span className="text-[10px] text-slate-400 font-bold block">تاريخ نهاية التنفيذ:</span>
                                  <input
                                    type="date"
                                    value={sess.endDate}
                                    onChange={(e) => updateFormSessionField(pIdx, sIdx, "endDate", e.target.value)}
                                    className={`w-full px-2.5 py-1.5 text-xs border rounded-lg focus:ring-1 focus:ring-teal-500 font-bold font-mono ${
                                      sessErr?.endDate ? "border-rose-300 ring-1 ring-rose-200" : "border-slate-250"
                                    }`}
                                  />
                                </div>

                                {/* Rating */}
                                <div className="space-y-1 col-span-1">
                                  <span className="text-[10px] text-slate-400 font-bold block">تقييم البرنامج كنسبة مئوية (%):</span>
                                  <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={sess.rating}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateFormSessionField(pIdx, sIdx, "rating", val === "" ? "" : parseInt(val));
                                    }}
                                    placeholder="85"
                                    className={`w-full px-2.5 py-1.5 text-xs text-right border rounded-lg focus:ring-1 focus:ring-teal-500 font-mono font-bold ${
                                      sessErr?.rating ? "border-rose-300 ring-1 ring-rose-200" : "border-slate-250"
                                    }`}
                                  />
                                </div>

                                {/* Delete Session Button */}
                                <div className="flex justify-end pr-2 leading-none">
                                  {prog.sessions.length > 1 ? (
                                    <button
                                      type="button"
                                      onClick={() => removeFormSession(pIdx, sIdx)}
                                      className="py-1.5 px-3 bg-red-50 text-rose-600 hover:bg-rose-100 transition-colors border border-rose-150 rounded-lg text-[10.5px] font-bold flex items-center justify-center gap-1 w-full"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      <span>حذف الفترة</span>
                                    </button>
                                  ) : (
                                    <span className="text-[9px] text-slate-450 font-bold block py-1">الفترة الأساسية للبرنامج</span>
                                  )}
                                </div>

                                {/* Display errors */}
                                {(sessErr?.startDate || sessErr?.endDate || sessErr?.rating) && (
                                  <div className="col-span-1 sm:col-span-4 mt-1 bg-rose-50/50 p-1 px-3 rounded text-[10px] text-rose-600 font-bold">
                                    {sessErr?.startDate && <p>- {sessErr.startDate}</p>}
                                    {sessErr?.endDate && <p>- {sessErr.endDate}</p>}
                                    {sessErr?.rating && <p>- {sessErr.rating}</p>}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>

            {/* Form actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100" id="form-actions">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all font-sans"
                id="btn-cancel-add"
              >
                إلغاء الأمر
              </button>
              <button
                type="submit"
                className={`px-6 py-2 ${
                  editingTrainerId 
                    ? "bg-amber-600 hover:bg-amber-700 border-amber-650"
                    : "bg-teal-600 hover:bg-teal-700 border-teal-700"
                } text-white font-extrabold text-xs rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-2`}
                id="btn-submit-add"
              >
                {editingTrainerId ? (
                  <>
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <span>حفظ التعديلات الحالية</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>حفظ المدرب والبيانات المسجلة</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* FILTER PANEL (FILTERABLE ON ALL ENTIRE FIELDS CONCURRENTLY) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4 text-right" id="filter-config-panel">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-3 border-b border-rose-50/50">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-teal-600" />
            <h3 className="font-extrabold text-slate-800 text-sm">محرك البحث والفلترة المكتمل بالتزامن (8 حقول للفلترة)</h3>
          </div>
          {(filterName || filterNationalId || filterPhone || filterQualification || filterProgramName || filterStartDate || filterEndDate || filterMinRating !== "") && (
            <button
              onClick={clearAllFilters}
              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[10.5px] rounded-lg border border-rose-100 transition-all flex items-center justify-center gap-1.5 select-none"
              id="btn-reset-filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة تعيين وتصفير فلاتر البحث</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" id="filters-inputs-grid">
          
          {/* Trainer Name Filter */}
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold block">اسم المدرب:</span>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-405 absolute right-3 top-3" />
              <input
                type="text"
                value={filterName}
                onChange={(e) => setFilterName(e.target.value)}
                placeholder="ابحث بالاسم الشخصي..."
                className="w-full pr-8 pl-3 py-2 text-xs border border-slate-200 bg-slate-50 focus:bg-white rounded-lg focus:ring-1 focus:ring-teal-500 font-bold"
                id="filter-name-input"
              />
            </div>
          </div>

          {/* National Id Filter */}
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold block">الرقم القومي (14 رقم):</span>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-405 absolute right-3 top-3" />
              <input
                type="text"
                maxLength={14}
                value={filterNationalId}
                onChange={(e) => handleNumericInput(e.target.value, setFilterNationalId)}
                placeholder="29505..."
                className="w-full pr-8 pl-3 py-2 text-xs font-mono border border-slate-200 bg-slate-50 focus:bg-white rounded-lg focus:ring-1 focus:ring-teal-500 font-bold"
                id="filter-national-id-input"
              />
            </div>
          </div>

          {/* Mobile Filter */}
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold block">رقم المحمول (11 رقم):</span>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-405 absolute right-3 top-3" />
              <input
                type="text"
                maxLength={11}
                value={filterPhone}
                onChange={(e) => handleNumericInput(e.target.value, setFilterPhone)}
                placeholder="010..."
                className="w-full pr-8 pl-3 py-2 text-xs font-mono border border-slate-200 bg-slate-50 focus:bg-white rounded-lg focus:ring-1 focus:ring-teal-500 font-bold"
                id="filter-phone-input"
              />
            </div>
          </div>

          {/* Qualification Filter */}
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold block">المؤهل الدراسي:</span>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-450 absolute right-3 top-3" />
              <input
                type="text"
                value={filterQualification}
                onChange={(e) => setFilterQualification(e.target.value)}
                placeholder="دكتوراه، بكالوريوس..."
                className="w-full pr-8 pl-3 py-2 text-xs border border-slate-200 bg-slate-50 focus:bg-white rounded-lg focus:ring-1 focus:ring-teal-500 font-bold"
                id="filter-qualification-input"
              />
            </div>
          </div>

          {/* Program Name Filter */}
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold block">اسم البرنامج التدريبي:</span>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-450 absolute right-3 top-3" />
              <input
                type="text"
                value={filterProgramName}
                onChange={(e) => setFilterProgramName(e.target.value)}
                placeholder="الويب المتكامل، المهارات..."
                className="w-full pr-8 pl-3 py-2 text-xs border border-slate-200 bg-slate-50 focus:bg-white rounded-lg focus:ring-1 focus:ring-teal-500 font-bold"
                id="filter-program-input"
              />
            </div>
          </div>

          {/* Start Date Filter */}
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold block">الفترة من:</span>
            <input
              type="date"
              value={filterStartDate}
              onChange={(e) => setFilterStartDate(e.target.value)}
              className="w-full px-3 py-2 text-[11px] border border-slate-200 bg-slate-50 focus:bg-white rounded-lg focus:ring-1 focus:ring-teal-500 font-mono font-bold"
              id="filter-start-date-input"
            />
          </div>

          {/* End Date Filter */}
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold block">الفترة الى:</span>
            <input
              type="date"
              value={filterEndDate}
              onChange={(e) => setFilterEndDate(e.target.value)}
              className="w-full px-3 py-2 text-[11px] border border-slate-200 bg-slate-50 focus:bg-white rounded-lg focus:ring-1 focus:ring-teal-500 font-mono font-bold"
              id="filter-end-date-input"
            />
          </div>

          {/* Min Rating Filter */}
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold block">الحد الأدنى لتقييم الدورة (%):</span>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={filterMinRating === "" ? 0 : filterMinRating}
                onChange={(e) => setFilterMinRating(Number(e.target.value))}
                className="w-full accent-teal-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                id="filter-rating-slider"
              />
              <span className="text-xs font-mono font-bold bg-slate-100 px-2 py-1 rounded border border-slate-200">
                {filterMinRating === "" ? "0" : filterMinRating}%
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* RESULTS GRID & TABLE (MULTI PROGRAMS AND SESSIONS DISCOVERY) */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden" id="results-table-wrapper">
        <div className="p-5 border-b border-rose-50/50 bg-slate-50/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-right" id="results-table-header">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-teal-600" />
              <h3 className="font-extrabold text-sm text-slate-800 font-sans">
                سجل الكادر والمدربين المعتمد مصنفين بالعلاقات المتعددة
              </h3>
            </div>
            <p className="text-[10.5px] text-slate-450 font-bold">انقر على صف أي مدرب أو على رمز توسيع اللائحة لعرض وتعديل البرامج التدريبية المخصصة وتواريخ تقييمها.</p>
          </div>
          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <button
              onClick={exportToExcel}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-2 border border-emerald-600 select-none cursor-pointer"
              id="btn-export-excel"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>تصدير إلى ملف إكسل Excel</span>
            </button>
            <span className="text-[11px] font-bold text-teal-800 bg-teal-50 px-3.5 py-1.5 rounded-full border border-teal-100 shrink-0">
              عدد المدربين المطابقين للفلترة: {filteredRecords.length} من {records.length}
            </span>
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="p-12 text-center space-y-4" id="view-empty-database">
            <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto border border-dashed border-slate-250/80">
              <Database className="w-6 h-6 text-slate-400" />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-extrabold text-sm text-slate-700">لا توجد سجلات مطابقة لطبيعة البحث والفلترة</h4>
              <p className="text-[11px] text-slate-400 max-w-md mx-auto leading-relaxed">
                لم نتمكن من العثور على أي مدربين أو برامج تدريبية تتطابق مع مدخلات حقول الفيلتر الحالية، قم بتغيير الفلاتر أو تصفيرها لعرض كافة السجلات.
              </p>
            </div>
            <button
              onClick={clearAllFilters}
              className="px-4 py-2 bg-slate-150 hover:bg-slate-200 text-slate-755 font-bold text-xs rounded-xl transition-all"
              id="btn-unmatched-reset"
            >
              عرض كافة السجلات المخزنة
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto w-full" id="table-horizontal-scroll">
            <table className="w-full text-right border-collapse text-xs" dir="rtl">
              <thead>
                <tr className="bg-slate-100/50 border-b border-slate-100 text-[11px] text-slate-500 font-bold select-none leading-none">
                  <th className="py-4 px-4 font-extrabold text-center w-12">م</th>
                  <th className="py-4 px-4 font-extrabold text-slate-800">اسم المدرب</th>
                  <th className="py-4 px-4 font-extrabold text-slate-700">الرقم القومي المصري</th>
                  <th className="py-4 px-4 font-extrabold text-slate-705">رقم المحمول</th>
                  <th className="py-4 px-4 font-extrabold">المؤهل الأكاديمي والتحصيل</th>
                  <th className="py-4 px-4 font-extrabold text-center">البرامج التدريبية المنفذة</th>
                  <th className="py-4 px-4 font-extrabold text-center">فترات التدريب</th>
                  <th className="py-4 px-4 font-extrabold text-center">متوسط التقييم العام</th>
                  <th className="py-4 px-4 font-extrabold text-center w-28">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 leading-relaxed font-semibold text-slate-700">
                {filteredRecords.map((rec, index) => {
                  const isExpanded = expandedTrainerId === rec.id;
                  const stats = calculateTrainerStats(rec);

                  return (
                    <React.Fragment key={rec.id}>
                      {/* Main row */}
                      <tr 
                        className={`hover:bg-slate-50/70 transition-colors duration-150 cursor-pointer ${
                          isExpanded ? "bg-slate-100/30" : ""
                        }`}
                        id={`db-row-${rec.id}`}
                        onClick={() => {
                          setExpandedTrainerId(isExpanded ? null : rec.id);
                        }}
                      >
                        <td className="py-4 px-4 font-mono text-[11px] text-slate-400 text-center">
                          {index + 1}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-900 font-sans">{rec.name}</span>
                            {rec.programs.length > 1 && (
                              <span className="px-1.5 py-0.5 bg-sky-50 text-sky-700 rounded text-[9.5px] font-bold border border-sky-100">مخضرم</span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4 font-mono text-[11px] text-slate-800 tracking-wide select-all">
                          {rec.nationalId}
                        </td>
                        <td className="py-4 px-4 font-mono text-[11px] text-slate-800 tracking-wider select-all">
                          {rec.phone}
                        </td>
                        <td className="py-4 px-4 font-sans text-slate-600 max-w-[150px] truncate" title={rec.qualification}>
                          {rec.qualification}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className="px-2.5 py-1 bg-teal-50/70 text-teal-850 rounded-lg text-[11px] font-bold border border-teal-100 shadow-2xs">
                            {stats.programCount} {stats.programCount === 1 ? "برنامج تدريبي" : "بروتوكولات برمجية"}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className="px-2 py-1 bg-indigo-50/70 text-indigo-750 rounded-lg text-[10.5px] font-bold border border-indigo-100 shadow-2xs">
                            {stats.totalSessions} {stats.totalSessions === 1 ? "فترة واحدة" : "فترات مختلفة"}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span 
                            className={`font-mono font-extrabold rounded-lg px-2.5 py-1 text-xs select-none ${
                              stats.averageRating >= 90 
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-2xs" 
                                : stats.averageRating >= 80 
                                  ? "bg-amber-50 text-amber-700 border border-amber-100 shadow-2xs" 
                                  : "bg-slate-50 text-slate-700 border border-slate-105"
                            }`}
                          >
                            {stats.averageRating > 0 ? `${stats.averageRating}%` : "0%"}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => setExpandedTrainerId(isExpanded ? null : rec.id)}
                              className={`p-1.5 hover:bg-slate-100 rounded-lg transition-transform ${
                                isExpanded ? "text-teal-600 scale-110" : "text-slate-400"
                              }`}
                              title={isExpanded ? "طي قائمة البرامج" : "عرض وتعديل البرامج التدريبية المنفذة"}
                            >
                              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={() => handleDownloadOriginalCV(rec)}
                              className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-all"
                              title="تصدير السيرة الذاتية الأصلية المرفوعة"
                              id={`btn-download-original-${rec.id}`}
                            >
                              <FileText className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleEditClick(rec)}
                              className="p-1.5 text-amber-500 hover:text-amber-750 hover:bg-amber-50 rounded-lg transition-all"
                              title="تعديل بيانات المدرب بالكامل"
                              id={`btn-edit-rec-${rec.id}`}
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteRecord(rec.id, rec.name)}
                              className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-all"
                              title="حذف هذا المدرب من السجل"
                              id={`btn-delete-rec-${rec.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expanded View showing programs & dates */}
                      {isExpanded && (
                        <tr className="bg-slate-50/50" id={`db-expanded-row-${rec.id}`}>
                          <td colSpan={9} className="p-0 border-b border-slate-200">
                            <div className="p-6 space-y-6 bg-slate-50 border-r-4 border-emerald-500 rounded-bl-3xl animate-in fade-in duration-300">
                              
                              {/* Header Expanded Title */}
                              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-205 pb-3">
                                <div className="space-y-1 text-right">
                                  <div className="flex items-center gap-3 flex-wrap">
                                    <h4 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                                      <GraduationCap className="w-4 h-4 text-emerald-600" />
                                      <span>الحقيبة والمسيرة المهنية الشاملة للمدرب: <strong>{rec.name}</strong></span>
                                    </h4>
                                    <button
                                      onClick={() => handleEditClick(rec)}
                                      className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 select-none"
                                      id={`btn-edit-exp-${rec.id}`}
                                    >
                                      <Pencil className="w-3 h-3" />
                                      <span>تعديل السجل الكامل</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDownloadOriginalCV(rec)}
                                      className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 select-none cursor-pointer"
                                      id={`btn-download-exp-${rec.id}`}
                                      title="تحميل السيرة الذاتية الأصلية المرفوعة لهذا المدرب"
                                    >
                                      <FileText className="w-3 h-3 text-emerald-600" />
                                      <span>تحميل السيرة الذاتية الأصلية</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteRecord(rec.id, rec.name);
                                      }}
                                      className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-800 border border-rose-200 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 select-none cursor-pointer"
                                      id={`btn-delete-exp-${rec.id}`}
                                      title="حذف هذا المدرب من السجل"
                                    >
                                      <Trash2 className="w-3 h-3 text-rose-600" />
                                      <span>مسح بيانات المدرب</span>
                                    </button>
                                  </div>
                                  <p className="text-[10.5px] text-slate-455 font-bold">
                                    المؤهل الدراسي المسفر: <span className="text-teal-700 text-[11px] font-bold">{rec.qualification}</span> | رقم الهوية: <span className="font-mono text-slate-600 font-bold">{rec.nationalId}</span> | رقم الجوال: <span className="font-mono text-slate-600 font-bold">{rec.phone}</span>
                                  </p>
                                </div>
                                <div className="text-left font-sans flex items-center gap-1.5 bg-white p-2.5 rounded-xl border border-slate-100 shadow-2xs text-[10.5px]">
                                  <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
                                  <span className="font-bold">المعدل العام للمدرب: </span>
                                  <strong className="text-emerald-700 font-extrabold text-xs">{stats.averageRating}%</strong>
                                </div>
                              </div>

                              {/* Programs Matrix Block */}
                              <div className="space-y-6 text-right">
                                <h5 className="font-bold text-xs text-slate-800 flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-slate-100 w-fit">
                                  <span>البرامج التدريبية المكلف بها مدربنا حالياً وسابقاً</span>
                                  <span className="bg-emerald-600 text-white rounded px-1.5 py-0.5 text-[9px] font-mono leading-none">{rec.programs.length}</span>
                                </h5>

                                {rec.programs.length === 0 ? (
                                  <div className="p-6 text-center bg-white rounded-2xl border border-dashed border-slate-200 text-slate-400 text-xs font-semibold">
                                    لم نتمكن من العثور على أي برامج معتمدة مسجلة لهذا المدرب حالياً، قم بتسجيل أحد البرامج أدناه.
                                  </div>
                                ) : (
                                  <div className="space-y-6">
                                    {rec.programs.map((prog, pIndex) => {
                                      const inlineInput = inlineNewSessions[prog.id] || { startDate: "", endDate: "", rating: "" };

                                      return (
                                        <div 
                                          key={prog.id} 
                                          className="bg-white rounded-2xl p-5 border border-slate-200 shadow-3xs space-y-4"
                                          id={`prog-card-${prog.id}`}
                                        >
                                          {/* Program card header */}
                                          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                                            <div className="flex items-center gap-2">
                                              <span className="w-5 h-5 bg-teal-50 text-teal-700 border border-teal-200/50 rounded-full flex items-center justify-center text-[10px] font-bold font-mono">
                                                {pIndex + 1}
                                              </span>
                                              <h6 className="font-extrabold text-xs text-slate-850 font-sans">
                                                {prog.name}
                                              </h6>
                                            </div>
                                            <button
                                              onClick={() => handleInlineDeleteProgram(rec.id, prog.id, prog.name)}
                                              className="p-1 px-2.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg text-[10px] font-bold border border-rose-150 transition-colors flex items-center gap-1 leading-none"
                                              title="حذف هذا البرنامج"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" />
                                              <span>حذف البرنامج بالكامل</span>
                                            </button>
                                          </div>

                                          {/* Execution Dates & Ratings inside program */}
                                          <div className="space-y-3">
                                            <span className="text-[10.5px] text-slate-400 font-bold block">
                                              التواريخ والمواعيد المسجلة لتنفيذ البرنامج وتقييمه المحقق:
                                            </span>

                                            {prog.sessions.length === 0 ? (
                                              <div className="p-4 text-center bg-slate-50/50 rounded-xl text-slate-400 text-[11px] font-bold border border-dashed border-slate-200">
                                                لا يوجد تاريخ تنفيذ أو موعد مسجل لهذا البرنامج حتى الآن. قم بتسجيل وتوثيق فترة تنفيذ الآن في الأسفل.
                                              </div>
                                            ) : (
                                              <div className="overflow-x-auto rounded-xl border border-slate-100 bg-slate-55/20">
                                                <table className="w-full text-right border-collapse text-xs" dir="rtl">
                                                  <thead>
                                                    <tr className="bg-slate-100/40 border-b border-slate-100 text-[10px] text-slate-450 font-extrabold leading-none select-none">
                                                      <th className="py-2.5 px-3 w-10 text-center">م</th>
                                                      <th className="py-2.5 px-3">تاريخ بداية التنفيذ</th>
                                                      <th className="py-2.5 px-3">تاريخ نهاية التنفيذ</th>
                                                      <th className="py-2.5 px-3 text-center">التقييم المحقق لطلب الجودة</th>
                                                      <th className="py-2.5 px-3 text-center w-16">حذف</th>
                                                    </tr>
                                                  </thead>
                                                  <tbody className="divide-y divide-slate-100 font-bold text-slate-700 font-mono">
                                                    {prog.sessions.map((sess, sIdx) => {
                                                      return (
                                                        <tr key={sess.id} className="hover:bg-slate-50 transition-colors">
                                                          <td className="py-2.5 px-3 text-center text-slate-400">{sIdx + 1}</td>
                                                          <td className="py-2.5 px-3">{sess.startDate}</td>
                                                          <td className="py-2.5 px-3">{sess.endDate}</td>
                                                          <td className="py-2.5 px-3 text-center">
                                                            <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded font-bold font-mono">
                                                              {sess.rating}%
                                                            </span>
                                                          </td>
                                                          <td className="py-2.5 px-3 text-center">
                                                            <button
                                                              onClick={() => handleInlineDeleteSession(rec.id, prog.id, sess.id)}
                                                              className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1.5 rounded transition-all"
                                                              title="حذف هذه الفترة"
                                                            >
                                                              <Trash2 className="w-3.5 h-3.5" />
                                                            </button>
                                                          </td>
                                                        </tr>
                                                      );
                                                    })}
                                                  </tbody>
                                                </table>
                                              </div>
                                            )}

                                            {/* Quick Inline form to add a session in this program */}
                                            <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 mt-2 space-y-2">
                                              <span className="text-[10px] text-slate-500 font-extrabold block">
                                                أضف فترة تنفيذ وموعد وتقييم جديد لهذا البرنامج يدوياً:
                                              </span>
                                              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                                                <div className="space-y-1">
                                                  <span className="text-[9.5px] text-slate-400 font-bold block">تاريخ البداية:</span>
                                                  <input 
                                                    type="date"
                                                    value={inlineInput.startDate}
                                                    onChange={(e) => setInlineNewSessions(prev => ({
                                                      ...prev,
                                                      [prog.id]: {
                                                        ...(prev[prog.id] || { startDate: "", endDate: "", rating: "" }),
                                                        startDate: e.target.value
                                                      }
                                                    }))}
                                                    className="w-full px-2.5 py-1 text-xs border border-slate-250 bg-white rounded font-mono font-bold"
                                                  />
                                                </div>
                                                <div className="space-y-1">
                                                  <span className="text-[9.5px] text-slate-400 font-bold block">تاريخ النهاية:</span>
                                                  <input 
                                                    type="date"
                                                    value={inlineInput.endDate}
                                                    onChange={(e) => setInlineNewSessions(prev => ({
                                                      ...prev,
                                                      [prog.id]: {
                                                        ...(prev[prog.id] || { startDate: "", endDate: "", rating: "" }),
                                                        endDate: e.target.value
                                                      }
                                                    }))}
                                                    className="w-full px-2.5 py-1 text-xs border border-slate-250 bg-white rounded font-mono font-bold"
                                                  />
                                                </div>
                                                <div className="space-y-1">
                                                  <span className="text-[9.5px] text-slate-400 font-bold block">التقييم (%):</span>
                                                  <input 
                                                    type="number"
                                                    min={0}
                                                    max={100}
                                                    placeholder="90"
                                                    value={inlineInput.rating}
                                                    onChange={(e) => {
                                                      const val = e.target.value;
                                                      setInlineNewSessions(prev => ({
                                                        ...prev,
                                                        [prog.id]: {
                                                          ...(prev[prog.id] || { startDate: "", endDate: "", rating: "" }),
                                                          rating: val === "" ? "" : parseInt(val)
                                                        }
                                                      }));
                                                    }}
                                                    className="w-full px-2.5 py-1 text-xs border border-slate-250 bg-white rounded text-right font-mono font-bold"
                                                  />
                                                </div>
                                                <div>
                                                  <button
                                                    onClick={() => handleInlineAddSession(rec.id, prog.id)}
                                                    className="py-1 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10.5px] rounded border border-emerald-700 transition-colors w-full flex items-center justify-center gap-1"
                                                    id={`btn-add-session-inline-${prog.id}`}
                                                  >
                                                    <Plus className="w-3.5 h-3.5" />
                                                    <span>تسجيل الفترة</span>
                                                  </button>
                                                </div>
                                              </div>
                                            </div>

                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}

                                {/* Inline Form to add a new program under this trainer directly */}
                                <div className="bg-teal-50/20 p-4 rounded-2xl border border-dashed border-teal-200 mt-4 space-y-3">
                                  <span className="text-xs font-bold text-teal-800 flex items-center gap-1">
                                    <BookOpen className="w-3.5 h-3.5" />
                                    تسجيل وإضافة برنامج تدريبي جديد بالكامل لهذا المدرب مباشرة:
                                  </span>
                                  <div className="flex flex-col sm:flex-row gap-3 items-end">
                                    <div className="space-y-1 flex-1 text-right w-full">
                                      <span className="text-[10px] text-slate-400 font-bold block">اسم البرنامج المضاف حديثاً:</span>
                                      <input
                                        type="text"
                                        placeholder="التحول الرقمي والحوسبة الحركية السحابية..."
                                        value={inlineNewProgramNames[rec.id] || ""}
                                        onChange={(e) => setInlineNewProgramNames(prev => ({
                                          ...prev,
                                          [rec.id]: e.target.value
                                        }))}
                                        className="w-full px-3 py-1.5 text-xs border border-teal-200 rounded-lg bg-white focus:ring-1 focus:ring-teal-500 font-bold"
                                      />
                                    </div>
                                    <button
                                      onClick={() => handleInlineAddProgram(rec.id)}
                                      className="py-1.5 px-5 bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                                      id={`btn-add-prog-inline-${rec.id}`}
                                    >
                                      <Plus className="w-4 h-4" />
                                      <span>حفظ البرنامج</span>
                                    </button>
                                  </div>
                                </div>

                              </div>

                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
