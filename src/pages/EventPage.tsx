import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { store, Action } from "@/store/actionPlanStore";
import HorizonColumn from "@/components/HorizonColumn";
import { BarChart3, ClipboardList, Users, LogOut, Sparkles } from "lucide-react";

const EventPage = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  if (!eventId) return <div className="container mx-auto px-4 py-12 text-center"><p className="text-muted-foreground">Esdeveniment no trobat</p></div>;

  const event = store.getEvent(eventId);
  if (!event) return <div className="container mx-auto px-4 py-12 text-center"><p className="text-muted-foreground">Esdeveniment no trobat</p></div>;

  const storedName = store.getStoredName();
  const storedEventId = store.getStoredEventId();
  const isFacilitator = store.isFacilitator();

  const handleJoin = async () => {
    if (!name.trim()) return;
    await store.joinEvent(eventId, name.trim());
    setSubmitted(true);
    setRefreshKey(k => k + 1);
  };

  if (!submitted && !(storedName && storedEventId === eventId)) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-md">
        <Card className="p-8 text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-xl font-bold text-foreground mb-1">{event.name}</h1>
          {event.description && <p className="text-sm text-muted-foreground mb-6">{event.description}</p>}
          <p className="text-sm font-medium mb-3">Introdueix el teu nom per participar</p>
          <form onSubmit={e => { e.preventDefault(); handleJoin(); }} className="space-y-3">
            <Input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="El teu nom"
              autoFocus
            />
            <Button type="submit" className="w-full" disabled={!name.trim()}>
              Accedir
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  const participant = store.getCurrentParticipant();
  if (!participant) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-md">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">S'ha perdut la sessió. Torna a introduir el teu nom.</p>
          <Button onClick={() => { store.clearStoredSession(); setSubmitted(false); }}>
            Tornar a entrar
          </Button>
        </Card>
      </div>
    );
  }

  const allActions = store.getActions(eventId);
  const participants = store.getParticipants(eventId);
  const myActions = allActions.filter(a => a.participantId === participant.id);

  const participantMap: Record<string, string> = {};
  participants.forEach(p => { participantMap[p.id] = p.name; });

  const likeMap: Record<string, number> = {};
  const likedMap: Record<string, boolean> = {};
  allActions.forEach(a => {
    likeMap[a.id] = store.getLikesCount(a.id);
    likedMap[a.id] = store.hasLiked(a.id);
  });

  const helpCountMap: Record<string, number> = {};
  const helperMap: Record<string, string[]> = {};
  const ownHelpMap: Record<string, boolean> = {};
  allActions.forEach(a => {
    helpCountMap[a.id] = store.getHelpOffersCount(a.id);
    helperMap[a.id] = store.getHelpOfferParticipants(a.id).map(p => p.name);
    ownHelpMap[a.id] = store.hasHelpOffer(a.id);
  });

  const getActionsByHorizon = (actions: Action[], horizon: string) =>
    actions.filter(a => a.horizon === horizon);

  const horizons = [
    { key: 'before-vacation' as const, title: 'Abans de vacances', help: 'Què pots començar o completar immediatament?', accent: 'bg-amber-50' },
    { key: 'after-vacation' as const, title: 'A la tornada de vacances', help: 'Què posaràs en marxa quan reprenguis l\'activitat?', accent: 'bg-sky-50' },
    { key: 'year-goals' as const, title: 'Metes per a aquest any', help: 'Què vols haver aconseguit abans d\'acabar l\'any?', accent: 'bg-emerald-50' },
  ];

  const refresh = () => setRefreshKey(k => k + 1);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{event.name}</h1>
          <p className="text-muted-foreground">
            Hola, <span className="font-medium text-foreground">{participant.name}</span>
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {isFacilitator && (
            <>
              <Button variant="outline" size="sm" onClick={() => navigate(`/dashboard/${eventId}`)}>
                <BarChart3 className="h-4 w-4 mr-1.5" />
                Dashboard
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate(`/analysis/${eventId}`)}>
                <Sparkles className="h-4 w-4 mr-1.5" />
                Anàlisi IA
              </Button>
            </>
          )}
          <Button variant="ghost" size="sm" onClick={() => { store.clearStoredSession(); setSubmitted(false); }}>
            <LogOut className="h-4 w-4 mr-1.5" />
            Sortir
          </Button>
        </div>
      </div>

      <Tabs defaultValue="myplan" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="myplan">
            <ClipboardList className="h-4 w-4 mr-1.5" />
            El meu pla
          </TabsTrigger>
          <TabsTrigger value="groupplans">
            <Users className="h-4 w-4 mr-1.5" />
            Plans del grup
          </TabsTrigger>
          <TabsTrigger value="consolidated">
            <BarChart3 className="h-4 w-4 mr-1.5" />
            Pla consolidat
          </TabsTrigger>
        </TabsList>

        <TabsContent value="myplan">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {horizons.map(h => (
              <HorizonColumn
                key={h.key}
                eventId={eventId}
                horizon={h.key}
                title={h.title}
                helpText={h.help}
                actions={getActionsByHorizon(myActions, h.key)}
                participantMap={participantMap}
                likeMap={likeMap}
                likedMap={likedMap}
                helpCountMap={helpCountMap}
                helperMap={helperMap}
                ownHelpMap={ownHelpMap}
                currentParticipantId={participant.id}
                onRefresh={refresh}
                accentColor={h.accent}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="groupplans">
          <GroupPlansView
            eventId={eventId}
            allActions={allActions}
            participantMap={participantMap}
            likeMap={likeMap}
            likedMap={likedMap}
            helpCountMap={helpCountMap}
            helperMap={helperMap}
            ownHelpMap={ownHelpMap}
            currentParticipantId={participant.id}
            participants={participants}
            horizons={horizons}
            getActionsByHorizon={getActionsByHorizon}
            onRefresh={refresh}
          />
        </TabsContent>

        <TabsContent value="consolidated">
          <ConsolidatedView
            eventId={eventId}
            allActions={allActions}
            participantMap={participantMap}
            likeMap={likeMap}
            likedMap={likedMap}
            helpCountMap={helpCountMap}
            helperMap={helperMap}
            ownHelpMap={ownHelpMap}
            currentParticipantId={participant.id}
            participants={participants}
            horizons={horizons}
            onRefresh={refresh}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

const GroupPlansView = ({
  eventId,
  allActions,
  participantMap,
  likeMap,
  likedMap,
  helpCountMap,
  helperMap,
  ownHelpMap,
  currentParticipantId,
  participants,
  horizons,
  getActionsByHorizon,
  onRefresh,
}: any) => {
  const [filterParticipant, setFilterParticipant] = useState('all');
  const [filterHorizon, setFilterHorizon] = useState('all');
  const [sortBy, setSortBy] = useState<'likes' | 'help' | 'name'>('likes');

  let filtered = [...allActions];

  if (filterParticipant !== 'all') {
    filtered = filtered.filter(a => a.participantId === filterParticipant);
  }
  if (filterHorizon !== 'all') {
    filtered = filtered.filter(a => a.horizon === filterHorizon);
  }

  filtered.sort((a, b) => {
    if (sortBy === 'likes') return (likeMap[b.id] || 0) - (likeMap[a.id] || 0);
    if (sortBy === 'help') return (helpCountMap[b.id] || 0) - (helpCountMap[a.id] || 0);
    const nameA = (participantMap[a.participantId] || '').toLowerCase();
    const nameB = (participantMap[b.participantId] || '').toLowerCase();
    return nameA.localeCompare(nameB, 'ca');
  });

  const grouped = horizons.map((h: any) => ({
    ...h,
    actions: filtered.filter(a => a.horizon === h.key),
  }));

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-6 p-4 bg-muted/30 rounded-lg">
        <div className="flex-1 min-w-[150px]">
          <label className="text-xs font-medium mb-1 block">Filtrar per participant</label>
          <select
            className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
            value={filterParticipant}
            onChange={e => setFilterParticipant(e.target.value)}
          >
            <option value="all">Tots</option>
            {participants.map((p: any) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <div className="flex-1 min-w-[150px]">
          <label className="text-xs font-medium mb-1 block">Filtrar per horitzó</label>
          <select
            className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
            value={filterHorizon}
            onChange={e => setFilterHorizon(e.target.value)}
          >
            <option value="all">Tots</option>
            <option value="before-vacation">Abans de vacances</option>
            <option value="after-vacation">Tornada de vacances</option>
            <option value="year-goals">Metes de l'any</option>
          </select>
        </div>
        <div className="flex-1 min-w-[150px]">
          <label className="text-xs font-medium mb-1 block">Ordenar per</label>
          <select
            className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
            value={sortBy}
            onChange={e => setSortBy(e.target.value as any)}
          >
            <option value="likes">M'agrada</option>
            <option value="help">Poden ajudar</option>
            <option value="name">Participant</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {grouped.map((g: any) => (
          <HorizonColumn
            key={g.key}
            eventId={eventId}
            horizon={g.key}
            title={g.title}
            helpText={g.help}
            actions={g.actions}
            participantMap={participantMap}
            likeMap={likeMap}
            likedMap={likedMap}
            helpCountMap={helpCountMap}
            helperMap={helperMap}
            ownHelpMap={ownHelpMap}
            currentParticipantId={currentParticipantId}
            onRefresh={onRefresh}
            accentColor={g.accent}
          />
        ))}
      </div>
    </div>
  );
};

const ConsolidatedView = ({
  eventId,
  allActions,
  participantMap,
  likeMap,
  likedMap,
  helpCountMap,
  helperMap,
  ownHelpMap,
  currentParticipantId,
  participants,
  horizons,
  onRefresh,
}: any) => {
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [groupBy, setGroupBy] = useState<'horizon' | 'participant'>('horizon');

  if (viewMode === 'table') {
    return (
      <div>
        <div className="flex gap-3 mb-4">
          <Button variant={groupBy === 'horizon' ? 'default' : 'outline'} size="sm" onClick={() => setGroupBy('horizon')}>
            Per horitzó
          </Button>
          <Button variant={groupBy === 'participant' ? 'default' : 'outline'} size="sm" onClick={() => setGroupBy('participant')}>
            Per participant
          </Button>
          <div className="flex-1" />
          <Button variant={viewMode === 'cards' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('cards')}>
            Targetes
          </Button>
          <Button variant={viewMode === 'table' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('table')}>
            Taula
          </Button>
        </div>

        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="text-left p-3 font-medium">Acció</th>
                <th className="text-left p-3 font-medium">Proposat per</th>
                <th className="text-left p-3 font-medium">Horitzó</th>
                <th className="text-center p-3 font-medium">M'agrada</th>
                <th className="text-center p-3 font-medium">Ajudants</th>
              </tr>
            </thead>
            <tbody>
              {allActions.map(a => {
                const horizonLabel = { 'before-vacation': 'Abans de vacances', 'after-vacation': 'Tornada de vacances', 'year-goals': 'Metes de l\'any' }[a.horizon];
                return (
                  <tr key={a.id} className="border-t hover:bg-muted/30">
                    <td className="p-3">
                      <div className="font-medium">{a.title}</div>
                      {a.description && <div className="text-xs text-muted-foreground">{a.description}</div>}
                    </td>
                    <td className="p-3 text-muted-foreground">{participantMap[a.participantId] || 'Desconegut'}</td>
                    <td className="p-3">
                      <span className="text-xs bg-muted px-2 py-1 rounded">{horizonLabel}</span>
                    </td>
                    <td className="p-3 text-center">{likeMap[a.id] || 0}</td>
                    <td className="p-3 text-center">{helpCountMap[a.id] || 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {allActions.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No hi ha accions per mostrar
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-3 mb-4">
        <Button variant={groupBy === 'horizon' ? 'default' : 'outline'} size="sm" onClick={() => setGroupBy('horizon')}>
          Per horitzó
        </Button>
        <Button variant={groupBy === 'participant' ? 'default' : 'outline'} size="sm" onClick={() => setGroupBy('participant')}>
          Per participant
        </Button>
        <div className="flex-1" />
        <Button variant={viewMode === 'cards' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('cards')}>
          Targetes
        </Button>
        <Button variant={viewMode === 'table' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('table')}>
          Taula
        </Button>
      </div>

      {groupBy === 'horizon' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {horizons.map((h: any) => (
            <HorizonColumn
              key={h.key}
              eventId={eventId}
              horizon={h.key}
              title={h.title}
              helpText={h.help}
              actions={allActions.filter((a: Action) => a.horizon === h.key)}
              participantMap={participantMap}
              likeMap={likeMap}
              likedMap={likedMap}
              helpCountMap={helpCountMap}
              helperMap={helperMap}
              ownHelpMap={ownHelpMap}
              currentParticipantId={currentParticipantId}
              onRefresh={onRefresh}
              accentColor={h.accent}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {participants.map((p: any) => {
            const pActions = allActions.filter((a: Action) => a.participantId === p.id);
            if (pActions.length === 0) return null;
            return (
              <div key={p.id}>
                <h3 className="font-semibold text-lg mb-3">{p.name}</h3>
                <div className="space-y-3">
                  {pActions.map((a: Action) => {
                    const h = horizons.find((h: any) => h.key === a.horizon);
                    return (
                      <HorizonColumn
                        key={a.id}
                        eventId={eventId}
                        horizon={a.horizon}
                        title={h?.title || ''}
                        helpText=""
                        actions={[a]}
                        participantMap={participantMap}
                        likeMap={likeMap}
                        likedMap={likedMap}
                        helpCountMap={helpCountMap}
                        helperMap={helperMap}
                        ownHelpMap={ownHelpMap}
                        currentParticipantId={currentParticipantId}
                        onRefresh={onRefresh}
                        accentColor={h?.accent || 'bg-gray-50'}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default EventPage;
