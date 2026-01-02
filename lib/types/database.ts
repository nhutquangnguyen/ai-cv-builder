export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          phone: string | null
          location: string | null
          linkedin_url: string | null
          github_url: string | null
          website_url: string | null
          summary: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          phone?: string | null
          location?: string | null
          linkedin_url?: string | null
          github_url?: string | null
          website_url?: string | null
          summary?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          phone?: string | null
          location?: string | null
          linkedin_url?: string | null
          github_url?: string | null
          website_url?: string | null
          summary?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      work_experiences: {
        Row: {
          id: string
          user_id: string
          company_name: string
          position_title: string
          location: string | null
          start_date: string
          end_date: string | null
          is_current: boolean
          description: string | null
          achievements: Json
          technologies: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          company_name: string
          position_title: string
          location?: string | null
          start_date: string
          end_date?: string | null
          is_current?: boolean
          description?: string | null
          achievements?: Json
          technologies?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          company_name?: string
          position_title?: string
          location?: string | null
          start_date?: string
          end_date?: string | null
          is_current?: boolean
          description?: string | null
          achievements?: Json
          technologies?: Json
          created_at?: string
          updated_at?: string
        }
      }
      education: {
        Row: {
          id: string
          user_id: string
          institution_name: string
          degree: string
          field_of_study: string | null
          location: string | null
          start_date: string
          end_date: string | null
          is_current: boolean
          grade: string | null
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          institution_name: string
          degree: string
          field_of_study?: string | null
          location?: string | null
          start_date: string
          end_date?: string | null
          is_current?: boolean
          grade?: string | null
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          institution_name?: string
          degree?: string
          field_of_study?: string | null
          location?: string | null
          start_date?: string
          end_date?: string | null
          is_current?: boolean
          grade?: string | null
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      skills: {
        Row: {
          id: string
          user_id: string
          name: string
          category: string | null
          proficiency_level: string | null
          years_of_experience: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          category?: string | null
          proficiency_level?: string | null
          years_of_experience?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          category?: string | null
          proficiency_level?: string | null
          years_of_experience?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      cvs: {
        Row: {
          id: string
          user_id: string
          name: string
          position_title: string
          company_name: string | null
          job_description: string | null
          status: string
          match_score: number | null
          template_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          position_title: string
          company_name?: string | null
          job_description?: string | null
          status?: string
          match_score?: number | null
          template_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          position_title?: string
          company_name?: string | null
          job_description?: string | null
          status?: string
          match_score?: number | null
          template_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      job_analyses: {
        Row: {
          id: string
          cv_id: string
          required_skills: Json
          preferred_skills: Json
          required_experiences: Json
          key_responsibilities: Json
          education_requirements: string | null
          years_experience_required: number | null
          analysis_summary: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          cv_id: string
          required_skills?: Json
          preferred_skills?: Json
          required_experiences?: Json
          key_responsibilities?: Json
          education_requirements?: string | null
          years_experience_required?: number | null
          analysis_summary?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          cv_id?: string
          required_skills?: Json
          preferred_skills?: Json
          required_experiences?: Json
          key_responsibilities?: Json
          education_requirements?: string | null
          years_experience_required?: number | null
          analysis_summary?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      match_recommendations: {
        Row: {
          id: string
          cv_id: string
          overall_score: number
          skills_match_score: number | null
          experience_match_score: number | null
          education_match_score: number | null
          missing_skills: Json
          matching_skills: Json
          gaps: Json
          recommendations: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          cv_id: string
          overall_score: number
          skills_match_score?: number | null
          experience_match_score?: number | null
          education_match_score?: number | null
          missing_skills?: Json
          matching_skills?: Json
          gaps?: Json
          recommendations?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          cv_id?: string
          overall_score?: number
          skills_match_score?: number | null
          experience_match_score?: number | null
          education_match_score?: number | null
          missing_skills?: Json
          matching_skills?: Json
          gaps?: Json
          recommendations?: Json
          created_at?: string
          updated_at?: string
        }
      }
      cv_sections: {
        Row: {
          id: string
          cv_id: string
          section_type: string
          section_order: number
          work_experience_id: string | null
          education_id: string | null
          skill_id: string | null
          custom_title: string | null
          custom_content: string | null
          custom_data: Json | null
          is_visible: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          cv_id: string
          section_type: string
          section_order: number
          work_experience_id?: string | null
          education_id?: string | null
          skill_id?: string | null
          custom_title?: string | null
          custom_content?: string | null
          custom_data?: Json | null
          is_visible?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          cv_id?: string
          section_type?: string
          section_order?: number
          work_experience_id?: string | null
          education_id?: string | null
          skill_id?: string | null
          custom_title?: string | null
          custom_content?: string | null
          custom_data?: Json | null
          is_visible?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

// Helper types for easier use
export type Profile = Database['public']['Tables']['profiles']['Row']
export type WorkExperience = Database['public']['Tables']['work_experiences']['Row']
export type Education = Database['public']['Tables']['education']['Row']
export type Skill = Database['public']['Tables']['skills']['Row']
export type CV = Database['public']['Tables']['cvs']['Row']
export type JobAnalysis = Database['public']['Tables']['job_analyses']['Row']
export type MatchRecommendation = Database['public']['Tables']['match_recommendations']['Row']
export type CVSection = Database['public']['Tables']['cv_sections']['Row']
