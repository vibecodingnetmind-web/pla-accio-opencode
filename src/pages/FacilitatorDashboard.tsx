import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { store } from "@/store/actionPlanStore";
import { ArrowLeft, Users, Target, Clock, Heart, HelpingHand, Trophy, Sparkles, Download } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const FacilitatorDashboard = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();

  if (!eventId) return null;

  const event = store.getEvent(eventId);
  if (!event) return <div className="container mx-auto px-4 py-12 text-center">Esdeveniment no trobat</div>;

  const stats = store.getStats(eventId);
  const participants = store.getParticipants(eventId);
  const allActions = store.getActions(eventId);

  const horizonData = [
    { name: 'Abans de vacances', value: stats.actionsByHorizon['before-vacation'], fill: '#f59e0b' },
    { name: 'Tornada de vacances', value: stats.actionsByHorizon['after-vacation'], fill: '#0ea5e9' },
    { name: 'Metes de l\'any', value: stats.actionsByHorizon['year-goals'], fill: '#10b981' },
  ];

  const participantData = stats.topParticipants.map(p => ({
    name: p.participant.name,
    accions: p.count,
  }));

  const topLikedData = stats.topActions.map(a => ({
    name: a.action.title.length > 20 ? a.action.title.substring(0, 20) + '...' : a.action.title,
    'M\'agrada': a.likes,
    Ajudants: a.helpCount,
  }));

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="sm" onClick={() => navigate(`/event/${eventId}`)}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Tornar
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-foreground">Panell de control</h1>
          <p className="text-muted-foreground text-sm">{event.name}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate(`/analysis/${eventId}`)}>
            <Sparkles className="h-4 w-4 mr-1.5" />
            Anàlisi IA
          </Button>
          <Button variant="outline" size="sm" onClick={() => {
            const csvRows = ['"Participant","Acció","Descripció","Horitzó","M\'agrada","Ajudants"'];
            allActions.forEach(a => {
              const p = participants.find(pp => pp.id === a.participantId);
              const hLabel = { 'before-vacation': 'Abans de vacances', 'after-vacation': 'Tornada de vacances', 'year-goals': 'Metes de l\'any' }[a.horizon];
              csvRows.push(`"${p?.name || ''}","${a.title}","${a.description}","${hLabel}","${store.getLikesCount(a.id)}","${store.getHelpOffersCount(a.id)}"`);
            });
            const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `dashboard-${eventId}.csv`;
            a.click();
            URL.revokeObjectURL(url);
          }}>
            <Download className="h-4 w-4 mr-1.5" />
            Exportar CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card className="p-4 text-center">
          <Users className="h-6 w-6 mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">{stats.totalParticipants}</p>
          <p className="text-xs text-muted-foreground">Participants</p>
        </Card>
        <Card className="p-4 text-center">
          <Target className="h-6 w-6 mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">{stats.totalActions}</p>
          <p className="text-xs text-muted-foreground">Total accions</p>
        </Card>
        <Card className="p-4 text-center">
          <Heart className="h-6 w-6 mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">{stats.topActions.reduce((sum, a) => sum + a.likes, 0)}</p>
          <p className="text-xs text-muted-foreground">M'agrada totals</p>
        </Card>
        <Card className="p-4 text-center">
          <HelpingHand className="h-6 w-6 mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">{stats.topActions.reduce((sum, a) => sum + a.helpCount, 0)}</p>
          <p className="text-xs text-muted-foreground">Ofertes d'ajuda</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            Accions per horitzó temporal
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={horizonData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {horizonData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-primary" />
            Participants amb més accions
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={participantData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="accions" fill="hsl(0, 78%, 38%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Heart className="h-4 w-4 text-primary" />
            Accions amb més m'agrada
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topLikedData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="M\'agrada" fill="hsl(0, 78%, 38%)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <HelpingHand className="h-4 w-4 text-primary" />
            Accions amb més persones disposades a ajudar
          </h3>
          <div className="space-y-3">
            {stats.topActions.filter(a => a.helpCount > 0).slice(0, 5).map((a, i) => {
              const p = participants.find(pp => pp.id === a.action.participantId);
              return (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{a.action.title}</p>
                    <p className="text-xs text-muted-foreground">{p?.name}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-4">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Heart className="h-3 w-3" /> {a.likes}
                    </span>
                    <span className="text-xs font-medium flex items-center gap-1 text-emerald-600">
                      <HelpingHand className="h-3 w-3" /> {a.helpCount}
                    </span>
                  </div>
                </div>
              );
            })}
            {stats.topActions.filter(a => a.helpCount > 0).length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No hi ha accions amb ofertes d'ajuda
              </p>
            )}
          </div>
        </Card>
      </div>

      <Card className="p-6 mb-8">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          Participants ({participants.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {participants.map(p => (
            <span key={p.id} className="bg-muted px-3 py-1.5 rounded-full text-sm">
              {p.name}
              <span className="text-xs text-muted-foreground ml-1">
                ({allActions.filter(a => a.participantId === p.id).length} accions)
              </span>
            </span>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold mb-4">Totes les accions ({allActions.length})</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="text-left p-2 font-medium">Acció</th>
                <th className="text-left p-2 font-medium">Participant</th>
                <th className="text-left p-2 font-medium">Horitzó</th>
                <th className="text-center p-2 font-medium">M'agrada</th>
                <th className="text-center p-2 font-medium">Ajudants</th>
              </tr>
            </thead>
            <tbody>
              {allActions.map(a => {
                const p = participants.find(pp => pp.id === a.participantId);
                const hLabel = { 'before-vacation': 'Abans vac.', 'after-vacation': 'Tornada', 'year-goals': 'Metes' }[a.horizon];
                return (
                  <tr key={a.id} className="border-t hover:bg-muted/30">
                    <td className="p-2 font-medium">{a.title}</td>
                    <td className="p-2 text-muted-foreground">{p?.name || 'Desconegut'}</td>
                    <td className="p-2"><span className="text-xs bg-muted px-1.5 py-0.5 rounded">{hLabel}</span></td>
                    <td className="p-2 text-center">{store.getLikesCount(a.id)}</td>
                    <td className="p-2 text-center">{store.getHelpOffersCount(a.id)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default FacilitatorDashboard;
