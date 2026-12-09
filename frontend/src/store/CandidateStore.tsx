import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from "react";
import type { Candidate, CandidateFormData, VoteEvent } from "../types";
import { seedCandidates } from "../data/seed";
import { uid } from "../lib/utils";

const STORAGE_KEY = "fw-admin-state-v1";

interface State {
  candidates: Candidate[];
  events: VoteEvent[];
  votingOpen: boolean;
}

type Action =
  | { type: "ADD"; payload: CandidateFormData }
  | { type: "UPDATE"; payload: Candidate }
  | { type: "DELETE"; payload: string }
  | { type: "TOGGLE_STATUS"; payload: string }
  | { type: "TICK" }
  | { type: "TOGGLE_VOTING" }
  | { type: "RESET_VOTES" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "ADD": {
      const candidate: Candidate = {
        ...action.payload,
        id: uid(),
        votes: 0,
        createdAt: new Date().toISOString(),
      };
      return { ...state, candidates: [candidate, ...state.candidates] };
    }
    case "UPDATE":
      return {
        ...state,
        candidates: state.candidates.map((c) =>
          c.id === action.payload.id ? action.payload : c
        ),
      };
    case "DELETE":
      return {
        ...state,
        candidates: state.candidates.filter((c) => c.id !== action.payload),
      };
    case "TOGGLE_STATUS":
      return {
        ...state,
        candidates: state.candidates.map((c) =>
          c.id === action.payload
            ? { ...c, status: c.status === "active" ? "paused" : "active" }
            : c
        ),
      };
    case "TICK": {
      if (!state.votingOpen) return state;
      const active = state.candidates.filter((c) => c.status === "active");
      if (active.length === 0) return state;

      const pickCount = Math.min(active.length, 1 + Math.floor(Math.random() * 3));
      const shuffled = [...active].sort(() => Math.random() - 0.5).slice(0, pickCount);
      const newEvents: VoteEvent[] = [];

      const candidates = state.candidates.map((c) => {
        if (!shuffled.some((s) => s.id === c.id)) return c;
        const count = 1 + Math.floor(Math.random() * 4);
        newEvents.push({
          id: uid(),
          candidateId: c.id,
          candidateName: c.name,
          at: new Date().toISOString(),
          count,
        });
        return { ...c, votes: c.votes + count };
      });

      return {
        ...state,
        candidates,
        events: [...newEvents, ...state.events].slice(0, 40),
      };
    }
    case "TOGGLE_VOTING":
      return { ...state, votingOpen: !state.votingOpen };
    case "RESET_VOTES":
      return {
        ...state,
        candidates: state.candidates.map((c) => ({ ...c, votes: 0 })),
        events: [],
      };
    default:
      return state;
  }
}

function loadState(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as State;
      if (Array.isArray(parsed.candidates)) return parsed;
    }
  } catch {
    /* ignore corrupt storage */
  }
  return { candidates: seedCandidates, events: [], votingOpen: true };
}

interface StoreValue {
  state: State;
  addCandidate: (data: CandidateFormData) => void;
  updateCandidate: (candidate: Candidate) => void;
  deleteCandidate: (id: string) => void;
  toggleStatus: (id: string) => void;
  toggleVoting: () => void;
  resetVotes: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function CandidateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Simulated live vote stream. Swap this for a polling/websocket call.
  useEffect(() => {
    if (!state.votingOpen) return;
    const id = setInterval(() => dispatch({ type: "TICK" }), 4000);
    return () => clearInterval(id);
  }, [state.votingOpen]);

  const value: StoreValue = {
    state,
    addCandidate: (data) => dispatch({ type: "ADD", payload: data }),
    updateCandidate: (candidate) => dispatch({ type: "UPDATE", payload: candidate }),
    deleteCandidate: (id) => dispatch({ type: "DELETE", payload: id }),
    toggleStatus: (id) => dispatch({ type: "TOGGLE_STATUS", payload: id }),
    toggleVoting: () => dispatch({ type: "TOGGLE_VOTING" }),
    resetVotes: () => dispatch({ type: "RESET_VOTES" }),
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useCandidates() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useCandidates must be used inside CandidateProvider");
  return ctx;
}