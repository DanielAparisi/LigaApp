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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      divisiones: {
        Row: {
          created_at: string
          id: string
          nivel: number
          nombre: string
          sede_id: string
          temporada_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nivel: number
          nombre: string
          sede_id: string
          temporada_id: string
        }
        Update: {
          created_at?: string
          id?: string
          nivel?: number
          nombre?: string
          sede_id?: string
          temporada_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "divisiones_sede_id_fkey"
            columns: ["sede_id"]
            isOneToOne: false
            referencedRelation: "sedes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "divisiones_temporada_id_fkey"
            columns: ["temporada_id"]
            isOneToOne: false
            referencedRelation: "temporadas"
            referencedColumns: ["id"]
          },
        ]
      }
      equipos: {
        Row: {
          created_at: string
          escudo_url: string | null
          id: string
          nombre: string
          sede_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          escudo_url?: string | null
          id?: string
          nombre: string
          sede_id?: string | null
        }
        Update: {
          created_at?: string
          escudo_url?: string | null
          id?: string
          nombre?: string
          sede_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "equipos_sede_id_fkey"
            columns: ["sede_id"]
            isOneToOne: false
            referencedRelation: "sedes"
            referencedColumns: ["id"]
          },
        ]
      }
      goles: {
        Row: {
          created_at: string
          equipo_id: string | null
          id: string
          jugador_id: string | null
          minuto: number
          partido_id: string | null
          tipo: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          equipo_id?: string | null
          id?: string
          jugador_id?: string | null
          minuto: number
          partido_id?: string | null
          tipo?: string | null
        }
        Update: {
          created_at?: string
          equipo_id?: string | null
          id?: string
          jugador_id?: string | null
          minuto?: number
          partido_id?: string | null
          tipo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "goles_equipo_id_fkey"
            columns: ["equipo_id"]
            isOneToOne: false
            referencedRelation: "equipos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goles_jugador_id_fkey"
            columns: ["jugador_id"]
            isOneToOne: false
            referencedRelation: "jugadores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goles_partido_id_fkey"
            columns: ["partido_id"]
            isOneToOne: false
            referencedRelation: "partidos"
            referencedColumns: ["id"]
          },
        ]
      }
      inscripciones: {
        Row: {
          created_at: string
          division_id: string
          equipo_id: string
          temporada_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          division_id: string
          equipo_id: string
          temporada_id: string
        }
        Update: {
          created_at?: string
          division_id?: string
          equipo_id?: string
          temporada_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inscripciones_division_id_temporada_id_fkey"
            columns: ["division_id", "temporada_id"]
            isOneToOne: false
            referencedRelation: "divisiones"
            referencedColumns: ["id", "temporada_id"]
          },
          {
            foreignKeyName: "inscripciones_equipo_id_fkey"
            columns: ["equipo_id"]
            isOneToOne: false
            referencedRelation: "equipos"
            referencedColumns: ["id"]
          },
        ]
      }
      jugadores: {
        Row: {
          created_at: string
          equipo_id: string | null
          foto_url: string | null
          id: string
          nombre: string
          numero: number | null
          posicion: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          equipo_id?: string | null
          foto_url?: string | null
          id?: string
          nombre: string
          numero?: number | null
          posicion?: string | null
        }
        Update: {
          created_at?: string
          equipo_id?: string | null
          foto_url?: string | null
          id?: string
          nombre?: string
          numero?: number | null
          posicion?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "jugadores_equipo_id_fkey"
            columns: ["equipo_id"]
            isOneToOne: false
            referencedRelation: "equipos"
            referencedColumns: ["id"]
          },
        ]
      }
      partidos: {
        Row: {
          created_at: string
          division_id: string | null
          equipo_local_id: string | null
          equipo_visitante_id: string | null
          estado: string | null
          fecha: string
          goles_local: number | null
          goles_visitante: number | null
          id: string
          jornada: number
          sede_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          division_id?: string | null
          equipo_local_id?: string | null
          equipo_visitante_id?: string | null
          estado?: string | null
          fecha: string
          goles_local?: number | null
          goles_visitante?: number | null
          id?: string
          jornada: number
          sede_id?: string | null
        }
        Update: {
          created_at?: string
          division_id?: string | null
          equipo_local_id?: string | null
          equipo_visitante_id?: string | null
          estado?: string | null
          fecha?: string
          goles_local?: number | null
          goles_visitante?: number | null
          id?: string
          jornada?: number
          sede_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partidos_division_id_fkey"
            columns: ["division_id"]
            isOneToOne: false
            referencedRelation: "divisiones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partidos_equipo_local_id_fkey"
            columns: ["equipo_local_id"]
            isOneToOne: false
            referencedRelation: "equipos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partidos_equipo_visitante_id_fkey"
            columns: ["equipo_visitante_id"]
            isOneToOne: false
            referencedRelation: "equipos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partidos_sede_id_fkey"
            columns: ["sede_id"]
            isOneToOne: false
            referencedRelation: "sedes"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          role: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          role?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          role?: string | null
        }
        Relationships: []
      }
      sedes: {
        Row: {
          created_at: string
          direccion: string | null
          id: string
          imagen_url: string | null
          nombre: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          direccion?: string | null
          id?: string
          imagen_url?: string | null
          nombre: string
        }
        Update: {
          created_at?: string
          direccion?: string | null
          id?: string
          imagen_url?: string | null
          nombre?: string
        }
        Relationships: []
      }
      tarjetas: {
        Row: {
          created_at: string
          id: string
          jugador_id: string | null
          minuto: number
          motivo: string | null
          partido_id: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          jugador_id?: string | null
          minuto: number
          motivo?: string | null
          partido_id?: string | null
          tipo: string
        }
        Update: {
          created_at?: string
          id?: string
          jugador_id?: string | null
          minuto?: number
          motivo?: string | null
          partido_id?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "tarjetas_jugador_id_fkey"
            columns: ["jugador_id"]
            isOneToOne: false
            referencedRelation: "jugadores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarjetas_partido_id_fkey"
            columns: ["partido_id"]
            isOneToOne: false
            referencedRelation: "partidos"
            referencedColumns: ["id"]
          },
        ]
      }
      temporadas: {
        Row: {
          activa: boolean
          created_at: string
          id: string
          nombre: string
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          created_at?: string
          id?: string
          nombre: string
        }
        Update: {
          activa?: boolean
          created_at?: string
          id?: string
          nombre?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_user_role: { Args: Record<PropertyKey, never>; Returns: string }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
