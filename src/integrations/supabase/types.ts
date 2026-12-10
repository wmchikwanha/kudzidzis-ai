export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      assessments: {
        Row: {
          course_code: string | null
          created_at: string
          id: string
          level: string
          original_text: string
          redacted_text: string | null
          redaction_summary: NonNullable<Json>
          source_file_name: string | null
          source_sha256: string | null
          status: Database["public"]["Enums"]["assessment_status"]
          subject_area: Database["public"]["Enums"]["subject_area"]
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_code?: string | null
          created_at?: string
          id?: string
          level?: string
          original_text: string
          redacted_text?: string | null
          redaction_summary?: NonNullable<Json>
          source_file_name?: string | null
          source_sha256?: string | null
          status?: Database["public"]["Enums"]["assessment_status"]
          subject_area?: Database["public"]["Enums"]["subject_area"]
          title: string
          user_id: string
        }
        Update: {
          course_code?: string | null
          created_at?: string
          id?: string
          level?: string
          original_text?: string
          redacted_text?: string | null
          redaction_summary?: NonNullable<Json>
          source_file_name?: string | null
          source_sha256?: string | null
          status?: Database["public"]["Enums"]["assessment_status"]
          subject_area?: Database["public"]["Enums"]["subject_area"]
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      cultural_contexts: {
        Row: {
          id: string
          subject_area: Database["public"]["Enums"]["subject_area"] | null
          usage_note: string | null
          western_pattern: string
          zimbabwean_replacement: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          subject_area?: Database["public"]["Enums"]["subject_area"] | null
          usage_note?: string | null
          western_pattern: string
          zimbabwean_replacement: string
        }
        Update: {
          id?: string
          subject_area?: Database["public"]["Enums"]["subject_area"] | null
          usage_note?: string | null
          western_pattern?: string
          zimbabwean_replacement?: string
        }
        Relationships: []
      }
      generation_runs: {
        Row: {
          app_commit: string | null
          assessment_id: string
          created_at: string
          error: string | null
          finished_at: string | null
          id: string
          kind: string
          model: string | null
          prompt_version: string | null
          started_at: string | null
          status: Database["public"]["Enums"]["run_status"]
        }
        ComputedFields: never
        Insert: {
          app_commit?: string | null
          assessment_id: string
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          kind?: string
          model?: string | null
          prompt_version?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["run_status"]
        }
        Update: {
          app_commit?: string | null
          assessment_id?: string
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          kind?: string
          model?: string | null
          prompt_version?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["run_status"]
        }
        Relationships: [
          {
            foreignKeyName: "generation_runs_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
        ]
      }
      governance_logs: {
        Row: {
          app_commit: string | null
          assessment_id: string
          created_at: string
          document_hash: string
          id: string
          log_json: NonNullable<Json>
          model_used: string | null
          prompt_version: string | null
          run_id: string | null
          superseded_at: string | null
          user_id: string
          validation_status: string
        }
        ComputedFields: never
        Insert: {
          app_commit?: string | null
          assessment_id: string
          created_at?: string
          document_hash: string
          id?: string
          log_json: NonNullable<Json>
          model_used?: string | null
          prompt_version?: string | null
          run_id?: string | null
          superseded_at?: string | null
          user_id: string
          validation_status?: string
        }
        Update: {
          app_commit?: string | null
          assessment_id?: string
          created_at?: string
          document_hash?: string
          id?: string
          log_json?: NonNullable<Json>
          model_used?: string | null
          prompt_version?: string | null
          run_id?: string | null
          superseded_at?: string | null
          user_id?: string
          validation_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "governance_logs_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "governance_logs_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "generation_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          department: string | null
          full_name: string | null
          id: string
          institution: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department?: string | null
          full_name?: string | null
          id: string
          institution?: string | null
        }
        Update: {
          created_at?: string
          department?: string | null
          full_name?: string | null
          id?: string
          institution?: string | null
        }
        Relationships: []
      }
      redesigns: {
        Row: {
          alignment_rationale: string | null
          alignment_score: number
          app_commit: string | null
          assessment_id: string
          content_markdown: string
          created_at: string
          generation_ms: number | null
          id: string
          model_used: string | null
          prompt_version: string | null
          run_id: string | null
          scoring_version: string | null
          superseded_at: string | null
          validation_errors: Json | null
          validation_status: string
          variant: Database["public"]["Enums"]["variant_type"]
        }
        ComputedFields: never
        Insert: {
          alignment_rationale?: string | null
          alignment_score: number
          app_commit?: string | null
          assessment_id: string
          content_markdown: string
          created_at?: string
          generation_ms?: number | null
          id?: string
          model_used?: string | null
          prompt_version?: string | null
          run_id?: string | null
          scoring_version?: string | null
          superseded_at?: string | null
          validation_errors?: Json | null
          validation_status?: string
          variant: Database["public"]["Enums"]["variant_type"]
        }
        Update: {
          alignment_rationale?: string | null
          alignment_score?: number
          app_commit?: string | null
          assessment_id?: string
          content_markdown?: string
          created_at?: string
          generation_ms?: number | null
          id?: string
          model_used?: string | null
          prompt_version?: string | null
          run_id?: string | null
          scoring_version?: string | null
          superseded_at?: string | null
          validation_errors?: Json | null
          validation_status?: string
          variant?: Database["public"]["Enums"]["variant_type"]
        }
        Relationships: [
          {
            foreignKeyName: "redesigns_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "redesigns_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "generation_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist: {
        Row: {
          created_at: string
          email: string
          id: string
          institution: string | null
          role: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          institution?: string | null
          role?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          institution?: string | null
          role?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      scrub_pii: { Args: { t: string }; Returns: string }
    }
    Enums: {
      assessment_status: "draft" | "variants_generated" | "log_generated"
      run_status: "queued" | "running" | "succeeded" | "failed" | "cancelled"
      subject_area:
        | "economics_business"
        | "sciences"
        | "engineering"
        | "humanities_law"
        | "health_sciences"
        | "education"
        | "agriculture"
        | "computing"
        | "other"
      variant_type: "ai_assisted" | "ai_limited" | "ai_resistant"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      assessment_status: ["draft", "variants_generated", "log_generated"],
      run_status: ["queued", "running", "succeeded", "failed", "cancelled"],
      subject_area: [
        "economics_business",
        "sciences",
        "engineering",
        "humanities_law",
        "health_sciences",
        "education",
        "agriculture",
        "computing",
        "other",
      ],
      variant_type: ["ai_assisted", "ai_limited", "ai_resistant"],
    },
  },
} as const
