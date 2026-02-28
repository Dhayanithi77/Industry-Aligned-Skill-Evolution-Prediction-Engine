export interface ResumeAnalysis {
  match_score: number;
  missing_skills: string[];
  suggested_courses: { skill: string; course_name: string; platform: string }[];
  strengths: string[];
  improvement_suggestions: string[];
  tailored_summary: string;
}

export interface Course {
  id: number;
  college_id?: number;
  name: string;
  domain: string;
  syllabus: string;
  alignment_score: number;
}

export interface User {
  id: number;
  email: string;
  role: 'student' | 'college' | 'enterprise';
  name: string;
  district?: string;
}

export interface Skill {
  id: number;
  name: string;
  category: string;
  demand_score: number;
  growth_rate: number;
  automation_risk: number;
  historical_data: number[];
}

export interface SkillPrediction {
  skill: string;
  predictions: { year: number; value: number }[];
  growth_rate: number;
  confidence_score: number;
  emerging_status: boolean;
}

export interface AutomationRisk {
  automation_risk: number;
  obsolete_trend: boolean;
  transition_recommendations: string[];
  survival_skills: string[];
}

export interface CurriculumAnalysis {
  alignment_score: number;
  skill_gap_percentage: number;
  missing_skills: string[];
  recommended_additions: string[];
}

export interface LearningPlan {
  weekly_schedule: {
    day: string;
    activities: { 
      id: string;
      time: string; 
      task: string;
      completed: boolean;
    }[];
  }[];
  intensity_level: string;
  monthly_milestones: string[];
  estimated_completion_time: string;
}
