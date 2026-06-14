export interface Certifications {
  obtained_courses: string[];
  delivered_courses: string[];
}

export interface RecommendedProgram {
  program_name: string;
  description: string;
  reason: string;
  target_level: string;
  match_percentage: number;
}

export interface BasicInfo {
  date_of_birth: string;
  age: string;
  phone: string;
  address: string;
  email: string;
  social_media: string[];
}

export interface CVAnalysisResult {
  trainer_name: string;
  profile_summary: string;
  primary_specialty: string;
  secondary_specialty: string;
  education: string[];
  experience: string[];
  certifications: Certifications;
  skills: string[];
  languages: string[];
  core_domains: string[];
  strength_analysis: string[];
  experience_level: string;
  suggested_training_path: string[];
  recommended_training_programs: RecommendedProgram[];
  basic_info: BasicInfo;
  is_fallback?: boolean;
}

export interface SavedCV {
  id: string;
  fileName: string;
  primarySpecialty: string;
  experienceLevel: string;
  savedAt: string;
  result: CVAnalysisResult;
  pastedText?: string;
  originalFileBase64?: string;
  originalFileMimeType?: string;
  originalFileName?: string;
}

export interface CustomProgramAnalysisResult {
  program_name: string;
  match_percentage: number;
  suitability_analysis: string;
  strengths: string[];
  gaps: string[];
  tailoring_recommendations: string[];
  is_fallback?: boolean;
}

export interface MatchingRecommendation {
  cv_id: string;
  match_percentage: number;
  suitability_description: string;
  key_strength: string;
  suggested_tailoring: string;
}

export interface BatchMatchingResult {
  recommendations: MatchingRecommendation[];
  is_fallback?: boolean;
}

