import { ANALYTICS_EVENT_TYPES, trackEvent } from "@/services/analytics"

export type OrigenConsultaAlojamiento = "card" | "ficha_detalle"

export type ConsultaAlojamientoParams = {
  alojamientoId: string
  alojamientoNombre: string
  localidad?: string
  origen: OrigenConsultaAlojamiento
}

type GtagFn = (command: "event", eventName: string, params?: Record<string, string>) => void

function readGtag(): GtagFn | null {
  if (typeof window === "undefined") return null
  const candidate = (window as Window & { gtag?: unknown }).gtag
  return typeof candidate === "function" ? (candidate as GtagFn) : null
}

/**
 * Consulta de un alojamiento (card de la home o de /alojamientos, o WhatsApp de la ficha).
 * Envía `consulta_alojamiento` a GA4 si el usuario aceptó cookies y gtag está cargado,
 * y persiste el mismo clic en Supabase vía `/api/analytics/track`.
 */
export function trackConsultaAlojamiento(params: ConsultaAlojamientoParams): void {
  if (typeof window === "undefined") return

  const alojamientoId = params.alojamientoId.trim()
  if (!alojamientoId) return

  const gtag = readGtag()
  if (gtag) {
    gtag("event", "consulta_alojamiento", {
      alojamiento_id: alojamientoId,
      alojamiento_nombre: params.alojamientoNombre.trim() || "Sin nombre",
      localidad: params.localidad?.trim() || "No especificada",
      origen_clic: params.origen,
    })
  }

  trackEvent(ANALYTICS_EVENT_TYPES.CONSULTA_ALOJAMIENTO, `${params.origen}:${alojamientoId}`)
}
