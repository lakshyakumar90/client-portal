import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { readDemoChatMessages, writeDemoChatMessages } from "../../data/demo";
import { supabase } from "../../lib/supabase";

export type PortalChatAttachment = { id: string; file_name: string; mime_type: string | null; size_bytes: number; storage_path: string; bucket: string };
export type PortalChatMessage = {
  id: string;
  sender_profile_id: string;
  body: string;
  created_at: string;
  author_name: string;
  attachments: PortalChatAttachment[];
  event_kind?: string;
  related_deliverable_id?: string | null;
  related_version?: number | null;
  deliverable_title?: string | null;
  project_name?: string | null;
  pinned_at?: string | null;
  pinned_by?: string | null;
  pinned_by_name?: string;
};

export function useClientChat({ clientId, demo, userId, contactName }: { clientId: string; demo: boolean; userId: string | null; contactName: string }) {
  const [messageState, setMessageState] = useState<{ clientId: string; messages: PortalChatMessage[] }>(() => ({ clientId, messages: demo ? readDemoChatMessages() : [] }));
  const messages = useMemo(() => messageState.clientId === clientId ? messageState.messages : [], [clientId, messageState]);
  const setMessages: Dispatch<SetStateAction<PortalChatMessage[]>> = useCallback((next) => {
    setMessageState((current) => ({ clientId, messages: typeof next === "function" ? next(current.clientId === clientId ? current.messages : []) : next }));
  }, [clientId]);
  const [typingState, setTypingState] = useState({ clientId, value: false });
  const [errorState, setErrorState] = useState({ clientId, value: "" });
  const [pinErrorState, setPinErrorState] = useState({ clientId, value: "" });
  const typing = typingState.clientId === clientId && typingState.value;
  const error = errorState.clientId === clientId ? errorState.value : "";
  const pinError = pinErrorState.clientId === clientId ? pinErrorState.value : "";
  const setTyping: Dispatch<SetStateAction<boolean>> = useCallback((next) => {
    setTypingState((current) => ({ clientId, value: typeof next === "function" ? next(current.clientId === clientId ? current.value : false) : next }));
  }, [clientId]);
  const setError: Dispatch<SetStateAction<string>> = useCallback((next) => {
    setErrorState((current) => ({ clientId, value: typeof next === "function" ? next(current.clientId === clientId ? current.value : "") : next }));
  }, [clientId]);
  const setPinError: Dispatch<SetStateAction<string>> = useCallback((next) => {
    setPinErrorState((current) => ({ clientId, value: typeof next === "function" ? next(current.clientId === clientId ? current.value : "") : next }));
  }, [clientId]);
  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>["channel"]> | null>(null);
  const refreshRef = useRef<(() => void) | null>(null);
  const [connectionState, setConnectionState] = useState<{ clientId: string; online: boolean } | null>(null);
  const [loadedClient, setLoadedClient] = useState<string | null>(null);
  const initialLoading = !demo && loadedClient !== clientId;
  const online = connectionState?.clientId === clientId && connectionState.online;
  const refresh = useCallback(() => refreshRef.current?.(), []);
  const typingTimeout = useRef<number | undefined>(undefined);
  const isTyping = useRef(false);

  useEffect(() => {
    isTyping.current = false;
    window.clearTimeout(typingTimeout.current);
  }, [clientId]);

  useEffect(() => {
    if (demo || !supabase || !clientId) return;
    const client = supabase;
    let active = true;
    let loading = false;
    let queued = false;
    let refreshTimer: number | undefined;
    const loadMessages = async () => {
      if (!active) return;
      if (loading) { queued = true; return; }
      loading = true;
      try {
        const { data, error: queryError } = await client.rpc("client_portal_chat_messages", { p_client_id: clientId });
        if (!active) return;
        if (queryError) throw queryError;
        setLoadedClient(clientId);
        setError("");
        setMessages(((data ?? []) as PortalChatMessage[]).slice().reverse().map((row) => ({ ...row, attachments: row.attachments ?? [], author_name: row.author_name ?? "Project team", event_kind: row.event_kind ?? "message" })));
      } catch {
        if (active) setError("Messages could not load. Use Refresh messages to try again.");
      } finally {
        loading = false;
        if (queued && active) { queued = false; scheduleRefresh(); }
      }
    };
    const scheduleRefresh = () => {
      if (!active || refreshTimer !== undefined) return;
      refreshTimer = window.setTimeout(() => {
        refreshTimer = undefined;
        void loadMessages();
      }, 150);
    };
    refreshRef.current = scheduleRefresh;
    const channel = client.channel(`client-portal-chat:${clientId}`, { config: { private: true, broadcast: { self: false } } });
    channelRef.current = channel;
    channel
      .on("postgres_changes", { event: "*", schema: "public", table: "client_portal_messages", filter: `client_id=eq.${clientId}` }, scheduleRefresh)
      .on("broadcast", { event: "typing" }, ({ payload }) => {
        if ((payload as { sender?: string; typing?: boolean }).sender !== userId) setTyping(Boolean((payload as { sender?: string; typing?: boolean }).typing));
      })
      .subscribe((status) => {
        if (!active) return;
        setConnectionState({ clientId, online: status === "SUBSCRIBED" });
        if (status === "SUBSCRIBED") scheduleRefresh();
        else setTyping(false);
      });
    void loadMessages();
    const polling = window.setInterval(scheduleRefresh, 12000);
    return () => {
      window.clearInterval(polling);
      active = false;
      refreshRef.current = null;
      channelRef.current = null;
      window.clearTimeout(refreshTimer);
      window.clearTimeout(typingTimeout.current);
      void client.removeChannel(channel);
    };
  }, [clientId, demo, setError, setMessages, setTyping, userId]);

  const broadcastTyping = useCallback((typingValue: boolean) => {
    if (demo || !userId || !channelRef.current) return;
    void channelRef.current.send({ type: "broadcast", event: "typing", payload: { sender: userId, typing: typingValue } });
  }, [demo, userId]);

  const changeTyping = useCallback(() => {
    if (demo || !userId || !channelRef.current) return;
    if (!isTyping.current) { isTyping.current = true; broadcastTyping(true); }
    window.clearTimeout(typingTimeout.current);
    typingTimeout.current = window.setTimeout(() => { isTyping.current = false; broadcastTyping(false); }, 1400);
  }, [broadcastTyping, demo, userId]);

  const togglePin = useCallback(async (message: PortalChatMessage) => {
    if (demo) {
      const next = messages.map((item) => item.id === message.id ? { ...item, pinned_at: item.pinned_at ? null : new Date().toISOString(), pinned_by: item.pinned_at ? null : "demo-client", pinned_by_name: item.pinned_at ? "" : contactName } : item);
      setMessages(next); writeDemoChatMessages(next); return;
    }
    if (!supabase) return;
    setPinError("");
    const { error: result } = await supabase.rpc("client_portal_set_message_pin", { p_message_id: message.id, p_pinned: !message.pinned_at });
    if (result) setPinError("This message could not be updated. Refresh the conversation and try again.");
    else refresh();
  }, [contactName, demo, messages, refresh, setMessages, setPinError]);

  return { initialLoading, messages, setMessages, typing, error, setError, pinError, togglePin, changeTyping, broadcastTyping, online, refresh };
}
