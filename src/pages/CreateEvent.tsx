import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { store } from "@/store/actionPlanStore";

const CreateEvent = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [objective, setObjective] = useState('');
  const [date, setDate] = useState('');
  const [finalMessage, setFinalMessage] = useState('');
  const [error, setError] = useState('');
  const [createdEventId, setCreatedEventId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('El nom de l\'esdeveniment és obligatori');
      return;
    }
    setError('');
    const event = await store.createEvent(
      name.trim(),
      description.trim(),
      objective.trim(),
      date,
      finalMessage.trim()
    );
    setCreatedEventId(event.id);
  };

  const shareUrl = createdEventId
    ? `${window.location.origin}/event/${createdEventId}`
    : '';

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
  };

  if (createdEventId) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <Card className="p-8 text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Esdeveniment creat!</h1>
          <p className="text-muted-foreground mb-6">
            Comparteix l'enllaç amb els participants perquè puguin afegir els seus plans d'acció.
          </p>

          <div className="bg-muted rounded-lg p-4 mb-6">
            <label className="text-sm font-medium block mb-2">Enllaç per als participants</label>
            <div className="flex gap-2">
              <Input value={shareUrl} readOnly className="flex-1" />
              <Button onClick={copyLink}>Copiar</Button>
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <Button onClick={() => navigate(`/event/${createdEventId}`)}>
              Accedir a l'esdeveniment
            </Button>
            <Button variant="outline" onClick={() => navigate(`/dashboard/${createdEventId}`)}>
              Panell de control
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Crear esdeveniment</h1>
        <p className="text-muted-foreground mt-1">
          Crea un espai per recollir els plans d'acció dels participants
        </p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="name" className="text-sm font-medium mb-1 block">
              Nom de l'esdeveniment <span className="text-destructive">*</span>
            </label>
            <Input
              id="name"
              value={name}
              onChange={e => { setName(e.target.value); setError(''); }}
              placeholder="Ex: Taller d'innovació CTTI 2026"
            />
            {error && <p className="text-xs text-destructive mt-1">{error}</p>}
          </div>

          <div>
            <label htmlFor="desc" className="text-sm font-medium mb-1 block">
              Descripció breu
            </label>
            <Textarea
              id="desc"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Descriu breument l'esdeveniment..."
              rows={3}
            />
          </div>

          <div>
            <label htmlFor="objective" className="text-sm font-medium mb-1 block">
              Objectiu
            </label>
            <Input
              id="objective"
              value={objective}
              onChange={e => setObjective(e.target.value)}
              placeholder="Quin és l'objectiu de l'esdeveniment?"
            />
          </div>

          <div>
            <label htmlFor="date" className="text-sm font-medium mb-1 block">
              Data de l'esdeveniment
            </label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="finalMsg" className="text-sm font-medium mb-1 block">
              Missatge o pregunta final
            </label>
            <Textarea
              id="finalMsg"
              value={finalMessage}
              onChange={e => setFinalMessage(e.target.value)}
              placeholder="Missatge o pregunta per als participants al finalitzar..."
              rows={2}
            />
          </div>

          <Button type="submit" className="w-full">
            Crear esdeveniment
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default CreateEvent;
