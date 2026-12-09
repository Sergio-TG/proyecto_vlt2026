"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import CustomImage from "@/components/common/CustomImage"
import { IK_TRANSFORMS, appendImageKitCacheVersion, imageKitCacheVersion } from "@/lib/imagekit.config"
import type { AlojamientoAprobado } from "@/lib/supabase-queries"
import { cn, slugify } from "@/lib/utils"
import { motion } from "framer-motion"
import { MapPin, Share2, Star, Users, Wifi, PawPrint } from "lucide-react"
import { resolveAccommodationBadge } from "@/lib/accommodation-badges"
import { useLanguage } from "@/contexts/LanguageContext"
import { getSiteCopy } from "@/i18n/siteCopy"
import { trackConsultaAlojamiento } from "@/lib/analytics"
import { ANALYTICS_EVENT_TYPES, trackEvent } from "@/services/analytics"

const premiumEase: [number, number, number, number] = [0.22, 1, 0.36, 1]

const cardHoverTransition = { duration: 0.7, ease: premiumEase }
const imageHoverTransition = { duration: 1.5, ease: premiumEase }

const cardHoverVariants = {
  rest: { y: 0, scale: 1, rotate: 0 },
  hover: { y: -8, scale: 1.008, rotate: -0.15 },
  tap: { y: -2, scale: 0.99, rotate: 0 },
}

const imageHoverVariants = {
  rest: { scale: 1, y: 0 },
  hover: { scale: 1.1, y: -6 },
}

const ctaHoverVariants = {
  rest: { scale: 1, y: 0 },
  hover: { scale: 1.03, y: -1 },
  tap: { scale: 0.98, y: 0 },
}

const priceHoverVariants = {
  rest: { y: 0, opacity: 1 },
  hover: { y: -1, opacity: 1 },
}

function normalizeService(service: string) {
  return service
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
}

export type AccommodationCardVariant = "home" | "listing"

export type AccommodationCardProps = {
  variant: AccommodationCardVariant
  item: AlojamientoAprobado
  portadaFile?: string | null
  imageKitFolder?: string | null
  portadaUpdatedAt?: string | null
  onShare: (e: React.MouseEvent<HTMLButtonElement>, slug: string, title: string) => void
}

export function AccommodationCard({ variant, item, portadaFile, imageKitFolder, portadaUpdatedAt, onShare }: AccommodationCardProps) {
  const { locale } = useLanguage()
  const copy = getSiteCopy(locale)
  const numberLocale = locale === "en" ? "en-US" : "es-AR"
  const isListing = variant === "listing"
  const slug = item.slug || slugify(item.nombre)
  const mediaFolder = imageKitFolder || slug
  const portadaPath = portadaFile
    ? appendImageKitCacheVersion(
        `${String(portadaFile).split("?")[0]}?${IK_TRANSFORMS.card}`,
        imageKitCacheVersion(portadaUpdatedAt),
      )
    : null
  const ctaText = copy.accommodationCard.cta

  const servicios = Array.isArray(item.servicios) ? item.servicios : []
  const normalized = servicios.map(normalizeService)

  const hasWifi = normalized.some((s) => s.includes("wifi"))
  const hasPetFriendly =
    String(item.mascotas || "").trim().toLowerCase() === "sí" ||
    String(item.mascotas || "").trim().toLowerCase() === "si" ||
    normalized.some((s) => s.includes("pet") || s.includes("mascota") || s.includes("acepta mascotas"))

  const capacidad = item.capacidad_total || servicios.find((s) => s.includes("Capacidad"))?.match(/\d+/)?.[0] || "—"
  const destacadoBadge = resolveAccommodationBadge(item.badge_destacado, copy.accommodationCard.badges)

  return (
    <Link
      href={`/alojamientos/${slug}`}
      className="block w-full"
      onClick={() => {
        trackEvent(ANALYTICS_EVENT_TYPES.CLIC_ALOJAMIENTO, slug)
        trackConsultaAlojamiento({
          alojamientoId: item.id,
          alojamientoNombre: item.nombre,
          localidad: item.localidad,
          origen: "card",
        })
      }}
    >
      <motion.div
        variants={cardHoverVariants}
        initial="rest"
        whileHover="hover"
        whileTap="tap"
        transition={cardHoverTransition}
        className="w-full"
      >
        <Card
          className={cn(
            "group w-full overflow-hidden border-0 ring-0 shadow-[0_10px_40px_rgba(0,0,0,0.03)] hover:shadow-[0_30px_70px_rgba(0,0,0,0.1)] transition-all duration-700 flex flex-col rounded-[2rem] bg-white relative cursor-pointer",
            isListing && "max-lg:h-full",
          )}
        >
          <div className="relative aspect-[4/3] overflow-hidden flex-shrink-0 rounded-t-[2rem] -mt-4 z-0">
            <motion.div variants={imageHoverVariants} transition={imageHoverTransition} className="relative w-full h-full">
              {portadaPath ? (
                <CustomImage
                  path={portadaPath}
                  folder="ALOJAMIENTOS"
                  subfolder={mediaFolder}
                  alt={item.nombre}
                  fill
                  sizes="(max-width: 768px) 92vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full bg-stone-100 flex items-center justify-center">
                  <div
                    className={cn(
                      "px-6 text-center text-slate-600 font-black text-sm md:text-base leading-snug",
                      isListing && "max-lg:px-4 max-lg:line-clamp-3",
                    )}
                  >
                    {item.nombre}
                  </div>
                </div>
              )}
            </motion.div>

            {destacadoBadge ? (
              <motion.div variants={priceHoverVariants} className="absolute top-4 left-4 z-20">
                <Badge className="bg-white/95 text-slate-900 backdrop-blur-sm border-none shadow-sm px-2.5 py-1 rounded-full font-black text-[8px] uppercase tracking-wider flex items-center gap-1">
                  <destacadoBadge.Icon className={destacadoBadge.iconClassName} />
                  {destacadoBadge.label}
                </Badge>
              </motion.div>
            ) : null}

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => onShare(e, slug, item.nombre)}
              className="absolute top-4 right-4 z-30 bg-white/90 backdrop-blur-md p-2 rounded-full shadow-md border border-white/20 text-slate-700 hover:bg-primary hover:text-white transition-all duration-300"
              title={copy.accommodationCard.shareTitle}
            >
              <Share2 className="w-3.5 h-3.5" />
            </motion.button>
          </div>

          <div
            className={cn(
              "flex flex-col flex-grow p-5 pt-4 space-y-3 relative z-20",
              isListing && "max-lg:p-4 max-lg:space-y-2.5",
            )}
          >
            <div className="flex justify-between items-start gap-2">
              <div className="space-y-0.5 flex-grow min-w-0">
                <h3
                  className={cn(
                    "font-black text-[15px] text-slate-900 leading-tight line-clamp-1 group-hover:text-primary transition-colors duration-300",
                    isListing && "max-lg:text-base max-lg:leading-snug max-lg:line-clamp-2",
                  )}
                >
                  {item.nombre}
                </h3>
                <div className="flex items-center text-[#38bdf8] text-[10px] font-bold">
                  <MapPin className="w-3 h-3 mr-1 fill-[#7dd3fc]/20 flex-shrink-0" />
                  <span className="truncate uppercase tracking-tight">{item.localidad}</span>
                </div>
              </div>

              <div className="flex items-center gap-1 bg-[#eff6ff] text-[#2563eb] px-2.5 py-1 rounded-lg font-black text-[11px] shadow-sm flex-shrink-0">
                <Star className="w-3 h-3 fill-[#2563eb]" />
                {item.rating_google || "—"}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
              <div className="flex items-center gap-1 text-slate-400">
                <Users className="w-3 h-3" />
                <span className="text-[10px] font-bold">{capacidad} {copy.accommodationCard.persons}</span>
              </div>

              {hasWifi && (
                <div className="flex items-center gap-1 text-slate-400">
                  <Wifi className="w-3 h-3" />
                  <span className="text-[10px] font-bold">Wi-Fi</span>
                </div>
              )}

              {hasPetFriendly && (
                <div className="flex items-center gap-1 text-slate-400">
                  <PawPrint className="w-3 h-3" />
                  <span className="text-[10px] font-bold">Pet Friendly</span>
                </div>
              )}
            </div>

            <div
              className={cn(
                "pt-4 flex items-center justify-between gap-2 mt-auto border-t border-slate-50",
                isListing && "max-lg:flex-col max-lg:items-stretch max-lg:gap-3 max-lg:pt-3",
              )}
            >
              <motion.div variants={priceHoverVariants} className="flex flex-col min-w-0">
                {item.precio_base ? (
                  <>
                    <span className="text-[10px] text-slate-500 font-bold leading-none mb-1">
                      {copy.accommodationCard.fromPrice}
                    </span>
                    <span className="text-lg xl:text-xl font-black text-slate-900 leading-none">
                      {`$${item.precio_base.toLocaleString(numberLocale)}`}
                    </span>
                    <span className="mt-1 text-[10px] font-bold leading-none text-slate-500 whitespace-nowrap">
                      {copy.accommodationCard.perNight}
                    </span>
                  </>
                ) : (
                  <span className="text-sm font-black text-slate-900 leading-none">{copy.accommodationCard.inquire}</span>
                )}
              </motion.div>

              <motion.div
                variants={ctaHoverVariants}
                transition={cardHoverTransition}
                className={cn(
                  "flex-shrink-0 h-9 sm:h-10 px-4 sm:px-5 rounded-full font-bold text-[11px] sm:text-[12px] bg-primary text-white shadow-lg shadow-primary/30 flex items-center justify-center whitespace-nowrap",
                  isListing && "max-lg:w-full max-lg:h-10 max-lg:px-5 max-lg:text-[12px] sm:max-lg:w-auto sm:max-lg:self-end",
                )}
              >
                {ctaText}
              </motion.div>
            </div>
          </div>
        </Card>
      </motion.div>
    </Link>
  )
}
