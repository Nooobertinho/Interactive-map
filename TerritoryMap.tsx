// src/components/TerritoryMap.tsx

import "leaflet/dist/leaflet.css";

import {
  MapPinned,
  ChevronRight,
  X,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useI18n } from "@/lib/i18n";
import territoriesGeoJson from "@/data/territories/territories";

export type TerritoryArea = {
  id: string;
  name: string;
  center: [number, number];
  streets: string[];
};

type TerritoryMapProps = {
  hoveredArea: string | null;

  setHoveredArea: (
    area: string | null,
  ) => void;
};

type TerritoryListProps =
  TerritoryMapProps & {
    expandedArea: string | null;

    setExpandedArea: (
      area: string | null,
    ) => void;
  };

const STREET_MOCKS: Record<
  string,
  string[]
> = {
  bielany: [
    "ul. Czekoladowa",
    "ul. Błękitna",
    "ul. Magnoliowa",
  ],

  kobierzyce: [
    "ul. Wrocławska",
    "ul. Sportowa",
    "ul. Witosa",
  ],

  zerniki: [
    "ul. Kolejowa",
    "ul. Parkowa",
    "ul. Lipowa",
  ],

  krzyki: [
    "ul. Powstańców Śląskich",
    "ul. Hallera",
    "ul. Przyjaźni",
  ],

  radwanice: [
    "ul. Wrocławska",
    "ul. Spacerowa",
    "ul. Szkolna",
  ],

  oltaszyn: [
    "ul. Kutrzeby",
    "ul. Strachowskiego",
    "ul. Ołtaszyńska",
  ],

  jagodno: [
    "ul. Buforowa",
    "ul. Kajdasza",
    "ul. Asfaltowa",
  ],

  zorawina: [
    "ul. Kolejowa",
    "ul. Polna",
    "ul. Wrocławska",
  ],
};

const territoryAreas: TerritoryArea[] =
  territoriesGeoJson.features.map(
    (feature) => ({
      id:
        feature.properties.id,

      name:
        feature.properties.name,

      center: [
        feature.geometry
          .coordinates[1],
        feature.geometry
          .coordinates[0],
      ],

      streets:
        STREET_MOCKS[
          feature.properties.id
        ] || [],
    }),
  );

function TerritoryList({
  hoveredArea,
  setHoveredArea,
  expandedArea,
  setExpandedArea,
}: TerritoryListProps) {
  const { t } = useI18n();

  return (
    <aside className="relative h-fit overflow-hidden rounded-[2rem] border border-black/5 bg-white/80 p-4 backdrop-blur-2xl xl:sticky xl:top-24 sm:p-5">
      <div className="mb-5 rounded-[1.5rem] border border-black/5 bg-white/70 p-5 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <MapPinned className="h-4 w-4 text-gold" />

          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            {t(
              "scope.section.coveredDistricts",
            )}
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Kliknij punkt na mapie
        </p>
      </div>

      <ul className="grid gap-3">
        {territoryAreas.map((area) => {
          const isHovered =
            hoveredArea === area.id;

          const isExpanded =
            expandedArea === area.id;

          const isActive =
            isHovered || isExpanded;

          return (
            <li
              key={area.id}
              className="overflow-hidden rounded-[1.4rem]"
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedArea(
                    isExpanded
                      ? null
                      : area.id,
                  )
                }
                onMouseEnter={() =>
                  setHoveredArea(area.id)
                }
                onMouseLeave={() =>
                  setHoveredArea(null)
                }
                onFocus={() =>
                  setHoveredArea(area.id)
                }
                onBlur={() =>
                  setHoveredArea(null)
                }
                className={`group flex min-h-[68px] w-full items-center justify-between rounded-[1.4rem] px-4 py-4 text-left text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-brand-deep text-white shadow-lg"
                    : "bg-white/70 text-foreground hover:bg-brand-deep hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={`h-3 w-3 rounded-full transition-all duration-200 ${
                      isActive
                        ? "scale-125 bg-gold shadow-[0_0_20px_rgba(198,166,106,0.8)]"
                        : "bg-gold/70"
                    }`}
                  />

                  <span className="line-clamp-1">
                    {area.name}
                  </span>
                </span>

                <ChevronRight
                  className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                    isExpanded
                      ? "rotate-90"
                      : ""
                  }`}
                />
              </button>

              <div
                className={`grid transition-all duration-300 ease-out ${
                  isExpanded
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="px-2 pb-2 pt-3">
                    <div className="mb-3 px-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                      Ulice
                    </div>

                    <div className="grid gap-2">
                      {area.streets.map(
                        (street) => (
                          <div
                            key={street}
                            className="rounded-xl bg-white/80 px-3 py-3 text-sm text-muted-foreground"
                          >
                            {street}
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

export function TerritoryMap({
  hoveredArea,
  setHoveredArea,
}: TerritoryMapProps) {
  const { t } = useI18n();

  const [expandedArea, setExpandedArea] =
    useState<string | null>(null);

  const [isMounted, setIsMounted] =
    useState(false);

  const [isMobile, setIsMobile] =
    useState(false);

  const [leafletComponents, setLeafletComponents] =
    useState<any>(null);

  useEffect(() => {
    setIsMounted(true);

    const checkMobile = () => {
      setIsMobile(
        window.innerWidth < 1280,
      );
    };

    checkMobile();

    window.addEventListener(
      "resize",
      checkMobile,
    );

    async function loadLeaflet() {
      const leaflet =
        await import("react-leaflet");

      setLeafletComponents({
        MapContainer:
          leaflet.MapContainer,

        TileLayer:
          leaflet.TileLayer,

        CircleMarker:
          leaflet.CircleMarker,

        Tooltip:
          leaflet.Tooltip,

        useMap:
          leaflet.useMap,
      });
    }

    loadLeaflet();

    return () =>
      window.removeEventListener(
        "resize",
        checkMobile,
      );
  }, []);

  const bounds = useMemo(() => {
    return [
      [50.92, 16.84],
      [51.11, 17.16],
    ] as [
      [number, number],
      [number, number],
    ];
  }, []);

  if (
    !isMounted ||
    !leafletComponents
  ) {
    return null;
  }

  const {
    MapContainer,
    TileLayer,
    CircleMarker,
    Tooltip,
    useMap,
  } = leafletComponents;

  function FlyToArea() {
    const map = useMap();

    useEffect(() => {
      if (!expandedArea) {
        map.fitBounds(bounds, {
          padding: [20, 20],
          animate: true,
          duration: 0.6,
          maxZoom: 12,
        });

        return;
      }

      const area =
        territoryAreas.find(
          (a) =>
            a.id === expandedArea,
        );

      if (!area) return;

      map.flyTo(area.center, 14, {
        animate: true,
        duration: 0.45,
      });
    }, [
      map,
      expandedArea,
      bounds,
    ]);

    return null;
  }

  function MobileMapGuard() {
    const map = useMap();

    useEffect(() => {
      if (
        typeof window ===
          "undefined" ||
        window.innerWidth >= 1280
      ) {
        return;
      }

      map.dragging.disable();

      const container =
        map.getContainer();

      const onTouchStart = (
        e: TouchEvent,
      ) => {
        if (e.touches.length >= 2) {
          map.dragging.enable();
        } else {
          map.dragging.disable();
        }
      };

      const onTouchEnd = () => {
        map.dragging.disable();
      };

      container.addEventListener(
        "touchstart",
        onTouchStart,
      );

      container.addEventListener(
        "touchend",
        onTouchEnd,
      );

      return () => {
        container.removeEventListener(
          "touchstart",
          onTouchStart,
        );

        container.removeEventListener(
          "touchend",
          onTouchEnd,
        );
      };
    }, [map]);

    return null;
  }

  return (
    <section className="relative overflow-hidden rounded-[2.4rem] border border-black/5 bg-white/70 p-3 shadow-[0_40px_120px_-50px_rgba(15,23,42,0.18)] backdrop-blur-2xl sm:p-5 lg:p-8">
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-brand text-primary-foreground shadow-lg">
            <MapPinned className="h-5 w-5" />
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              {t(
                "scope.section.jurisdiction",
              )}
            </div>

            <h2 className="mt-2 font-serif text-2xl text-brand-deep sm:text-3xl">
              {t("scope.area")}
            </h2>
          </div>
        </div>

        <div className="max-w-xl rounded-[1.4rem] bg-white/70 px-5 py-4 text-sm leading-relaxed text-muted-foreground backdrop-blur-xl">
          Kliknij punkt aby
          zobaczyć szczegóły regionu
        </div>
      </div>

      <div className="mt-6 grid items-stretch gap-6 xl:grid-cols-[minmax(0,7fr)_360px]">
        {/* MAP */}

        <div className="relative flex h-full overflow-hidden rounded-[2rem] bg-[#eef2f7]">
          {isMobile && (
            <div className="pointer-events-none absolute left-1/2 top-4 z-[500] -translate-x-1/2 rounded-full bg-black/70 px-4 py-2 text-xs font-medium text-white backdrop-blur">
              Użyj dwóch palców aby
              przesuwać mapę
            </div>
          )}

          <div className="relative h-[320px] w-full sm:h-[420px] md:h-[620px] xl:h-auto xl:min-h-full xl:flex-1">
            <MapContainer
              bounds={bounds}
              boundsOptions={{
                padding: [20, 20],
              }}
              maxBounds={bounds}
              maxBoundsViscosity={1}
              scrollWheelZoom={false}
              zoomControl={false}
              attributionControl={false}
              dragging={!isMobile}
              touchZoom={true}
              doubleClickZoom={false}
              fadeAnimation={true}
              zoomAnimation={true}
              markerZoomAnimation={true}
              zoomSnap={0.25}
              zoomDelta={0.5}
              className="absolute inset-0 !h-full !w-full"
            >
              <FlyToArea />

              <MobileMapGuard />

              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              {territoryAreas.map(
                (area) => {
                  const isHovered =
                    hoveredArea ===
                    area.id;

                  const isExpanded =
                    expandedArea ===
                    area.id;

                  const isActive =
                    isHovered ||
                    isExpanded;

                  return (
                    <CircleMarker
                      key={area.id}
                      center={
                        area.center
                      }
                      radius={
                        isActive
                          ? 13
                          : 9
                      }
                      pathOptions={{
                        color:
                          "#ffffff",

                        weight: 4,

                        fillColor:
                          isActive
                            ? "#c6a66a"
                            : "#09152d",

                        fillOpacity: 1,
                      }}
                      eventHandlers={{
                        click: () =>
                          setExpandedArea(
                            expandedArea ===
                              area.id
                              ? null
                              : area.id,
                          ),

                        mouseover:
                          () =>
                            setHoveredArea(
                              area.id,
                            ),

                        mouseout:
                          () =>
                            setHoveredArea(
                              null,
                            ),
                      }}
                    >
                      <Tooltip
                        permanent
                        direction="top"
                        offset={[
                          0,
                          -18,
                        ]}
                        opacity={
                          isActive
                            ? 1
                            : 0.85
                        }
                        className={`territory-tooltip ${
                          isActive
                            ? "territory-tooltip-active"
                            : ""
                        }`}
                      >
                        {area.name}
                      </Tooltip>
                    </CircleMarker>
                  );
                },
              )}
            </MapContainer>
          </div>

          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.14),transparent_45%)]" />
        </div>

        {/* DESKTOP LIST */}

        <div className="hidden xl:block">
          <TerritoryList
            hoveredArea={
              hoveredArea
            }
            setHoveredArea={
              setHoveredArea
            }
            expandedArea={
              expandedArea
            }
            setExpandedArea={
              setExpandedArea
            }
          />
        </div>
      </div>

      {/* MOBILE DETAILS */}

      {isMobile &&
        expandedArea && (
          <div className="mobile-territory-sheet mt-4 rounded-[2rem] border border-black/10 bg-white/95 p-5 shadow-xl">
            {territoryAreas
              .filter(
                (a) =>
                  a.id ===
                  expandedArea,
              )
              .map((area) => (
                <div key={area.id}>
                  <div className="mb-4 flex items-center justify-between gap-4">
                    <h3 className="text-lg font-semibold text-brand-deep">
                      {area.name}
                    </h3>

                    <button
                      onClick={() =>
                        setExpandedArea(
                          null,
                        )
                      }
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-black/5 transition-colors hover:bg-black/10"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mobile-territory-sheet-content max-h-[280px] overflow-auto">
                    <div className="grid gap-2">
                      {area.streets.map(
                        (
                          street,
                        ) => (
                          <div
                            key={
                              street
                            }
                            className="rounded-xl bg-[#f3f4f6] px-3 py-3 text-sm"
                          >
                            {street}
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
    </section>
  );
}