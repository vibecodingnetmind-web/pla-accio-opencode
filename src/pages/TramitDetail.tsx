import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CalendarDays, ExternalLink, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";

const TramitDetail = () => {
  const { tramitId } = useParams();
  const { t } = useLanguage();

  const tramitsData: Record<string, { title: string; description: string; whoCan: string; documents: string[]; steps: string[] }> = {
    "alta-padro": {
      title: t("alta.title"),
      description: t("alta.description"),
      whoCan: t("alta.whoCan"),
      documents: [t("alta.doc1"), t("alta.doc2"), t("alta.doc3"), t("alta.doc4")],
      steps: [t("alta.step1"), t("alta.step2"), t("alta.step3"), t("alta.step4")],
    },
    "canvi-domicili": {
      title: t("canvi.title"),
      description: t("canvi.description"),
      whoCan: t("canvi.whoCan"),
      documents: [t("canvi.doc1"), t("canvi.doc2"), t("canvi.doc3")],
      steps: [t("canvi.step1"), t("canvi.step2"), t("canvi.step3"), t("canvi.step4")],
    },
    certificat: {
      title: t("cert.title"),
      description: t("cert.description"),
      whoCan: t("cert.whoCan"),
      documents: [t("cert.doc1"), t("cert.doc2")],
      steps: [t("cert.step1"), t("cert.step2"), t("cert.step3")],
    },
  };

  const tramit = tramitsData[tramitId || ""];

  if (!tramit) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">{t("tramit.notFound")}</h1>
        <Link to="/">
          <Button variant="outline">{t("tramit.back")}</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-3xl">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("tramit.back")}
      </Link>

      <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-4">{tramit.title}</h1>
      <p className="text-muted-foreground leading-relaxed mb-8">{tramit.description}</p>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-2">{t("tramit.whoCan")}</h2>
        <p className="text-muted-foreground">{tramit.whoCan}</p>
      </section>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-3">{t("tramit.docs")}</h2>
        <ul className="space-y-2">
          {tramit.documents.map((doc, i) => (
            <li key={i} className="flex items-start gap-2 text-muted-foreground">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              {doc}
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="text-lg font-semibold text-foreground mb-3">{t("tramit.steps")}</h2>
        <ol className="space-y-3">
          {tramit.steps.map((step, i) => (
            <li key={i} className="flex items-start gap-3 text-muted-foreground">
              <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold shrink-0">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </section>

      <div className="flex flex-col sm:flex-row gap-4">
        <Button size="lg" className="gap-2 text-base py-6">
          <ExternalLink className="h-5 w-5" />
          {t("tramit.startOnline")}
        </Button>
        <Link to="/cita-previa">
          <Button size="lg" variant="outline" className="gap-2 text-base py-6 w-full">
            <CalendarDays className="h-5 w-5" />
            {t("tramit.requestAppointment")}
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default TramitDetail;
