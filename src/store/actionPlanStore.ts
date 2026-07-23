import { supabase } from '../lib/supabase';

export interface ActionPlanEvent {
  id: string;
  name: string;
  description: string;
  objective: string;
  date: string;
  finalMessage: string;
  facilitatorId: string;
  createdAt: string;
}

export interface Participant {
  id: string;
  name: string;
  eventId: string;
  browserId: string;
  createdAt: string;
}

export interface Action {
  id: string;
  title: string;
  description: string;
  horizon: 'before-vacation' | 'after-vacation' | 'year-goals';
  participantId: string;
  eventId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Like {
  id: string;
  actionId: string;
  browserId: string;
  createdAt: string;
}

export interface HelpOffer {
  id: string;
  actionId: string;
  participantId: string;
  createdAt: string;
}

export interface AiAnalysis {
  id: string;
  eventId: string;
  analysis: string;
  createdAt: string;
}

export interface AiChatMessage {
  id: string;
  eventId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

interface StorageData {
  events: ActionPlanEvent[];
  participants: Participant[];
  actions: Action[];
  likes: Like[];
  helpOffers: HelpOffer[];
  aiAnalyses: AiAnalysis[];
  aiChatMessages: AiChatMessage[];
}

let cache: StorageData | null = null;

function genId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function getBrowserId(): string {
  let id = localStorage.getItem('browser-id');
  if (!id) {
    id = genId();
    localStorage.setItem('browser-id', id);
  }
  return id;
}

function getStoredName(): string | null {
  return localStorage.getItem('participant-name');
}

function setStoredName(name: string) {
  localStorage.setItem('participant-name', name);
}

function getStoredEventId(): string | null {
  return localStorage.getItem('event-id');
}

function setStoredEventId(eventId: string) {
  localStorage.setItem('event-id', eventId);
}

function clearStoredSession() {
  localStorage.removeItem('participant-name');
  localStorage.removeItem('event-id');
}

type CamelCaseRow<T, K extends keyof T = keyof T> = {
  [P in K as P extends string ? (P extends 'facilitatorId' ? 'facilitator_id' : P extends 'eventId' ? 'event_id' : P extends 'browserId' ? 'browser_id' : P extends 'participantId' ? 'participant_id' : P extends 'actionId' ? 'action_id' : P extends 'finalMessage' ? 'final_message' : P extends 'createdAt' ? 'created_at' : P extends 'updatedAt' ? 'updated_at' : P) : never]: T[P];
};

function toDb<T extends Record<string, any>>(obj: T): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    out[k.replace(/([A-Z])/g, '_$1').toLowerCase()] = v;
  }
  return out;
}

function fromDb<T>(row: Record<string, any>): T {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(row)) {
    out[k.replace(/_([a-z])/g, (_, c) => c.toUpperCase())] = v;
  }
  return out as T;
}

async function loadAllFromSupabase(): Promise<StorageData> {
  const tables = ['events', 'participants', 'actions', 'likes', 'help_offers', 'ai_analyses', 'ai_chat_messages'] as const;
  const results = await Promise.all(
    tables.map(t => supabase.from(t).select('*').then(r => r.data || []))
  );
  return {
    events: results[0].map(fromDb<ActionPlanEvent>),
    participants: results[1].map(fromDb<Participant>),
    actions: results[2].map(fromDb<Action>),
    likes: results[3].map(fromDb<Like>),
    helpOffers: results[4].map(fromDb<HelpOffer>),
    aiAnalyses: results[5].map(fromDb<AiAnalysis>),
    aiChatMessages: results[6].map(fromDb<AiChatMessage>),
  };
}

function loadData(): StorageData {
  return cache || { events: [], participants: [], actions: [], likes: [], helpOffers: [], aiAnalyses: [], aiChatMessages: [] };
}

export async function initialize() {
  if (cache) return;
  cache = await loadAllFromSupabase();
}

export function isFacilitator(): boolean {
  const data = loadData();
  const eventId = getStoredEventId();
  if (!eventId) return false;
  const event = data.events.find(e => e.id === eventId);
  if (!event) return false;
  return event.facilitatorId === getBrowserId();
}

export function getCurrentParticipant(): Participant | null {
  const data = loadData();
  const browserId = getBrowserId();
  const eventId = getStoredEventId();
  if (!eventId) return null;
  return data.participants.find(p => p.browserId === browserId && p.eventId === eventId) || null;
}

export function getCurrentParticipantName(): string {
  return getStoredName() || '';
}

export const store = {
  getBrowserId,

  getStoredName,

  setStoredName,

  getStoredEventId,

  setStoredEventId,

  clearStoredSession,

  isFacilitator,

  getCurrentParticipant,

  getCurrentParticipantName,

  async createEvent(name: string, description: string, objective: string, date: string, finalMessage: string): Promise<ActionPlanEvent> {
    const event: ActionPlanEvent = {
      id: genId(),
      name,
      description,
      objective,
      date,
      finalMessage,
      facilitatorId: getBrowserId(),
      createdAt: new Date().toISOString(),
    };
    await supabase.from('events').insert(toDb(event));
    const data = loadData();
    data.events.push(event);
    cache = data;
    return event;
  },

  getEvent(eventId: string): ActionPlanEvent | undefined {
    return loadData().events.find(e => e.id === eventId);
  },

  getEvents(): ActionPlanEvent[] {
    return loadData().events;
  },

  async joinEvent(eventId: string, name: string): Promise<Participant> {
    const data = loadData();
    const browserId = getBrowserId();
    let participant = data.participants.find(p => p.browserId === browserId && p.eventId === eventId);
    if (participant) {
      participant.name = name;
      await supabase.from('participants').update({ name }).eq('id', participant.id);
    } else {
      participant = {
        id: genId(),
        name,
        eventId,
        browserId,
        createdAt: new Date().toISOString(),
      };
      await supabase.from('participants').insert(toDb(participant));
      data.participants.push(participant);
    }
    cache = data;
    setStoredName(name);
    setStoredEventId(eventId);
    return participant;
  },

  getParticipants(eventId: string): Participant[] {
    return loadData().participants.filter(p => p.eventId === eventId);
  },

  getParticipant(participantId: string): Participant | undefined {
    return loadData().participants.find(p => p.id === participantId);
  },

  async addAction(eventId: string, title: string, description: string, horizon: Action['horizon']): Promise<Action> {
    const participant = getCurrentParticipant();
    if (!participant) throw new Error('No participant');
    const action: Action = {
      id: genId(),
      title,
      description,
      horizon,
      participantId: participant.id,
      eventId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await supabase.from('actions').insert(toDb(action));
    const data = loadData();
    data.actions.push(action);
    cache = data;
    return action;
  },

  async updateAction(actionId: string, title: string, description: string, horizon: Action['horizon']) {
    const data = loadData();
    const idx = data.actions.findIndex(a => a.id === actionId);
    if (idx === -1) return;
    data.actions[idx].title = title;
    data.actions[idx].description = description;
    data.actions[idx].horizon = horizon;
    data.actions[idx].updatedAt = new Date().toISOString();
    await supabase.from('actions').update(toDb(data.actions[idx])).eq('id', actionId);
    cache = data;
  },

  async deleteAction(actionId: string) {
    const data = loadData();
    data.actions = data.actions.filter(a => a.id !== actionId);
    data.likes = data.likes.filter(l => l.actionId !== actionId);
    data.helpOffers = data.helpOffers.filter(h => h.actionId !== actionId);
    await Promise.all([
      supabase.from('actions').delete().eq('id', actionId),
      supabase.from('likes').delete().eq('action_id', actionId),
      supabase.from('help_offers').delete().eq('action_id', actionId),
    ]);
    cache = data;
  },

  async moveAction(actionId: string, newHorizon: Action['horizon']) {
    const data = loadData();
    const idx = data.actions.findIndex(a => a.id === actionId);
    if (idx === -1) return;
    data.actions[idx].horizon = newHorizon;
    data.actions[idx].updatedAt = new Date().toISOString();
    await supabase.from('actions').update({ horizon: newHorizon, updated_at: data.actions[idx].updatedAt }).eq('id', actionId);
    cache = data;
  },

  getActions(eventId: string): Action[] {
    return loadData().actions.filter(a => a.eventId === eventId);
  },

  getParticipantActions(eventId: string, participantId: string): Action[] {
    return loadData().actions.filter(a => a.eventId === eventId && a.participantId === participantId);
  },

  async toggleLike(actionId: string): Promise<boolean> {
    const data = loadData();
    const browserId = getBrowserId();
    const existing = data.likes.find(l => l.actionId === actionId && l.browserId === browserId);
    if (existing) {
      data.likes = data.likes.filter(l => l.id !== existing.id);
      await supabase.from('likes').delete().eq('id', existing.id);
      cache = data;
      return false;
    } else {
      const like: Like = { id: genId(), actionId, browserId, createdAt: new Date().toISOString() };
      await supabase.from('likes').insert(toDb(like));
      data.likes.push(like);
      cache = data;
      return true;
    }
  },

  hasLiked(actionId: string): boolean {
    const browserId = getBrowserId();
    return loadData().likes.some(l => l.actionId === actionId && l.browserId === browserId);
  },

  getLikesCount(actionId: string): number {
    return loadData().likes.filter(l => l.actionId === actionId).length;
  },

  async toggleHelpOffer(actionId: string): Promise<boolean> {
    const data = loadData();
    const participant = getCurrentParticipant();
    if (!participant) return false;
    const existing = data.helpOffers.find(h => h.actionId === actionId && h.participantId === participant.id);
    if (existing) {
      data.helpOffers = data.helpOffers.filter(h => h.id !== existing.id);
      await supabase.from('help_offers').delete().eq('id', existing.id);
      cache = data;
      return false;
    } else {
      const offer: HelpOffer = { id: genId(), actionId, participantId: participant.id, createdAt: new Date().toISOString() };
      await supabase.from('help_offers').insert(toDb(offer));
      data.helpOffers.push(offer);
      cache = data;
      return true;
    }
  },

  hasHelpOffer(actionId: string): boolean {
    const participant = getCurrentParticipant();
    if (!participant) return false;
    return loadData().helpOffers.some(h => h.actionId === actionId && h.participantId === participant.id);
  },

  getHelpOffers(actionId: string): HelpOffer[] {
    return loadData().helpOffers.filter(h => h.actionId === actionId);
  },

  getHelpOffersCount(actionId: string): number {
    return loadData().helpOffers.filter(h => h.actionId === actionId).length;
  },

  getHelpOfferParticipants(actionId: string): Participant[] {
    const data = loadData();
    const offers = data.helpOffers.filter(h => h.actionId === actionId);
    return data.participants.filter(p => offers.some(o => o.participantId === p.id));
  },

  getStats(eventId: string) {
    const data = loadData();
    const actions = data.actions.filter(a => a.eventId === eventId);
    const participants = data.participants.filter(p => p.eventId === eventId);
    const likes = data.likes;
    const helpOffers = data.helpOffers;

    const actionsByHorizon = {
      'before-vacation': actions.filter(a => a.horizon === 'before-vacation').length,
      'after-vacation': actions.filter(a => a.horizon === 'after-vacation').length,
      'year-goals': actions.filter(a => a.horizon === 'year-goals').length,
    };

    const participantActions = participants.map(p => ({
      participant: p,
      count: actions.filter(a => a.participantId === p.id).length,
    })).sort((a, b) => b.count - a.count);

    const actionsWithLikes = actions.map(a => ({
      action: a,
      likes: likes.filter(l => l.actionId === a.id).length,
      helpCount: helpOffers.filter(h => h.actionId === a.id).length,
    })).sort((a, b) => b.likes - a.likes);

    return {
      totalParticipants: participants.length,
      totalActions: actions.length,
      actionsByHorizon,
      topParticipants: participantActions.slice(0, 5),
      topActions: actionsWithLikes.slice(0, 5),
    };
  },

  async saveAiAnalysis(eventId: string, analysis: string): Promise<AiAnalysis> {
    const aiAnalysis: AiAnalysis = { id: genId(), eventId, analysis, createdAt: new Date().toISOString() };
    await supabase.from('ai_analyses').insert(toDb(aiAnalysis));
    const data = loadData();
    data.aiAnalyses.push(aiAnalysis);
    cache = data;
    return aiAnalysis;
  },

  getAiAnalyses(eventId: string): AiAnalysis[] {
    return loadData().aiAnalyses.filter(a => a.eventId === eventId);
  },

  async addAiChatMessage(eventId: string, role: 'user' | 'assistant', content: string): Promise<AiChatMessage> {
    const msg: AiChatMessage = { id: genId(), eventId, role, content, createdAt: new Date().toISOString() };
    await supabase.from('ai_chat_messages').insert(toDb(msg));
    const data = loadData();
    data.aiChatMessages.push(msg);
    cache = data;
    return msg;
  },

  getAiChatMessages(eventId: string): AiChatMessage[] {
    return loadData().aiChatMessages.filter(m => m.eventId === eventId);
  },

  generateAiAnalysis(eventId: string): string {
    const data = loadData();
    const actions = data.actions.filter(a => a.eventId === eventId);
    const participants = data.participants.filter(p => p.eventId === eventId);
    const likes = data.likes;
    const helpOffers = data.helpOffers;

    const totalActions = actions.length;
    const totalParticipants = participants.length;
    const beforeVac = actions.filter(a => a.horizon === 'before-vacation');
    const afterVac = actions.filter(a => a.horizon === 'after-vacation');
    const yearGoals = actions.filter(a => a.horizon === 'year-goals');

    const actionText = actions.map(a => {
      const p = participants.find(pp => pp.id === a.participantId);
      const likeCount = likes.filter(l => l.actionId === a.id).length;
      const helpCount = helpOffers.filter(h => h.actionId === a.id).length;
      return `- "${a.title}" (${a.description}) - Proposat per: ${p?.name || 'Desconegut'} - Horitzó: ${a.horizon === 'before-vacation' ? 'Abans de vacances' : a.horizon === 'after-vacation' ? 'Tornada de vacances' : 'Metes de l\'any'} - M\'agrada: ${likeCount} - Ajudants: ${helpCount}`;
    }).join('\n');

    return `## Anàlisi Consolidada del Pla d'Acció

### Resum Executiu
El grup ha generat un total de **${totalActions} accions** entre **${totalParticipants} participants**, distribuïdes en tres horitzons temporals. A continuació es presenten els principals resultats de l'anàlisi.

### Accions per Horitzó Temporal
- **Abans de vacances**: ${beforeVac.length} accions
- **A la tornada de vacances**: ${afterVac.length} accions
- **Metes per a aquest any**: ${yearGoals.length} accions

### Llistat d'Accions
${actionText}

### Accions amb Més Interès
${actions.sort((a, b) => likes.filter(l => l.actionId === b.id).length - likes.filter(l => l.actionId === a.id).length).slice(0, 3).map(a => {
  const p = participants.find(pp => pp.id === a.participantId);
  return `- "${a.title}" (${p?.name}) - ${likes.filter(l => l.actionId === a.id).length} m'agrada`;
}).join('\n') || 'Cap acció amb m\'agrada'}

### Accions amb Més Persones Disposades a Ajudar
${actions.sort((a, b) => helpOffers.filter(h => h.actionId === b.id).length - helpOffers.filter(h => h.actionId === a.id).length).slice(0, 3).map(a => {
  const p = participants.find(pp => pp.id === a.participantId);
  return `- "${a.title}" (${p?.name}) - ${helpOffers.filter(h => h.actionId === a.id).length} persones`;
}).join('\n') || 'Cap acció amb ofertes d\'ajuda'}

### Recomanacions
1. **Prioritats immediates**: Les accions de l'horitzó "Abans de vacances" haurien de ser el focus principal del grup.
2. **Sinergies**: Identificar participants amb objectius similars per fomentar col·laboracions.
3. **Seguiment**: Programar una reunió de revisió després de la tornada de vacances per avaluar el progrés.
4. **Accions repetides**: Revisar si hi ha accions similars que es puguin consolidar.`;
  },

  generateAiResponse(eventId: string, question: string): string {
    const data = loadData();
    const actions = data.actions.filter(a => a.eventId === eventId);
    const participants = data.participants.filter(p => p.eventId === eventId);
    const likes = data.likes;
    const helpOffers = data.helpOffers;

    const q = question.toLowerCase();

    if (q.includes('prioritat') || q.includes('prioritats')) {
      const topLiked = actions.sort((a, b) => likes.filter(l => l.actionId === b.id).length - likes.filter(l => l.actionId === a.id).length).slice(0, 5);
      return `**Principals prioritats del grup:**\n\n${topLiked.map((a, i) => {
        const p = participants.find(pp => pp.id === a.participantId);
        return `${i + 1}. "${a.title}" - ${p?.name} (${likes.filter(l => l.actionId === a.id).length} m'agrada)`;
      }).join('\n')}\n\nAquestes són les accions que el grup considera més rellevants.`;
    }

    if (q.includes('similar') || q.includes('similars') || q.includes('repetid')) {
      const titles = actions.map(a => a.title.toLowerCase());
      const similar: string[] = [];
      for (let i = 0; i < actions.length; i++) {
        for (let j = i + 1; j < actions.length; j++) {
          const words1 = titles[i].split(' ');
          const words2 = titles[j].split(' ');
          const common = words1.filter(w => words2.includes(w) && w.length > 3);
          if (common.length >= 2) {
            similar.push(`- "${actions[i].title}" i "${actions[j].title}" (paraules en comú: ${common.join(', ')})`);
          }
        }
      }
      if (similar.length === 0) return 'No s\'han detectat accions similars o repetides.';
      return `**Accions similars detectades:**\n\n${similar.slice(0, 5).join('\n')}`;
    }

    if (q.includes('col·labor') || q.includes('col·laborar') || q.includes('sinerg')) {
      const topHelp = actions.filter(a => helpOffers.filter(h => h.actionId === a.id).length > 0).sort((a, b) => helpOffers.filter(h => h.actionId === b.id).length - helpOffers.filter(h => h.actionId === a.id).length).slice(0, 5);
      if (topHelp.length === 0) return 'De moment no hi ha persones que s\'hagin ofert a col·laborar.';
      return `**Possibles col·laboracions:**\n\n${topHelp.map(a => {
        const p = participants.find(pp => pp.id === a.participantId);
        const helpers = helpOffers.filter(h => h.actionId === a.id).map(h => participants.find(pp => pp.id === h.participantId)?.name).filter(Boolean);
        return `- "${a.title}" (${p?.name}) → ${helpers.join(', ')}`;
      }).join('\n')}`;
    }

    if (q.includes('immediat') || q.includes('començar') || q.includes('ara')) {
      const beforeVac = actions.filter(a => a.horizon === 'before-vacation');
      if (beforeVac.length === 0) return 'No hi ha accions planificades per començar immediatament.';
      return `**Accions que es poden començar immediatament:**\n\n${beforeVac.map(a => {
        const p = participants.find(pp => pp.id === a.participantId);
        return `- "${a.title}" (${p?.name})`;
      }).join('\n')}`;
    }

    if (q.includes('bloquej') || q.includes('risc') || q.includes('dificultat')) {
      return `**Riscos i bloquejos potencials:**\n\nBasat en l'anàlisi de les accions del grup:\n1. Algunes accions de l'horitzó "Abans de vacances" podrien requerir més temps del disponible.\n2. La coordinació entre participants pot ser un repte.\n3. Cal prioritzar les accions amb més suport del grup.\n4. Algunes accions podrien necessitar recursos no identificats.`;
    }

    if (q.includes('resum') || q.includes('directiu') || q.includes('present')) {
      const totalActions = actions.length;
      const totalParticipants = participants.length;
      return `**Resum per a l'equip directiu:**\n\nL'equip ha participat en una sessió de planificació d'accions amb els resultats següents:\n\n- **Participants**: ${totalParticipants} persones\n- **Accions generades**: ${totalActions}\n- **Distribució**: ${actions.filter(a => a.horizon === 'before-vacation').length} accions a curt termini, ${actions.filter(a => a.horizon === 'after-vacation').length} accions a mig termini, ${actions.filter(a => a.horizon === 'year-goals').length} accions a llarg termini\n- **Nivell d'interès**: ${likes.length} reaccions "M'agrada"\n- **Col·laboració**: ${helpOffers.length} ofertes d'ajuda\n\nL'equip mostra una bona disposició a col·laborar i ha identificat àrees clau d'actuació.`;
    }

    return `Gràcies per la teva pregunta. Basant-me en les dades del pla d'acció, puc dir-te que hi ha ${actions.length} accions proposades per ${participants.length} participants.\n\nPots preguntar-me sobre:\n- Prioritats principals\n- Accions similars\n- Possibles col·laboracions\n- Accions immediates\n- Riscos i bloquejos\n- Resum per a l'equip directiu`;
  },
};
