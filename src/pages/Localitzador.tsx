import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle2, MapPin } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";

type DayKey = "monday" | "tuesday" | "wednesday" | "thursday" | "friday";

const availability: { day: DayKey; slots: string[] }[] = [
  { day: "monday", slots: ["09:00", "10:00", "11:30"] },
  { day: "tuesday", slots: ["09:30", "10:45", "12:15"] },
  { day: "wednesday", slots: ["09:00", "11:00", "13:00"] },
  { day: "thursday", slots: ["09:15", "10:30", "12:45"] },
  { day: "friday", slots: ["09:00", "10:00", "11:30"] },
];

const mapSrc =
  "https://www.openstreetmap.org/export/embed.html?bbox=2.1605%2C41.4023%2C2.1635%2C41.4043&layer=mapnik&marker=41.4033%2C2.1620";

const Localitzador = () => {
  const { t } = useLanguage();
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-6xl">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("tramit.back")}
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">{t("locator.title")}</h1>
        <p className="text-muted-foreground max-w-3xl leading-relaxed">{t("locator.subtitle")}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
              <div>
                <h2 className="text-xl font-semibold text-foreground">{t("locator.mapTitle")}</h2>
                <p className="text-sm text-muted-foreground">{t("locator.officeAddress")}</p>
                <p className="text-xs text-muted-foreground mt-1">{t("locator.coordinates")}</p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm text-primary">
                <MapPin className="h-4 w-4" />
                {t("tramit.locator.title")}
              </div>
            </div>
            <div className="overflow-hidden rounded-3xl border border-border bg-slate-950/5">
              <iframe
                title={t("locator.mapTitle")}
                src={mapSrc}
                className="h-72 w-full border-0"
                loading="lazy"
              />
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-foreground">{t("locator.availableTimesTitle")}</h2>
              {selectedSlot ? (
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-2 text-sm text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  {t("locator.confirmation")}
                </div>
              ) : null}
            </div>

            <div className="space-y-6">
              {availability.map(({ day, slots }) => (
                <div key={day} className="rounded-2xl border border-border bg-background p-4">
                  <h3 className="text-base font-semibold text-foreground mb-3">{t(`locator.day.${day}`)}</h3>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {slots.map((slot) => (
                      <Button
                        key={slot}
                        variant={selectedSlot === `${day}-${slot}` ? "secondary" : "outline"}
                        size="sm"
                        className="justify-center text-sm"
                        title={`${t("locator.selectSlot")} ${slot}`}
                        onClick={() => setSelectedSlot(`${day}-${slot}`)}
                      >
                        {slot}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-foreground mb-3">{t("locator.mapTitle")}</h2>
            <p className="text-muted-foreground leading-relaxed">
              {t("locator.officeAddress")} · {t("locator.coordinates")}
            </p>
            <div className="mt-6 rounded-2xl bg-secondary/50 p-4 text-sm text-foreground">
              <p className="font-semibold mb-2">{t("locator.availableTimesTitle")}</p>
              <p className="text-muted-foreground leading-relaxed">
                {t("locator.subtitle")}
              </p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default Localitzador;
