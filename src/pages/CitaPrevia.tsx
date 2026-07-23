import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, CalendarDays, CheckCircle } from "lucide-react";
import { format } from "date-fns";
import { ca, enUS } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { z } from "zod";
import { useLanguage } from "@/i18n/LanguageContext";
import { addAppointment } from "@/store/appointmentStore";

const CitaPrevia = () => {
  const { t, lang } = useLanguage();
  const [date, setDate] = useState<Date>();
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tramitType, setTramitType] = useState("");
  const [form, setForm] = useState({
    nom: "",
    dni: "",
    email: "",
    telefon: "",
  });

  const formSchema = z.object({
    nom: z.string().trim().min(1, t("val.nameRequired")).max(100),
    dni: z.string().trim().min(1, t("val.dniRequired")).max(20),
    email: z.string().trim().email(t("val.emailInvalid")).max(255),
    telefon: z.string().trim().min(1, t("val.phoneRequired")).max(20),
  });

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = formSchema.safeParse(form);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    if (!date) {
      setErrors({ date: t("val.dateRequired") });
      return;
    }

    if (!tramitType) {
      setErrors({ tramitType: t("val.tramitRequired") });
      return;
    }

    addAppointment({
      nom: form.nom,
      dni: form.dni,
      email: form.email,
      telefon: form.telefon,
      date: date.toISOString(),
      tramitType,
    });

    setSubmitted(true);
  };

  const dateLocale = lang === "ca" ? ca : enUS;

  const tramitOptions = [
    { value: "alta-padro", label: t("tramit.alta.title") },
    { value: "canvi-domicili", label: t("tramit.canvi.title") },
    { value: "certificat", label: t("tramit.cert.title") },
  ];

  if (submitted) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-xl text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-3">{t("cita.successTitle")}</h1>
        <p className="text-muted-foreground mb-8">{t("cita.successMsg")}</p>
        <Link to="/">
          <Button variant="outline">{t("cita.backHome")}</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-xl">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("tramit.back")}
      </Link>

      <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">{t("cita.title")}</h1>
      <p className="text-muted-foreground mb-8">{t("cita.subtitle")}</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <Label htmlFor="nom">{t("cita.name")} *</Label>
          <Input id="nom" value={form.nom} onChange={(e) => handleChange("nom", e.target.value)} placeholder={t("cita.namePlaceholder")} className="mt-1" />
          {errors.nom && <p className="text-sm text-destructive mt-1">{errors.nom}</p>}
        </div>

        <div>
          <Label htmlFor="dni">{t("cita.dni")} *</Label>
          <Input id="dni" value={form.dni} onChange={(e) => handleChange("dni", e.target.value)} placeholder={t("cita.dniPlaceholder")} className="mt-1" />
          {errors.dni && <p className="text-sm text-destructive mt-1">{errors.dni}</p>}
        </div>

        <div>
          <Label htmlFor="email">{t("cita.email")} *</Label>
          <Input id="email" type="email" value={form.email} onChange={(e) => handleChange("email", e.target.value)} placeholder={t("cita.emailPlaceholder")} className="mt-1" />
          {errors.email && <p className="text-sm text-destructive mt-1">{errors.email}</p>}
        </div>

        <div>
          <Label htmlFor="telefon">{t("cita.phone")} *</Label>
          <Input id="telefon" type="tel" value={form.telefon} onChange={(e) => handleChange("telefon", e.target.value)} placeholder={t("cita.phonePlaceholder")} className="mt-1" />
          {errors.telefon && <p className="text-sm text-destructive mt-1">{errors.telefon}</p>}
        </div>

        <div>
          <Label>{t("cita.tramitType")} *</Label>
          <Select value={tramitType} onValueChange={(v) => { setTramitType(v); setErrors((prev) => ({ ...prev, tramitType: "" })); }}>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder={t("cita.selectTramit")} />
            </SelectTrigger>
            <SelectContent>
              {tramitOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.tramitType && <p className="text-sm text-destructive mt-1">{errors.tramitType}</p>}
        </div>

        <div>
          <Label>{t("cita.date")} *</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("w-full justify-start text-left font-normal mt-1", !date && "text-muted-foreground")}>
                <CalendarDays className="mr-2 h-4 w-4" />
                {date ? format(date, "PPP", { locale: dateLocale }) : t("cita.datePlaceholder")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d) => { setDate(d); setErrors((prev) => ({ ...prev, date: "" })); }}
                disabled={(d) => d < new Date() || d.getDay() === 0 || d.getDay() === 6}
                initialFocus
                className="p-3 pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
          {errors.date && <p className="text-sm text-destructive mt-1">{errors.date}</p>}
        </div>

        <Button type="submit" size="lg" className="w-full text-base py-6 mt-4">
          {t("cita.submit")}
        </Button>
      </form>
    </div>
  );
};

export default CitaPrevia;
