export type PlayerPosition = 'POR' | 'DEF' | 'MED' | 'DEL';

export interface LeaguePlayer {
  id: string;
  nombre: string;
  numero: number;
  posicion: PlayerPosition;
  goles: number;
  partidos: number;
}

export interface LeagueTeam {
  id: string;
  nombre: string;
  siglas: string;
  division: string;
  color: string;
  capitan: string;
  campo: string;
  puntos: number;
  jugados: number;
  jugadores: LeaguePlayer[];
}

export const SEDE_NAMES: Record<string, string> = {
  '1': 'Guadalajara',
  '2': 'El Casar',
};

export const SEDE_DIVISIONS: Record<string, string[]> = {
  '1': ['1ª División', '2ª División', '3ª División', '4ª División'],
  '2': ['1ª División', '2ª División'],
};

const TEAM_NAMES_BY_DIVISION: Record<string, string[]> = {
  '1ª División': [
    'Atlético Barrio',
    'Rayo Alcarria',
    'Deportivo Centro',
    'Real F7',
    'Unión Norte',
    'Sporting Sur',
    'CD Henares',
    'Juventud FC',
    'Los Leones',
    'Villa FC',
  ],
  '2ª División': [
    'Inter Barrio',
    'Furia Roja',
    'Titanes F7',
    'Academia Sur',
    'Estrella CF',
    'Celtas FC',
    'Halcones',
    'Dragones F7',
  ],
  '3ª División': [
    'Lobos FC',
    'San José F7',
    'Victoria CF',
    'Cometa F7',
    'Huracán',
    'Alba CF',
    'Rangers',
    'Olímpico',
  ],
  '4ª División': [
    'Cantera FC',
    'Promesas F7',
    'Barrio Alto',
    'Atlético Sur',
    'Guerreros',
    'Nuevo F7',
  ],
};

const TEAM_COLORS = [
  '#FF6A13',
  '#1E4E79',
  '#22C55E',
  '#DC2626',
  '#EAB308',
  '#0EA5E9',
  '#8B5CF6',
  '#EC4899',
];

const FIRST_NAMES = [
  'Carlos',
  'Alejandro',
  'Javier',
  'Daniel',
  'Pablo',
  'Sergio',
  'Marcos',
  'Adrián',
  'David',
  'Álvaro',
  'Hugo',
  'Lucas',
  'Mateo',
  'Iván',
  'Diego',
  'Raúl',
];

const LAST_NAMES = [
  'García',
  'Martínez',
  'López',
  'Sánchez',
  'Pérez',
  'Gómez',
  'Martín',
  'Jiménez',
  'Ruiz',
  'Hernández',
  'Díaz',
  'Moreno',
  'Álvarez',
  'Romero',
  'Navarro',
  'Torres',
];

const POSITIONS: PlayerPosition[] = [
  'POR',
  'DEF',
  'DEF',
  'DEF',
  'MED',
  'MED',
  'MED',
  'MED',
  'DEL',
  'DEL',
  'DEL',
  'POR',
  'DEF',
  'MED',
];

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function buildRoster(teamId: string, seed: number): LeaguePlayer[] {
  const squadSize = 12 + (seed % 3);
  return Array.from({ length: squadSize }, (_, idx) => {
    const first = FIRST_NAMES[(seed * 3 + idx) % FIRST_NAMES.length];
    const last = LAST_NAMES[(seed * 5 + idx * 2) % LAST_NAMES.length];
    const posicion = POSITIONS[idx % POSITIONS.length];
    const goles =
      posicion === 'POR'
        ? 0
        : posicion === 'DEF'
          ? (seed + idx) % 3
          : posicion === 'MED'
            ? (seed + idx * 2) % 7
            : 2 + ((seed + idx * 3) % 10);

    return {
      id: `${teamId}-p-${idx + 1}`,
      nombre: `${first} ${last}`,
      numero: idx === 0 ? 1 : idx + 2,
      posicion,
      goles,
      partidos: 7 + ((seed + idx) % 4),
    };
  });
}

export function getTeamsBySede(sedeId: string): LeagueTeam[] {
  const divisions = SEDE_DIVISIONS[sedeId] ?? ['1ª División', '2ª División'];
  const sedeName = SEDE_NAMES[sedeId] ?? `Sede ${sedeId}`;
  const teams: LeagueTeam[] = [];

  divisions.forEach((division, divIndex) => {
    const names = TEAM_NAMES_BY_DIVISION[division] ?? [];
    names.forEach((nombre, teamIndex) => {
      const seed = divIndex * 13 + teamIndex + Number(sedeId || 1) * 7;
      const id = `${sedeId}-d${divIndex + 1}-t${teamIndex + 1}`;
      const jugadores = buildRoster(id, seed);
      const won = Math.max(1, Math.min(9, names.length - teamIndex - 1));
      const drawn = teamIndex % 3 === 1 ? 2 : 1;

      teams.push({
        id,
        nombre,
        siglas: getInitials(nombre),
        division,
        color: TEAM_COLORS[seed % TEAM_COLORS.length],
        capitan: jugadores[4]?.nombre ?? jugadores[0].nombre,
        campo: `Campo ${(teamIndex % 3) + 1} · ${sedeName}`,
        puntos: won * 3 + drawn,
        jugados: 10,
        jugadores,
      });
    });
  });

  return teams;
}

export function getTeamById(sedeId: string, teamId: string): LeagueTeam | undefined {
  return getTeamsBySede(sedeId).find((team) => team.id === teamId);
}

export interface PlayerDetailStats {
  asistencias: number;
  amarillas: number;
  rojas: number;
  minutos: number;
  golesPorPartido: string;
  ultimosPartidos: {
    jornada: number;
    rival: string;
    resultado: string;
    goles: number;
    tarjeta?: 'amarilla' | 'roja';
  }[];
}

export function getPlayerById(
  sedeId: string,
  playerId: string,
): { player: LeaguePlayer; team: LeagueTeam; stats: PlayerDetailStats } | undefined {
  const teams = getTeamsBySede(sedeId);
  for (const team of teams) {
    const playerIndex = team.jugadores.findIndex((p) => p.id === playerId);
    if (playerIndex !== -1) {
      const player = team.jugadores[playerIndex];
      const seed = player.numero * 3 + playerIndex;
      const asistencias =
        player.posicion === 'POR' ? 0 : (seed + player.goles) % 6;
      const amarillas = seed % 4;
      const rojas = seed % 9 === 0 ? 1 : 0;
      const minutos = player.partidos * (42 + (seed % 9));
      const golesPorPartido =
        player.partidos > 0 ? (player.goles / player.partidos).toFixed(2) : '0.00';

      const sameDivisionRivals = teams.filter(
        (t) => t.division === team.division && t.id !== team.id,
      );
      const ultimosPartidos = Array.from({ length: 4 }, (_, idx) => {
        const rival =
          sameDivisionRivals[(seed + idx) % Math.max(1, sameDivisionRivals.length)]?.nombre ??
          'Rival Liga';
        const gf = 1 + ((seed + idx) % 4);
        const ga = (seed + idx * 2) % 3;
        const playerScored = idx < player.goles ? (idx === 0 && player.goles > 3 ? 2 : 1) : 0;
        return {
          jornada: Math.max(1, team.jugados - idx),
          rival,
          resultado: `${gf} - ${ga}`,
          goles: playerScored,
          tarjeta:
            amarillas > 0 && idx === 1
              ? ('amarilla' as const)
              : rojas > 0 && idx === 2
                ? ('roja' as const)
                : undefined,
        };
      });

      return {
        player,
        team,
        stats: {
          asistencias,
          amarillas,
          rojas,
          minutos,
          golesPorPartido,
          ultimosPartidos,
        },
      };
    }
  }
  return undefined;
}

export interface PichichiEntry {
  player: LeaguePlayer;
  team: LeagueTeam;
  goles: number;
  partidos: number;
  promedio: string;
}

export interface ZamoraEntry {
  player: LeaguePlayer;
  team: LeagueTeam;
  golesEnContra: number;
  partidos: number;
  coeficiente: number;
  coeficienteLabel: string;
  porteriasCero: number;
}

export function getPichichisBySede(
  sedeId: string,
  division?: string,
): PichichiEntry[] {
  const teams = getTeamsBySede(sedeId).filter(
    (t) => !division || division === 'Todas' || t.division === division,
  );
  const entries: PichichiEntry[] = [];

  for (const team of teams) {
    for (const player of team.jugadores) {
      if (player.goles <= 0) continue;
      entries.push({
        player,
        team,
        goles: player.goles,
        partidos: player.partidos,
        promedio: (player.goles / Math.max(1, player.partidos)).toFixed(2),
      });
    }
  }

  return entries.sort((a, b) => {
    if (b.goles !== a.goles) return b.goles - a.goles;
    return Number(b.promedio) - Number(a.promedio);
  });
}

export function getZamorasBySede(
  sedeId: string,
  division?: string,
): ZamoraEntry[] {
  const teams = getTeamsBySede(sedeId).filter(
    (t) => !division || division === 'Todas' || t.division === division,
  );
  const entries: ZamoraEntry[] = [];

  teams.forEach((team, teamIdx) => {
    const mainKeeper = team.jugadores.find((p) => p.posicion === 'POR');
    if (!mainKeeper) return;

    const partidos = Math.max(6, mainKeeper.partidos);
    const golesEnContra = 5 + ((teamIdx * 3 + mainKeeper.numero) % 14);
    const coeficiente = golesEnContra / partidos;
    const porteriasCero = Math.max(0, Math.floor((partidos - golesEnContra / 2) / 2));

    entries.push({
      player: mainKeeper,
      team,
      golesEnContra,
      partidos,
      coeficiente,
      coeficienteLabel: coeficiente.toFixed(2),
      porteriasCero,
    });
  });

  return entries.sort((a, b) => {
    if (a.coeficiente !== b.coeficiente) return a.coeficiente - b.coeficiente;
    return a.golesEnContra - b.golesEnContra;
  });
}

export type MatchStatus = 'finalizado' | 'en_vivo' | 'programado';
export type MatchEventType = 'gol' | 'amarilla' | 'roja';

export interface MatchEvent {
  id: string;
  minuto: number;
  tipo: MatchEventType;
  side: 'local' | 'visitante';
  playerId: string;
  playerName: string;
  playerNumber: number;
}

export interface LeagueMatch {
  id: string;
  sedeId: string;
  division: string;
  jornada: number;
  fecha: string;
  hora: string;
  campo: string;
  estado: MatchStatus;
  minutoActual?: number;
  local: LeagueTeam;
  visitante: LeagueTeam;
  golesLocal: number | null;
  golesVisitante: number | null;
  eventos: MatchEvent[];
  arbitro: string;
}

const MATCH_DATES_BY_JORNADA: Record<number, string> = {
  9: 'Dom 07 Dic',
  10: 'Dom 14 Dic',
  11: 'Sáb 20 Dic',
  12: 'Dom 28 Dic',
};

const MATCH_HOURS = ['17:00', '18:00', '19:00', '20:00', '21:00'];
const REFEREES = ['C. Mendoza', 'R. Navarro', 'A. Delgado', 'J. Serrano', 'M. Velasco'];

function buildMatchEvents(
  matchId: string,
  local: LeagueTeam,
  visitante: LeagueTeam,
  golesLocal: number,
  golesVisitante: number,
  seed: number,
): MatchEvent[] {
  const events: MatchEvent[] = [];
  const localScorers = local.jugadores.filter((p) => p.posicion !== 'POR');
  const awayScorers = visitante.jugadores.filter((p) => p.posicion !== 'POR');

  for (let i = 0; i < golesLocal; i++) {
    const player = localScorers[(seed + i * 2) % localScorers.length] ?? local.jugadores[0];
    events.push({
      id: `${matchId}-gl-${i}`,
      minuto: 6 + ((seed * 7 + i * 11) % 42),
      tipo: 'gol',
      side: 'local',
      playerId: player.id,
      playerName: player.nombre,
      playerNumber: player.numero,
    });
  }

  for (let i = 0; i < golesVisitante; i++) {
    const player = awayScorers[(seed + i * 3) % awayScorers.length] ?? visitante.jugadores[0];
    events.push({
      id: `${matchId}-gv-${i}`,
      minuto: 9 + ((seed * 5 + i * 13) % 40),
      tipo: 'gol',
      side: 'visitante',
      playerId: player.id,
      playerName: player.nombre,
      playerNumber: player.numero,
    });
  }

  if (seed % 2 === 0 && localScorers.length > 0) {
    const booked = localScorers[(seed + 1) % localScorers.length];
    events.push({
      id: `${matchId}-yl-0`,
      minuto: 18 + (seed % 25),
      tipo: 'amarilla',
      side: 'local',
      playerId: booked.id,
      playerName: booked.nombre,
      playerNumber: booked.numero,
    });
  }

  if (seed % 3 === 0 && awayScorers.length > 0) {
    const booked = awayScorers[(seed + 2) % awayScorers.length];
    events.push({
      id: `${matchId}-yv-0`,
      minuto: 24 + (seed % 22),
      tipo: seed % 6 === 0 ? 'roja' : 'amarilla',
      side: 'visitante',
      playerId: booked.id,
      playerName: booked.nombre,
      playerNumber: booked.numero,
    });
  }

  return events.sort((a, b) => a.minuto - b.minuto);
}

export function getMatchesBySede(sedeId: string): LeagueMatch[] {
  const teams = getTeamsBySede(sedeId);
  const divisions = SEDE_DIVISIONS[sedeId] ?? ['1ª División'];
  const matches: LeagueMatch[] = [];
  const jornadas = [9, 10, 11, 12];

  divisions.forEach((division, divIdx) => {
    const divTeams = teams.filter((t) => t.division === division);
    if (divTeams.length < 2) return;

    jornadas.forEach((jornada, jIdx) => {
      const pairCount = Math.floor(divTeams.length / 2);
      for (let p = 0; p < pairCount; p++) {
        const localIdx = (p * 2 + jIdx) % divTeams.length;
        let awayIdx = (p * 2 + 1 + jIdx) % divTeams.length;
        if (awayIdx === localIdx) {
          awayIdx = (localIdx + 1) % divTeams.length;
        }

        const local = divTeams[localIdx];
        const visitante = divTeams[awayIdx];
        const seed = divIdx * 17 + jIdx * 11 + p * 5 + Number(sedeId || 1);
        const matchId = `s${sedeId}-d${divIdx + 1}-j${jornada}-m${p + 1}`;

        let estado: MatchStatus = 'programado';
        let minutoActual: number | undefined;
        let golesLocal: number | null = null;
        let golesVisitante: number | null = null;

        if (jornada === 9) {
          estado = 'finalizado';
          golesLocal = (seed + p) % 5;
          golesVisitante = (seed * 2 + 1) % 4;
        } else if (jornada === 10) {
          if (p === 0 && divIdx === 0) {
            estado = 'en_vivo';
            minutoActual = 37;
            golesLocal = 2;
            golesVisitante = 1;
          } else if (p === 1 && divIdx === 0) {
            estado = 'en_vivo';
            minutoActual = 22;
            golesLocal = 1;
            golesVisitante = 1;
          } else {
            estado = 'finalizado';
            golesLocal = (seed + 1) % 4;
            golesVisitante = (seed + p * 2) % 4;
          }
        }

        const eventos =
          estado === 'programado'
            ? []
            : buildMatchEvents(
                matchId,
                local,
                visitante,
                golesLocal ?? 0,
                golesVisitante ?? 0,
                seed,
              );

        matches.push({
          id: matchId,
          sedeId,
          division,
          jornada,
          fecha: MATCH_DATES_BY_JORNADA[jornada] ?? 'Por confirmar',
          hora: MATCH_HOURS[(p + divIdx) % MATCH_HOURS.length],
          campo: local.campo,
          estado,
          minutoActual,
          local,
          visitante,
          golesLocal,
          golesVisitante,
          eventos,
          arbitro: REFEREES[(seed + p) % REFEREES.length],
        });
      }
    });
  });

  return matches;
}

export function getMatchById(
  sedeId: string,
  matchId: string,
): LeagueMatch | undefined {
  return getMatchesBySede(sedeId).find((m) => m.id === matchId);
}
