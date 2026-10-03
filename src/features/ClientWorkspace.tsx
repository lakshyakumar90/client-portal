import { useCallback, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { X, XCircle } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { createSupportTicket, loadDemoWorkspace, loadWorkspace, replyToSupportTicket, submitDecision, type PortalMode } from "../lib/workspace";
import { Mark } from "../components/BrandLogo";
import { AppShell } from "../components/PortalShell";
import { Overview, ProjectsPage, ProjectDetail, DeliverablesPage, TimelinePage, DeliverableDetail, ReportsPage, SupportPage, AccountPage } from "../pages";
import { ClientChat } from "../ClientChat";
import { clientCredentialError, PasswordSetup } from "../components/AuthScreens";

function isInvalidSessionError(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const candidate = error as {
    status?: number;
    code?: string;
    message?: string;
  };
  if (
    candidate.status === 401 ||
    candidate.code === "PGRST301" ||
    candidate.code === "invalid_grant"
  )
    return true;
  return /jwt expired|invalid jwt|invalid token|refresh token.*(invalid|not found|expired)|session.*(expired|invalid)/i.test(
    candidate.message ?? "",
  );
}

export function ClientWorkspace({
  mode,
  session,
  onExit,
}: {
  mode: PortalMode;
  session: Session | null;
  onExit: (message?: string) => void;
}) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [selectedClientId, setSelectedClientId] = useState<
    string | undefined
  >();
  const [decisionError, setDecisionError] = useState("");
  const [needsPasswordSetup, setNeedsPasswordSetup] = useState(
    mode === "live" &&
      Boolean(session?.user.app_metadata?.must_change_password),
  );
  const workspaceQuery = useQuery({
    queryKey: ["portal-workspace", mode, session?.user.id, selectedClientId],
    queryFn: () =>
      mode === "demo"
        ? Promise.resolve(loadDemoWorkspace())
        : supabase
          ? loadWorkspace(supabase, selectedClientId)
          : Promise.reject(new Error("Supabase is not configured.")),
    enabled: mode === "demo" || Boolean(session),
    retry: 1,
  });
  useEffect(() => {
    if (mode !== "live" || !workspaceQuery.error) return;
    const error = workspaceQuery.error as { code?: string };
    if (isInvalidSessionError(workspaceQuery.error) || error.code === "42501")
      onExit(clientCredentialError);
  }, [mode, onExit, workspaceQuery.error]);
  const decision = useMutation({
    mutationFn: ({
      id,
      value,
      reason,
    }: {
      id: string;
      value: "approved" | "client_changes_requested";
      reason?: string;
    }) => {
      if (!workspaceQuery.data) throw new Error("Workspace is still loading.");
      return submitDecision(
        mode,
        supabase,
        workspaceQuery.data,
        id,
        value,
        reason,
      );
    },
    onSuccess: (data) => {
      queryClient.setQueryData(
        ["portal-workspace", mode, session?.user.id, selectedClientId],
        data,
      );
      setDecisionError("");
    },
    onError: (error) =>
      setDecisionError(
        error instanceof Error
          ? error.message
          : "Your response could not be saved. Please retry.",
      ),
  });
  const supportMutation = useMutation({
    mutationFn: async (
      request:
        | {
            type: "create";
            input: {
              subject: string;
              description: string;
              projectId?: string | null;
            };
          }
        | { type: "reply"; ticketId: string; body: string },
    ) => {
      if (!workspaceQuery.data) throw new Error("Workspace is still loading.");
      return request.type === "create"
        ? createSupportTicket(
            mode,
            supabase,
            workspaceQuery.data,
            request.input,
          )
        : replyToSupportTicket(
            mode,
            supabase,
            workspaceQuery.data,
            request.ticketId,
            request.body,
          );
    },
    onSuccess: (data) => {
      queryClient.setQueryData(
        ["portal-workspace", mode, session?.user.id, selectedClientId],
        data,
      );
      setDecisionError("");
    },
    onError: (error) =>
      setDecisionError(
        error instanceof Error
          ? error.message
          : "The support request could not be saved.",
      ),
  });
  const refresh = () => {
    void queryClient.invalidateQueries({
      queryKey: ["portal-workspace", mode, session?.user.id],
    });
  };
  const workspace = workspaceQuery.data;
  const workspaceError =
    decisionError ||
    (workspaceQuery.error instanceof Error &&
    !isInvalidSessionError(workspaceQuery.error) &&
    (workspaceQuery.error as { code?: string }).code !== "42501"
      ? workspaceQuery.error.message
      : "");
  const nextClient = useCallback(
    (id: string) => {
      setSelectedClientId(id);
      navigate("/");
      void queryClient.invalidateQueries({
        queryKey: ["portal-workspace", mode, session?.user.id],
      });
    },
    [navigate, queryClient, mode, session?.user.id],
  );
  if (needsPasswordSetup)
    return <PasswordSetup onComplete={() => setNeedsPasswordSetup(false)} />;
  if (workspaceQuery.isLoading || !workspace)
    return (
      <div className="loading-page">
        <Mark />
        <span>Opening your workspace…</span>
        <div className="loading-bar">
          <i />
        </div>
        {workspaceError && (
          <div className="load-error">
            <p>{workspaceError}</p>
            <button
              className="button button-outline"
              onClick={() => void workspaceQuery.refetch()}
            >
              Try again
            </button>
            <button className="text-button" onClick={() => onExit()}>
              Sign out
            </button>
          </div>
        )}
      </div>
    );
  return (
    <AppShell
      mode={mode}
      workspace={workspace}
      onSignOut={onExit}
      onRefresh={refresh}
      busy={
        workspaceQuery.isFetching ||
        decision.isPending ||
        supportMutation.isPending
      }
    >
      {workspaceError && (
        <div className="inline-alert" role="alert">
          <XCircle size={16} />
          {workspaceError}
          <button onClick={() => setDecisionError("")} aria-label="Dismiss">
            <X size={15} />
          </button>
        </div>
      )}
      <Routes>
        <Route path="/" element={<Overview workspace={workspace} />} />
        <Route
          path="/projects"
          element={<ProjectsPage workspace={workspace} />}
        />
        <Route
          path="/projects/:projectId"
          element={<ProjectDetail workspace={workspace} />}
        />
        <Route
          path="/deliverables"
          element={<DeliverablesPage workspace={workspace} />}
        />
        <Route
          path="/timeline"
          element={<TimelinePage workspace={workspace} />}
        />
        <Route
          path="/messages"
          element={
            <ClientChat
              workspace={workspace}
              demo={mode === "demo"}
              userId={session?.user.id ?? null}
            />
          }
        />
        <Route
          path="/deliverables/:deliverableId"
          element={
            <DeliverableDetail
              workspace={workspace}
              mode={mode}
              onUpdate={(id, value, reason) =>
                decision.mutateAsync({ id, value, reason })
              }
            />
          }
        />
        <Route
          path="/reports"
          element={<ReportsPage workspace={workspace} mode={mode} />}
        />
        <Route
          path="/support"
          element={
            <SupportPage
              workspace={workspace}
              busy={supportMutation.isPending}
              onCreate={(input) =>
                supportMutation
                  .mutateAsync({ type: "create", input })
                  .then(() => undefined)
              }
              onReply={(ticketId, body) =>
                supportMutation
                  .mutateAsync({ type: "reply", ticketId, body })
                  .then(() => undefined)
              }
            />
          }
        />
        <Route
          path="/account"
          element={
            <AccountPage
              workspace={workspace}
              mode={mode}
              onSignOut={onExit}
              onRefresh={refresh}
            />
          }
        />
        <Route
          path="/switch/:clientId"
          element={<ClientSwitcher onSelect={nextClient} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

function ClientSwitcher({ onSelect }: { onSelect: (id: string) => void }) {
  const { clientId } = useParams();
  useEffect(() => {
    if (clientId) onSelect(clientId);
  }, [clientId, onSelect]);
  return (
    <div className="loading-page">
      <Mark />
      <span>Switching company…</span>
    </div>
  );
}

