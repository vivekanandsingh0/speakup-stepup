export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      demo_signups: {
        Row: {
          id: string;
          name: string;
          school_or_institute: string;
          city: string;
          phone: string;
          source: string;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          school_or_institute: string;
          city: string;
          phone: string;
          source?: string;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          school_or_institute?: string;
          city?: string;
          phone?: string;
          source?: string;
          status?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      guide_downloads: {
        Row: {
          id: string;
          asset_name: string;
          page: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          asset_name: string;
          page?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          asset_name?: string;
          page?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      site_content: {
        Row: {
          key: string;
          value: Json;
          updated_at: string;
        };
        Insert: {
          key: string;
          value?: Json;
          updated_at?: string;
        };
        Update: {
          key?: string;
          value?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
