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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          created_at: string
          customer_name: string
          customer_phone: string
          ends_at: string
          id: string
          service_id: string
          shop_id: string
          starts_at: string
          status: Database["public"]["Enums"]["appointment_status"]
        }
        Insert: {
          created_at?: string
          customer_name: string
          customer_phone: string
          ends_at: string
          id?: string
          service_id: string
          shop_id: string
          starts_at: string
          status?: Database["public"]["Enums"]["appointment_status"]
        }
        Update: {
          created_at?: string
          customer_name?: string
          customer_phone?: string
          ends_at?: string
          id?: string
          service_id?: string
          shop_id?: string
          starts_at?: string
          status?: Database["public"]["Enums"]["appointment_status"]
        }
        Relationships: [
          {
            foreignKeyName: "appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          active: boolean
          created_at: string
          duration_minutes: number
          id: string
          name: string
          price_cents: number
          shop_id: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          duration_minutes: number
          id?: string
          name: string
          price_cents: number
          shop_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          duration_minutes?: number
          id?: string
          name?: string
          price_cents?: number
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shops: {
        Row: {
          address: string | null
          closes_at: string
          created_at: string
          id: string
          name: string
          opens_at: string
          owner_id: string
          phone: string | null
          slot_minutes: number
          slug: string
          workdays: number[]
        }
        Insert: {
          address?: string | null
          closes_at?: string
          created_at?: string
          id?: string
          name: string
          opens_at?: string
          owner_id: string
          phone?: string | null
          slot_minutes?: number
          slug: string
          workdays?: number[]
        }
        Update: {
          address?: string | null
          closes_at?: string
          created_at?: string
          id?: string
          name?: string
          opens_at?: string
          owner_id?: string
          phone?: string | null
          slot_minutes?: number
          slug?: string
          workdays?: number[]
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      available_slots: {
        Args: { p_day: string; p_service_id: string; p_slug: string }
        Returns: string[]
      }
      book_appointment: {
        Args: {
          p_name: string
          p_phone: string
          p_service_id: string
          p_slug: string
          p_starts_at: string
        }
        Returns: {
          appointment_id: string
          service_name: string
          shop_name: string
          starts_at: string
        }[]
      }
    }
    Enums: {
      appointment_status: "confirmado" | "concluido" | "cancelado"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database["public"]

export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"]
export type AppointmentStatus = PublicSchema["Enums"]["appointment_status"]
