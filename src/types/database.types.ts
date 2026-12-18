export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string;
          actor_id: string | null;
          created_at: string;
          entity_id: string | null;
          entity_type: string;
          id: string;
          metadata: Json;
        };
        Insert: {
          action: string;
          actor_id?: string | null;
          created_at?: string;
          entity_id?: string | null;
          entity_type: string;
          id?: string;
          metadata?: Json;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          created_at?: string;
          entity_id?: string | null;
          entity_type?: string;
          id?: string;
          metadata?: Json;
        };
        Relationships: [
          {
            foreignKeyName: "activity_logs_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      agencies: {
        Row: {
          address: string;
          agency_level: string;
          applicant_user_id: string | null;
          created_at: string;
          description: string;
          email: string;
          id: string;
          name: string;
          officer_name: string;
          officer_nip: string;
          officer_title: string;
          phone: string;
          region_id: string | null;
          rejection_reason: string | null;
          service_hours: string;
          short_name: string;
          status: Database["public"]["Enums"]["agency_status"];
          updated_at: string;
          verification_document: string | null;
          verified_at: string | null;
          website: string;
        };
        Insert: {
          address?: string;
          agency_level?: string;
          applicant_user_id?: string | null;
          created_at?: string;
          description?: string;
          email: string;
          id?: string;
          name: string;
          officer_name?: string;
          officer_nip?: string;
          officer_title?: string;
          phone?: string;
          region_id?: string | null;
          rejection_reason?: string | null;
          service_hours?: string;
          short_name?: string;
          status?: Database["public"]["Enums"]["agency_status"];
          updated_at?: string;
          verification_document?: string | null;
          verified_at?: string | null;
          website?: string;
        };
        Update: {
          address?: string;
          agency_level?: string;
          applicant_user_id?: string | null;
          created_at?: string;
          description?: string;
          email?: string;
          id?: string;
          name?: string;
          officer_name?: string;
          officer_nip?: string;
          officer_title?: string;
          phone?: string;
          region_id?: string | null;
          rejection_reason?: string | null;
          service_hours?: string;
          short_name?: string;
          status?: Database["public"]["Enums"]["agency_status"];
          updated_at?: string;
          verification_document?: string | null;
          verified_at?: string | null;
          website?: string;
        };
        Relationships: [
          {
            foreignKeyName: "agencies_applicant_user_id_fkey";
            columns: ["applicant_user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "agencies_region_id_fkey";
            columns: ["region_id"];
            isOneToOne: false;
            referencedRelation: "regions";
            referencedColumns: ["id"];
          },
        ];
      };
      feedbacks: {
        Row: {
          content: string;
          created_at: string;
          id: string;
          project_id: string;
          responded_by: string | null;
          response: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          content: string;
          created_at?: string;
          id?: string;
          project_id: string;
          responded_by?: string | null;
          response?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          content?: string;
          created_at?: string;
          id?: string;
          project_id?: string;
          responded_by?: string | null;
          response?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "feedbacks_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "feedbacks_responded_by_fkey";
            columns: ["responded_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "feedbacks_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          agency_id: string | null;
          created_at: string;
          email: string;
          full_name: string;
          id: string;
          role: Database["public"]["Enums"]["user_role"];
          status: Database["public"]["Enums"]["user_status"];
          updated_at: string;
        };
        Insert: {
          agency_id?: string | null;
          created_at?: string;
          email: string;
          full_name?: string;
          id: string;
          role?: Database["public"]["Enums"]["user_role"];
          status?: Database["public"]["Enums"]["user_status"];
          updated_at?: string;
        };
        Update: {
          agency_id?: string | null;
          created_at?: string;
          email?: string;
          full_name?: string;
          id?: string;
          role?: Database["public"]["Enums"]["user_role"];
          status?: Database["public"]["Enums"]["user_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agencies";
            referencedColumns: ["id"];
          },
        ];
      };
      project_categories: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      project_media: {
        Row: {
          caption: string | null;
          created_at: string;
          file_path: string;
          file_type: string;
          id: string;
          project_id: string;
        };
        Insert: {
          caption?: string | null;
          created_at?: string;
          file_path: string;
          file_type?: string;
          id?: string;
          project_id: string;
        };
        Update: {
          caption?: string | null;
          created_at?: string;
          file_path?: string;
          file_type?: string;
          id?: string;
          project_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "project_media_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      project_updates: {
        Row: {
          created_at: string;
          documents: Json;
          evidence_caption: string | null;
          id: string;
          notes: string;
          photos: Json;
          progress: number;
          project_id: string;
          stage_label: string;
          title: string;
          updated_by: string | null;
        };
        Insert: {
          created_at?: string;
          documents?: Json;
          evidence_caption?: string | null;
          id?: string;
          notes: string;
          photos?: Json;
          progress: number;
          project_id: string;
          stage_label?: string;
          title?: string;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string;
          documents?: Json;
          evidence_caption?: string | null;
          id?: string;
          notes?: string;
          photos?: Json;
          progress?: number;
          project_id?: string;
          stage_label?: string;
          title?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "project_updates_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "project_updates_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      projects: {
        Row: {
          agency_id: string;
          budget_ceiling: number;
          budget_data: Json;
          category_id: string;
          code: string;
          contract_info: Json;
          contractor: string | null;
          created_at: string;
          description: string | null;
          end_date: string;
          funding_source: string | null;
          id: string;
          image_url: string;
          is_planned: boolean;
          latitude: number | null;
          location_detail: Json;
          longitude: number | null;
          name: string;
          progress: number;
          realization: number;
          region_id: string;
          scope_of_work: Json;
          stakeholders: Json;
          start_date: string;
          status: Database["public"]["Enums"]["project_status"];
          supporting_documents: Json;
          updated_at: string;
        };
        Insert: {
          agency_id: string;
          budget_ceiling?: number;
          budget_data?: Json;
          category_id: string;
          code: string;
          contract_info?: Json;
          contractor?: string | null;
          created_at?: string;
          description?: string | null;
          end_date: string;
          funding_source?: string | null;
          id?: string;
          image_url?: string;
          is_planned?: boolean;
          latitude?: number | null;
          location_detail?: Json;
          longitude?: number | null;
          name: string;
          progress?: number;
          realization?: number;
          region_id: string;
          scope_of_work?: Json;
          stakeholders?: Json;
          start_date: string;
          status?: Database["public"]["Enums"]["project_status"];
          supporting_documents?: Json;
          updated_at?: string;
        };
        Update: {
          agency_id?: string;
          budget_ceiling?: number;
          budget_data?: Json;
          category_id?: string;
          code?: string;
          contract_info?: Json;
          contractor?: string | null;
          created_at?: string;
          description?: string | null;
          end_date?: string;
          funding_source?: string | null;
          id?: string;
          image_url?: string;
          is_planned?: boolean;
          latitude?: number | null;
          location_detail?: Json;
          longitude?: number | null;
          name?: string;
          progress?: number;
          realization?: number;
          region_id?: string;
          scope_of_work?: Json;
          stakeholders?: Json;
          start_date?: string;
          status?: Database["public"]["Enums"]["project_status"];
          supporting_documents?: Json;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projects_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agencies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "projects_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "project_categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "projects_region_id_fkey";
            columns: ["region_id"];
            isOneToOne: false;
            referencedRelation: "regions";
            referencedColumns: ["id"];
          },
        ];
      };
      regions: {
        Row: {
          boundary: unknown | null;
          code: string;
          created_at: string;
          id: string;
          name: string;
          parent_id: string | null;
          type: Database["public"]["Enums"]["region_type"];
          updated_at: string;
        };
        Insert: {
          boundary?: unknown | null;
          code: string;
          created_at?: string;
          id?: string;
          name: string;
          parent_id?: string | null;
          type: Database["public"]["Enums"]["region_type"];
          updated_at?: string;
        };
        Update: {
          boundary?: unknown | null;
          code?: string;
          created_at?: string;
          id?: string;
          name?: string;
          parent_id?: string | null;
          type?: Database["public"]["Enums"]["region_type"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "regions_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "regions";
            referencedColumns: ["id"];
          },
        ];
      };
      report_media: {
        Row: {
          caption: string | null;
          created_at: string;
          file_path: string;
          id: string;
          report_id: string;
          uploaded_by: string | null;
          uploaded_by_role: string;
        };
        Insert: {
          caption?: string | null;
          created_at?: string;
          file_path: string;
          id?: string;
          report_id: string;
          uploaded_by?: string | null;
          uploaded_by_role?: string;
        };
        Update: {
          caption?: string | null;
          created_at?: string;
          file_path?: string;
          id?: string;
          report_id?: string;
          uploaded_by?: string | null;
          uploaded_by_role?: string;
        };
        Relationships: [
          {
            foreignKeyName: "report_media_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "reports";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "report_media_uploaded_by_fkey";
            columns: ["uploaded_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      report_status_histories: {
        Row: {
          created_at: string;
          id: string;
          new_status: Database["public"]["Enums"]["report_status"];
          notes: string | null;
          previous_status: Database["public"]["Enums"]["report_status"] | null;
          report_id: string;
          updated_by: string | null;
        };
        Insert: {
          created_at?: string;
          id?: string;
          new_status: Database["public"]["Enums"]["report_status"];
          notes?: string | null;
          previous_status?: Database["public"]["Enums"]["report_status"] | null;
          report_id: string;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          new_status?: Database["public"]["Enums"]["report_status"];
          notes?: string | null;
          previous_status?: Database["public"]["Enums"]["report_status"] | null;
          report_id?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "report_status_histories_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "reports";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "report_status_histories_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      reports: {
        Row: {
          category: string;
          created_at: string;
          description: string;
          id: string;
          latitude: number | null;
          location: string;
          longitude: number | null;
          moderation_status: Database["public"]["Enums"]["report_moderation_status"];
          priority: Database["public"]["Enums"]["report_priority"];
          project_id: string;
          status: Database["public"]["Enums"]["report_status"];
          title: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          category: string;
          created_at?: string;
          description: string;
          id?: string;
          latitude?: number | null;
          location: string;
          longitude?: number | null;
          moderation_status?: Database["public"]["Enums"]["report_moderation_status"];
          priority?: Database["public"]["Enums"]["report_priority"];
          project_id: string;
          status?: Database["public"]["Enums"]["report_status"];
          title: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          description?: string;
          id?: string;
          latitude?: number | null;
          location?: string;
          longitude?: number | null;
          moderation_status?: Database["public"]["Enums"]["report_moderation_status"];
          priority?: Database["public"]["Enums"]["report_priority"];
          project_id?: string;
          status?: Database["public"]["Enums"]["report_status"];
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reports_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      news: {
        Row: {
          agency_id: string | null;
          author_name: string;
          category: string;
          content: string;
          created_at: string;
          excerpt: string;
          id: string;
          image_caption: string;
          image_url: string;
          is_featured: boolean;
          is_published: boolean;
          project_id: string | null;
          published_at: string;
          region: string;
          slug: string;
          source_url: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          agency_id?: string | null;
          author_name?: string;
          category?: string;
          content: string;
          created_at?: string;
          excerpt: string;
          id?: string;
          image_caption?: string;
          image_url?: string;
          is_featured?: boolean;
          is_published?: boolean;
          project_id?: string | null;
          published_at?: string;
          region?: string;
          slug: string;
          source_url?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          agency_id?: string | null;
          author_name?: string;
          category?: string;
          content?: string;
          created_at?: string;
          excerpt?: string;
          id?: string;
          image_caption?: string;
          image_url?: string;
          is_featured?: boolean;
          is_published?: boolean;
          project_id?: string | null;
          published_at?: string;
          region?: string;
          slug?: string;
          source_url?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "news_agency_id_fkey";
            columns: ["agency_id"];
            isOneToOne: false;
            referencedRelation: "agencies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "news_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      project_risk_analyses: {
        Row: {
          analyzed_at: string;
          confidence_level: "low" | "medium" | "high";
          created_at: string;
          data_limitations: string;
          id: string;
          model_used: string;
          project_id: string;
          prompt_version: string;
          recommendations: Json;
          risk_indicators: Json;
          risk_level: "low" | "medium" | "high" | "critical";
          risk_reason: string;
          source_data_version: string;
          summary: string;
        };
        Insert: {
          analyzed_at?: string;
          confidence_level: "low" | "medium" | "high";
          created_at?: string;
          data_limitations: string;
          id?: string;
          model_used: string;
          project_id: string;
          prompt_version: string;
          recommendations?: Json;
          risk_indicators?: Json;
          risk_level: "low" | "medium" | "high" | "critical";
          risk_reason: string;
          source_data_version: string;
          summary: string;
        };
        Update: {
          analyzed_at?: string;
          confidence_level?: "low" | "medium" | "high";
          created_at?: string;
          data_limitations?: string;
          id?: string;
          model_used?: string;
          project_id?: string;
          prompt_version?: string;
          recommendations?: Json;
          risk_indicators?: Json;
          risk_level?: "low" | "medium" | "high" | "critical";
          risk_reason?: string;
          source_data_version?: string;
          summary?: string;
        };
        Relationships: [
          {
            foreignKeyName: "project_risk_analyses_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      project_risk_analysis_jobs: {
        Row: {
          attempts: number;
          completed_at: string | null;
          created_at: string;
          id: string;
          last_error: string | null;
          locked_at: string | null;
          max_attempts: number;
          project_id: string;
          scheduled_for: string;
          source_data_version: string;
          status: "pending" | "processing" | "completed" | "failed";
          updated_at: string;
        };
        Insert: {
          attempts?: number;
          completed_at?: string | null;
          created_at?: string;
          id?: string;
          last_error?: string | null;
          locked_at?: string | null;
          max_attempts?: number;
          project_id: string;
          scheduled_for?: string;
          source_data_version: string;
          status?: "pending" | "processing" | "completed" | "failed";
          updated_at?: string;
        };
        Update: {
          attempts?: number;
          completed_at?: string | null;
          created_at?: string;
          id?: string;
          last_error?: string | null;
          locked_at?: string | null;
          max_attempts?: number;
          project_id?: string;
          scheduled_for?: string;
          source_data_version?: string;
          status?: "pending" | "processing" | "completed" | "failed";
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "project_risk_analysis_jobs_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: true;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      system_settings: {
        Row: {
          created_at: string;
          id: string;
          key: string;
          updated_at: string;
          value: Json;
        };
        Insert: {
          created_at?: string;
          id?: string;
          key: string;
          updated_at?: string;
          value?: Json;
        };
        Update: {
          created_at?: string;
          id?: string;
          key?: string;
          updated_at?: string;
          value?: Json;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      ensure_my_profile: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      claim_due_project_risk_jobs: {
        Args: { p_limit?: number };
        Returns: Database["public"]["Tables"]["project_risk_analysis_jobs"]["Row"][];
      };
      compute_project_ai_snapshot_version: {
        Args: { p_project_id: string };
        Returns: string;
      };
      get_my_agency_id: {
        Args: Record<PropertyKey, never>;
        Returns: string | null;
      };
      get_my_role: {
        Args: Record<PropertyKey, never>;
        Returns: Database["public"]["Enums"]["user_role"] | null;
      };
      get_my_status: {
        Args: Record<PropertyKey, never>;
        Returns: Database["public"]["Enums"]["user_status"] | null;
      };
      is_active_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      is_active_citizen: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      is_verified_agency_staff: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: {
      agency_status: "pending" | "verified" | "rejected" | "suspended";
      project_status: "planned" | "ongoing" | "completed" | "delayed";
      region_type: "province" | "regency" | "city" | "district" | "village";
      report_moderation_status: "pending" | "approved" | "flagged" | "hidden";
      report_priority: "low" | "medium" | "high" | "critical";
      report_status: "received" | "verified" | "in_progress" | "resolved" | "rejected";
      user_role: "citizen" | "government" | "admin";
      user_status: "active" | "suspended";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type PublicSchema = Database["public"];

export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"];
export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"];
export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T];
