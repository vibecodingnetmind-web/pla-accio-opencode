import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { store } from "@/store/actionPlanStore";
import { useNavigate } from "react-router-dom";
import { PlusCircle, LogIn, ArrowRight, ClipboardList, Users, BarChart3, Sparkles } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();
  const [eventCode, setEventCode] = useState('');

  const handleJoin = () => {
    if (!eventCode.trim()) return;
    const event = store.getEvent(eventCode.trim());
    if (event) {
      navigate(`/event/${event.id}`);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
          Pla d'Acció Col·lectiu
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Crea un espai collaboratiu per recollir, compartir i analitzar els plans d'acció dels participants d'un esdeveniment, formació o taller.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
        <Card className="p-8 text-center hover:shadow-md transition-shadow">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <PlusCircle className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Crear esdeveniment</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Com a persona facilitadora, crea un esdeveniment i comparteix l'enllaç amb els participants.
          </p>
          <Button asChild className="gap-2">
            <Link to="/create">
              <PlusCircle className="h-4 w-4" />
              Crear esdeveniment
            </Link>
          </Button>
        </Card>

        <Card className="p-8 text-center hover:shadow-md transition-shadow">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Unir-se a un esdeveniment</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Si tens un codi d'esdeveniment, introdueix-lo per accedir i crear el teu pla d'acció.
          </p>
          <form onSubmit={e => { e.preventDefault(); handleJoin(); }} className="flex gap-2">
            <Input
              value={eventCode}
              onChange={e => setEventCode(e.target.value)}
              placeholder="Codi de l'esdeveniment"
              className="flex-1"
            />
            <Button type="submit" disabled={!eventCode.trim()}>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </Card>
      </div>

      <div className="max-w-5xl mx-auto">
        <h2 className="text-xl font-semibold text-center mb-8">Com funciona</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-amber-700 font-bold">1</span>
            </div>
            <h3 className="font-semibold text-sm mb-1">Crea</h3>
            <p className="text-xs text-muted-foreground">El facilitador crea l'esdeveniment i comparteix l'enllaç</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-sky-700 font-bold">2</span>
            </div>
            <h3 className="font-semibold text-sm mb-1">Participa</h3>
            <p className="text-xs text-muted-foreground">Cada participant afegeix les seves accions en tres horitzons</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-emerald-700 font-bold">3</span>
            </div>
            <h3 className="font-semibold text-sm mb-1">Interactua</h3>
            <p className="text-xs text-muted-foreground">Dona suport a les accions dels altres amb "M'agrada" i "Puc ajudar"</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-primary font-bold">4</span>
            </div>
            <h3 className="font-semibold text-sm mb-1">Analitza</h3>
            <p className="text-xs text-muted-foreground">Genera anàlisis amb IA i visualitza el pla consolidat</p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto mt-16 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex items-center gap-3 bg-muted/30 rounded-lg p-4">
          <ClipboardList className="h-8 w-8 text-primary shrink-0" />
          <div>
            <p className="font-medium text-sm">El teu pla</p>
            <p className="text-xs text-muted-foreground">Gestiona les teves accions en tres horitzons</p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-muted/30 rounded-lg p-4">
          <Users className="h-8 w-8 text-primary shrink-0" />
          <div>
            <p className="font-medium text-sm">Visió del grup</p>
            <p className="text-xs text-muted-foreground">Explora i filtra les accions de tots</p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-muted/30 rounded-lg p-4">
          <BarChart3 className="h-8 w-8 text-primary shrink-0" />
          <div>
            <p className="font-medium text-sm">Pla consolidat</p>
            <p className="text-xs text-muted-foreground">Visualitza-ho tot integrat</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
