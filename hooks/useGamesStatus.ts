import { useEffect, useState } from 'react';
import { supabaseRead } from '@/utils/supabase-read';

export interface GameStatus {
  id: string;
  game_name: string;
  status: 'ok' | 'unknown' | 'error';
  team_id: string;
  team_code: string;
}

export interface TeamGamesStatus {
  team_code: string;
  team_name: string;
  games: GameStatus[];
}

type State = {
  teamsGames: TeamGamesStatus[];
  loading: boolean;
  error: string | null;
};

export function useGamesStatus(teamId: string | null = null): State {
  const [state, setState] = useState<State>({ teamsGames: [], loading: true, error: null });

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setState((prev) => ({ ...prev, loading: true, error: null }));
      try {
        // Fetch games through player_platfrom_usernames to get team associations
        // This table links games to teams
        let usernamesQuery = supabaseRead
          .from('player_platfrom_usernames')
          .select(`
            game_id,
            team_id,
            games!inner (
              id,
              game_name,
              lr_active_status
            ),
            teams!inner (
              team_code,
              team_name
            )
          `);

        if (teamId) {
          usernamesQuery = usernamesQuery.eq('team_id', teamId);
        }

        const { data: usernamesData, error: usernamesError } = await usernamesQuery;

        if (usernamesError) throw usernamesError;

        // Group games by team
        const teamsMap = new Map<string, TeamGamesStatus>();
        const gameTeamMap = new Map<string, Set<string>>(); // game_id -> Set of team_codes

        usernamesData?.forEach((item: any) => {
          const game = item.games;
          const team = item.teams;
          
          if (!game || !team) return;

          const teamCode = team.team_code || 'UNKNOWN';
          const teamName = team.team_name || teamCode;
          const gameId = game.id;
          const gameName = game.game_name || 'Unknown Game';

          // Track which teams use which games
          if (!gameTeamMap.has(gameId)) {
            gameTeamMap.set(gameId, new Set());
          }
          gameTeamMap.get(gameId)!.add(teamCode);

          // Add team to map if not exists
          if (!teamsMap.has(teamCode)) {
            teamsMap.set(teamCode, {
              team_code: teamCode,
              team_name: teamName,
              games: [],
            });
          }

          // Add game to team if not already added
          const teamData = teamsMap.get(teamCode)!;
          const gameExists = teamData.games.some((g) => g.id === gameId);
          if (!gameExists) {
            // Determine status based on lr_active_status
            let status: 'ok' | 'unknown' | 'error' = 'ok';
            if (game.lr_active_status === 'inactive' || game.lr_active_status === 'error') {
              status = 'error';
            } else if (!game.lr_active_status || game.lr_active_status === 'unknown') {
              status = 'unknown';
            }

            teamData.games.push({
              id: gameId,
              game_name: gameName,
              status,
              team_id: item.team_id,
              team_code: teamCode,
            });
          }
        });

        // Sort games within each team
        teamsMap.forEach((team) => {
          team.games.sort((a, b) => a.game_name.localeCompare(b.game_name));
        });

        const teamsGames = Array.from(teamsMap.values()).sort((a, b) =>
          a.team_code.localeCompare(b.team_code)
        );

        if (isMounted) {
          setState({ teamsGames, loading: false, error: null });
        }
      } catch (err) {
        if (!isMounted) return;
        const message = err instanceof Error ? err.message : 'Failed to load games status';
        setState({ teamsGames: [], loading: false, error: message });
      }
    }

    load();
    return () => {
      isMounted = false;
    };
  }, [teamId]);

  return state;
}

