import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, CheckCircle, Star } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { cn } from "@/lib/utils";
import { addSurvey } from "@/store/surveyStore";

const Enquesta = () => {
  const { t } = useLanguage();
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;
    addSurvey({ rating, comment });
    setSubmitted(true);
  };

  const handleReset = () => {
    setRating(0);
    setHovered(0);
    setComment("");
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-xl text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-3">{t("enquesta.thanksTitle")}</h1>
        <p className="text-muted-foreground mb-8">{t("enquesta.thanksMsg")}</p>
        <div className="flex gap-4 justify-center">
          <Button variant="outline" onClick={handleReset}>
            {t("enquesta.newRating")}
          </Button>
          <Link to="/">
            <Button>{t("cita.backHome")}</Button>
          </Link>
        </div>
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

      <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">{t("enquesta.title")}</h1>
      <p className="text-muted-foreground mb-8">{t("enquesta.subtitle")}</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <p className="text-sm font-medium text-foreground mb-3">{t("enquesta.rating")}</p>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="p-1 transition-colors"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHovered(star)}
                onMouseLeave={() => setHovered(0)}
              >
                <Star
                  className={cn(
                    "h-8 w-8 transition-colors",
                    (hovered || rating) >= star
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-muted-foreground"
                  )}
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="comment" className="text-sm font-medium text-foreground">
            {t("enquesta.comment")}
          </label>
          <Textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={t("enquesta.commentPlaceholder")}
            className="mt-1 min-h-[120px]"
          />
        </div>

        <Button type="submit" size="lg" className="w-full text-base py-6" disabled={rating === 0}>
          {t("enquesta.submit")}
        </Button>
      </form>
    </div>
  );
};

export default Enquesta;
