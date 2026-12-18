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
