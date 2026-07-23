import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Star } from "lucide-react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/i18n/LanguageContext";
import { cn } from "@/lib/utils";
import { getAppointments, type Appointment } from "@/store/appointmentStore";
import { getSurveys, type Survey } from "@/store/surveyStore";
import { format } from "date-fns";
import { ca, enUS } from "date-fns/locale";

const Backoffice = () => {
  const { t, lang } = useLanguage();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const dateLocale = lang === "ca" ? ca : enUS;

  useEffect(() => {
    setAppointments(getAppointments().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    setSurveys(getSurveys().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }, []);

  const tramitLabel = (type: string) => {
    const map: Record<string, string> = {
      "alta-padro": t("tramit.alta.title"),
      "canvi-domicili": t("tramit.canvi.title"),
      certificat: t("tramit.cert.title"),
    };
    return map[type] || type;
  };

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("bo.back")}
      </Link>

      <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-8">{t("bo.title")}</h1>

      {appointments.length === 0 ? (
        <p className="text-muted-foreground">{t("bo.empty")}</p>
      ) : (
        <div className="rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("bo.col.date")}</TableHead>
                <TableHead>{t("bo.col.name")}</TableHead>
                <TableHead>{t("bo.col.dni")}</TableHead>
                <TableHead className="hidden md:table-cell">{t("bo.col.email")}</TableHead>
                <TableHead className="hidden md:table-cell">{t("bo.col.phone")}</TableHead>
                <TableHead>{t("bo.col.tramit")}</TableHead>
                <TableHead>{t("bo.col.appointmentDate")}</TableHead>
                <TableHead>{t("bo.col.status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {appointments.map((appt) => (
                <TableRow key={appt.id}>
                  <TableCell className="text-sm">{format(new Date(appt.createdAt), "dd/MM/yyyy", { locale: dateLocale })}</TableCell>
                  <TableCell className="font-medium">{appt.nom}</TableCell>
                  <TableCell>{appt.dni}</TableCell>
                  <TableCell className="hidden md:table-cell">{appt.email}</TableCell>
                  <TableCell className="hidden md:table-cell">{appt.telefon}</TableCell>
                  <TableCell>{tramitLabel(appt.tramitType)}</TableCell>
                  <TableCell>{format(new Date(appt.date), "dd/MM/yyyy", { locale: dateLocale })}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{t("bo.status.pending")}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <h2 className="text-xl md:text-2xl font-bold text-foreground mb-4 mt-12">{t("bo.surveys")}</h2>

      {surveys.length === 0 ? (
        <p className="text-muted-foreground">{t("bo.surveys.empty")}</p>
      ) : (
        <div className="rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("bo.col.date")}</TableHead>
                <TableHead>{t("bo.col.rating")}</TableHead>
                <TableHead>{t("bo.col.comment")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {surveys.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="text-sm">{format(new Date(s.createdAt), "dd/MM/yyyy HH:mm", { locale: dateLocale })}</TableCell>
                  <TableCell>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={cn(
                            "h-4 w-4",
                            star <= s.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                          )}
                        />
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm max-w-xs whitespace-pre-wrap">
                    {s.comment || "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default Backoffice;
