import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

export type VotingStatus = "open" | "paused";

export function useVotingStatus() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["voting-status"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("voting_status")
        .select("status, updated_at")
        .eq("id", 1)
        .single();
      if (error) throw error;
      return data as { status: VotingStatus; updated_at: string };
    },
    // Fallback safety net: even if realtime drops, refetch every 30s
    refetchInterval: 30_000,
  });

  // Subscribe to DB changes -> push straight into the RQ cache
  useEffect(() => {
    const channel = supabase
      .channel("voting-status-changes")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "voting_status" },
        (payload) => {
          queryClient.setQueryData(["voting-status"], payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  return query;
}