import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { games as initialGames } from "@/mocks/playSyncerMockData";
import type { Game, GameStatus, Platform } from "@/domain/games/types";

export interface GameMutations {
  addGame: (data: { title: string; cover: string; platform: Platform; status: GameStatus }) => void;
  editGame: (id: string, data: { title: string; cover: string; platform: Platform; status: GameStatus }) => void;
  toggleGameStatus: (id: string) => void;
  deleteGame: (id: string) => void;
}

interface GamesContextValue {
  games: Game[];
  mutations: GameMutations;
}

const GamesContext = createContext<GamesContextValue | null>(null);

export function GamesProvider({ children }: { children: ReactNode }) {
  const [games, setGames] = useState<Game[]>(initialGames);

  const addGame = useCallback<GameMutations["addGame"]>((data) => {
    const newGame: Game = {
      id: `game-${Date.now()}`,
      accounts: [],
      ...data,
    };
    setGames((prev) => [newGame, ...prev]);
  }, []);

  const editGame = useCallback<GameMutations["editGame"]>((id, data) => {
    setGames((prev) =>
      prev.map((g) => (g.id === id ? { ...g, ...data } : g)),
    );
  }, []);

  const toggleGameStatus = useCallback<GameMutations["toggleGameStatus"]>((id) => {
    setGames((prev) =>
      prev.map((g) =>
        g.id === id ? { ...g, status: g.status === "active" ? "inactive" : "active" } : g,
      ),
    );
  }, []);

  const deleteGame = useCallback<GameMutations["deleteGame"]>((id) => {
    setGames((prev) => prev.filter((g) => g.id !== id));
  }, []);

  return (
    <GamesContext.Provider
      value={{ games, mutations: { addGame, editGame, toggleGameStatus, deleteGame } }}
    >
      {children}
    </GamesContext.Provider>
  );
}

export function useGames(): GamesContextValue {
  const ctx = useContext(GamesContext);
  if (!ctx) throw new Error("useGames must be used inside <GamesProvider>");
  return ctx;
}
