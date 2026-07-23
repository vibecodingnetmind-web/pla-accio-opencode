import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { store } from "@/store/actionPlanStore";
import { Sparkles, Send, ArrowLeft, Download, MessageSquare, BarChart3, Users, Target, Clock, Heart, HelpingHand } from "lucide-react";

const AIAnalysis = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{ role: string; content: string }[]>([]);

  if (!eventId) return null;

  const event = store.getEvent(eventId);
  if (!event) return <div className="container mx-auto px-4 py-12 text-center">Esdeveniment no trobat</div>;

  const stats = store.getStats(eventId);

  const handleGenerate = async () => {
    setGenerating(true);
    await new Promise(r => setTimeout(r, 1500));
    const result = store.generateAiAnalysis(eventId);
    await store.saveAiAnalysis(eventId, result);
    setAnalysis(result);
    setGenerating(false);
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    await store.addAiChatMessage(eventId, 'user', userMsg);
    await new Promise(r => setTimeout(r, 800));
    const response = store.generateAiResponse(eventId, userMsg);
    setChatMessages(prev => [...prev, { role: 'assistant', content: response }]);
    await store.addAiChatMessage(eventId, 'assistant', response);
  };

  const formatMarkdown = (text: string) => {
    return text
      .split('\n')
      .map((line, i) => {
        if (line.startsWith('### ')) return <h3 key={i} className="font-semibold text-base mt-4 mb-2">{line.replace('### ', '')}</h3>;
        if (line.startsWith('## ')) return <h2 key={i} className="font-bold text-lg mt-6 mb-3">{line.replace('## ', '')}</h2>;
        if (line.startsWith('**') && line.endsWith('**')) return <p key={i} className="font-semibold mt-3 mb-1">{line.replace(/\*\*/g, '')}</p>;
        if (line.startsWith('- ')) return <li key={i} className="ml-4 text-sm text-muted-foreground">{line.replace('- ', '')}</li>;
        if (line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.') || line.startsWith('4.')) return <li key={i} className="ml-4 text-sm text-muted-foreground list-decimal">{line.replace(/^\d+\.\s*/, '')}</li>;
        if (line.trim() === '') return <br key={i} />;
        const bolded = line.split(/(\*\*[^*]+\*\*)/).map((part, j) => {
          if (part.startsWith('**') && part.endsWith('**')) return <strong key={j}>{part.slice(2, -2)}</strong>;
          return part;
        });
        return <p key={i} className="text-sm text-foreground">{bolded}</p>;
      });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="sm" onClick={() => navigate(`/event/${eventId}`)}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Tornar
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Anàlisi consolidada amb IA</h1>
          <p className="text-muted-foreground text-sm">{event.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-lg">Anàlisi del pla d'acció</h2>
              <Button onClick={handleGenerate} disabled={generating} className="gap-2">
                <Sparkles className={`h-4 w-4 ${generating ? 'animate-spin' : ''}`} />
                {generating ? 'Generant...' : analysis ? 'Regenerar anàlisi' : 'Generar anàlisi consolidada'}
              </Button>
            </div>

            {!analysis && !generating && (
              <div className="text-center py-12 text-muted-foreground">
                <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-30" />
                <p>Prem "Generar anàlisi consolidada" per obtenir una anàlisi completa</p>
                <p className="text-xs mt-2">L'IA analitzarà totes les accions, m'agrada i ofertes d'ajuda</p>
              </div>
            )}

            {generating && (
              <div className="text-center py-12">
                <Sparkles className="h-8 w-8 mx-auto mb-4 animate-pulse text-primary" />
                <p className="text-sm text-muted-foreground">Analitzant les accions del grup...</p>
              </div>
            )}

            {analysis && (
              <div className="prose prose-sm max-w-none">
                {formatMarkdown(analysis)}
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Xat amb IA
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              Fes preguntes sobre el pla d'acció. Ex: "Quines són les prioritats del grup?", "Quines accions són similars?"
            </p>

            <ScrollArea className="h-[300px] mb-4 border rounded-lg p-4">
              {chatMessages.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-30" />
                  <p>Fes una pregunta sobre el pla d'acció</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {chatMessages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] rounded-lg p-3 text-sm ${
                        msg.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}>
                        {msg.role === 'assistant' ? formatMarkdown(msg.content) : msg.content}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            <form onSubmit={handleChatSubmit} className="flex gap-2">
              <Input
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Escriu una pregunta..."
                className="flex-1"
              />
              <Button type="submit" size="icon" disabled={!chatInput.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-primary" />
              Resum
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Users className="h-3 w-3" /> Participants
                </span>
                <span className="font-bold">{stats.totalParticipants}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Target className="h-3 w-3" /> Accions
                </span>
                <span className="font-bold">{stats.totalActions}</span>
              </div>
              <Separator />
              <div className="text-xs text-muted-foreground">
                <div className="flex items-center justify-between mb-1">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Abans vac.</span>
                  <span className="font-medium">{stats.actionsByHorizon['before-vacation']}</span>
                </div>
                <div className="flex items-center justify-between mb-1">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Tornada</span>
                  <span className="font-medium">{stats.actionsByHorizon['after-vacation']}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Metes any</span>
                  <span className="font-medium">{stats.actionsByHorizon['year-goals']}</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Heart className="h-4 w-4 text-primary" />
              Top accions
            </h3>
            <div className="space-y-2">
              {stats.topActions.slice(0, 3).map((a, i) => (
                <div key={i} className="text-xs">
                  <p className="font-medium truncate">{a.action.title}</p>
                  <p className="text-muted-foreground">{a.likes} m'agrada · {a.helpCount} ajudants</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <HelpingHand className="h-4 w-4 text-primary" />
              Exporta
            </h3>
            <div className="space-y-2">
              <Button variant="outline" size="sm" className="w-full text-xs" onClick={() => {
                const text = analysis || 'No hi ha anàlisi disponible';
                const blob = new Blob([text], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `analisi-ia-${eventId}.txt`;
                a.click();
                URL.revokeObjectURL(url);
              }}>
                <Download className="h-3 w-3 mr-1" />
                Exportar anàlisi
              </Button>
              <Button variant="outline" size="sm" className="w-full text-xs" onClick={() => {
                const actions = store.getActions(eventId);
                const participants = store.getParticipants(eventId);
                const pMap: Record<string, string> = {};
                participants.forEach(p => { pMap[p.id] = p.name; });
                const csvRows = ['"Acció","Descripció","Horitzó","Proposat per","M\'agrada","Ajudants"'];
                actions.forEach(a => {
                  const hLabel = { 'before-vacation': 'Abans de vacances', 'after-vacation': 'Tornada de vacances', 'year-goals': 'Metes de l\'any' }[a.horizon];
                  csvRows.push(`"${a.title}","${a.description}","${hLabel}","${pMap[a.participantId] || ''}","${store.getLikesCount(a.id)}","${store.getHelpOffersCount(a.id)}"`);
                });
                const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `pla-accio-${eventId}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}>
                <Download className="h-3 w-3 mr-1" />
                Exportar CSV
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AIAnalysis;
