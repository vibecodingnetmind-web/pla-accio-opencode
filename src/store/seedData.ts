import { supabase } from '../lib/supabase';
import { initialize } from './actionPlanStore';

const SEEDED_KEY = 'action-plan-seeded';

function genId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function toDb(obj: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    out[k.replace(/([A-Z])/g, '_$1').toLowerCase()] = v;
  }
  return out;
}

export async function seedDemoData() {
  if (localStorage.getItem(SEEDED_KEY)) return;
  const { count } = await supabase.from('events').select('*', { head: true, count: 'exact' });
  if (count && count > 0) {
    localStorage.setItem(SEEDED_KEY, 'true');
    return;
  }

  const eventId = genId();
  const facilitatorId = genId();
  const browserId = facilitatorId;

  localStorage.setItem('browser-id', facilitatorId);
  localStorage.setItem('participant-name', 'Facilitador/a');
  localStorage.setItem('event-id', eventId);

  const event = {
    id: eventId,
    name: "Taller d'Innovació CTTI 2026",
    description: "Taller de co-creació per impulsar la innovació al Centre de Telecomunicacions i Tecnologies de la Informació de la Generalitat de Catalunya",
    objective: "Identificar accions concretes per fomentar la innovació dins l'organització",
    date: '2026-07-15',
    finalMessage: 'Gràcies per la vostra participació! Recordeu que podeu consultar el pla consolidat en qualsevol moment.',
    facilitatorId,
    createdAt: new Date().toISOString(),
  };

  await supabase.from('events').insert(toDb(event));

  const participantNames = [
    'Anna Martínez', 'Carles Puig', 'Elena Serra', 'Jordi Ferrer',
    'Laia Costa', 'Marc Vilà', 'Núria Roca', 'Pau Soler',
    'Sílvia Grau', 'Toni Rovira',
  ];

  const participantIds: string[] = [facilitatorId];

  const facilitatorParticipant = {
    id: facilitatorId,
    name: 'Facilitador/a',
    eventId,
    browserId: facilitatorId,
    createdAt: new Date().toISOString(),
  };

  await supabase.from('participants').insert(toDb(facilitatorParticipant));
  participantIds.push(facilitatorId);

  for (const name of participantNames) {
    const pid = genId();
    const p = { id: pid, name, eventId, browserId: genId(), createdAt: new Date().toISOString() };
    await supabase.from('participants').insert(toDb(p));
    participantIds.push(pid);
  }

  const seedActions: Array<{
    title: string;
    description: string;
    horizon: 'before-vacation' | 'after-vacation' | 'year-goals';
    participantIndex: number;
  }> = [
    { title: 'Crear un canal de comunicació interna', description: 'Establir un espai a Teams per compartir idees d\'innovació', horizon: 'before-vacation', participantIndex: 0 },
    { title: 'Fer una enquesta de clima laboral', description: 'Recollir l\'opinió dels companys sobre la innovació al CTTI', horizon: 'before-vacation', participantIndex: 1 },
    { title: 'Organitzar una sessió de pluja d\'idees', description: 'Convocar una reunió per generar idees innovadores', horizon: 'before-vacation', participantIndex: 2 },
    { title: 'Documentar el procés actual', description: 'Descriure el flux de treball actual per identificar millores', horizon: 'before-vacation', participantIndex: 3 },
    { title: 'Crear un repositori de recursos', description: 'Recopilar enllaços i documents sobre metodologies d\'innovació', horizon: 'before-vacation', participantIndex: 4 },
    { title: 'Implementar un programa de formació', description: 'Dissenyar un pla de formació en innovació per a l\'equip', horizon: 'after-vacation', participantIndex: 5 },
    { title: 'Crear un sistema de reconeixement', description: 'Establir incentius per a les idees innovadores', horizon: 'after-vacation', participantIndex: 6 },
    { title: 'Desenvolupar un prototip d\'eina digital', description: 'Crear un MVP d\'una eina per gestionar propostes d\'innovació', horizon: 'after-vacation', participantIndex: 7 },
    { title: 'Organitzar hackathons trimestrals', description: 'Planificar esdeveniments de creació intensiva cada trimestre', horizon: 'after-vacation', participantIndex: 8 },
    { title: 'Establir aliances amb startups', description: 'Identificar startups tecnològiques per col·laborar', horizon: 'after-vacation', participantIndex: 9 },
    { title: 'Reduir el temps de resposta', description: 'Disminuir un 30% el temps de resposta a les sol·licituds internes', horizon: 'year-goals', participantIndex: 0 },
    { title: 'Assolir 5 projectes pilot d\'innovació', description: 'Posar en marxa almenys 5 projectes pilot amb noves tecnologies', horizon: 'year-goals', participantIndex: 1 },
    { title: 'Certificació en transformació digital', description: 'Que l\'equip obtingui una certificació en metodologies àgils', horizon: 'year-goals', participantIndex: 2 },
    { title: 'Crear un laboratori d\'innovació', description: 'Establir un espai físic i virtual per a la innovació', horizon: 'year-goals', participantIndex: 3 },
  ];

  const actionIds: string[] = [];

  for (const sa of seedActions) {
    const aid = genId();
    const a = {
      id: aid,
      title: sa.title,
      description: sa.description,
      horizon: sa.horizon,
      participantId: participantIds[sa.participantIndex],
      eventId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await supabase.from('actions').insert(toDb(a));
    actionIds.push(aid);
  }

  const facilitatorActions = [
    { title: 'Definir KPIs d\'innovació', description: 'Establir indicadors per mesurar l\'impacte de les iniciatives', horizon: 'before-vacation' as const },
    { title: 'Presentar resultats a la direcció', description: 'Preparar un informe per a l\'equip directiu', horizon: 'after-vacation' as const },
    { title: 'Crear una comunitat de pràctica', description: 'Fomentar l\'intercanvi de coneixement entre departaments', horizon: 'year-goals' as const },
  ];

  for (const sa of facilitatorActions) {
    const aid = genId();
    const a = {
      id: aid,
      title: sa.title,
      description: sa.description,
      horizon: sa.horizon,
      participantId: facilitatorId,
      eventId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await supabase.from('actions').insert(toDb(a));
    actionIds.push(aid);
  }

  const likePairs = [
    [0, 1], [0, 2], [2, 3], [1, 4], [3, 5], [4, 6], [5, 7], [6, 8], [7, 9], [8, 0],
    [9, 1], [10, 2], [11, 3], [12, 4], [13, 5],
  ];

  for (const [actionIdx, browserIdx] of likePairs) {
    const like = {
      id: genId(),
      actionId: actionIds[actionIdx],
      browserId: participantIds[browserIdx] || genId(),
      createdAt: new Date().toISOString(),
    };
    await supabase.from('likes').insert(toDb(like));
  }

  const helpPairs = [
    [1, 2], [3, 4], [5, 6], [7, 8],
  ];

  for (const [actionIdx, helperIdx] of helpPairs) {
    const offer = {
      id: genId(),
      actionId: actionIds[actionIdx],
      participantId: participantIds[helperIdx],
      createdAt: new Date().toISOString(),
    };
    await supabase.from('help_offers').insert(toDb(offer));
  }

  const analysis = `## Anàlisi Consolidada del Pla d'Acció

### Resum Executiu
El grup ha participat activament en la sessió de planificació, generant un total d'accions distribuïdes en tres horitzons temporals. L'equip mostra un alt nivell d'implicació i interès en la innovació.

### Principals Temes Detectats
1. **Comunicació i col·laboració**: Diverses accions se centren en millorar la comunicació interna i fomentar la col·laboració entre equips.
2. **Formació i aprenentatge**: Hi ha un interès clar en la formació en innovació i metodologies àgils.
3. **Eines digitals**: Es proposa crear eines i plataformes per gestionar la innovació.
4. **Cultura d'innovació**: Es vol establir una cultura d'innovació amb reconeixements i incentius.

### Accions amb Més Interès
Les accions que han despertat més interès són les relacionades amb la creació de canals de comunicació i les iniciatives de formació, cosa que indica que l'equip valora la connectivitat i l'aprenentatge.

### Sinergies entre Participants
S'observen possibles sinergies entre participants que han proposat accions complementàries, especialment en l'àmbit de la formació i les eines digitals.

### Recomanacions
1. Prioritzar les accions de l'horitzó "Abans de vacances" per aprofitar l'impuls inicial.
2. Crear grups de treball per a les accions amb més suport del grup.
3. Programar una sessió de seguiment després de la tornada de vacances.
4. Consolidar accions similars per evitar duplicitats.`;

  await supabase.from('ai_analyses').insert(toDb({
    id: genId(),
    eventId,
    analysis,
    createdAt: new Date().toISOString(),
  }));

  localStorage.setItem(SEEDED_KEY, 'true');

  await initialize();
}
