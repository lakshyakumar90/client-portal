import { useQuery } from "@tanstack/react-query";
import { Receipt } from "lucide-react";
import { useState } from "react";
import type { PortalMode } from "../lib/workspace";
import type { PortalWorkspace } from "../types";
import { supabase } from "../lib/supabase";
import { CollectionWorkspace } from "../components/CollectionWorkspace";
import { EmptyState, PageHeading, Status } from "../components/PortalUi";
import { date } from "../lib/presentation";

interface PortalInvoiceRow {
  id: string;
  invoice_number: string;
  status: string;
  total: number;
  currency: string | null;
  issue_date: string | null;
  due_date: string | null;
}

const DEMO_INVOICES: PortalInvoiceRow[] = [
  {
    id: "demo-inv-1",
    invoice_number: "INV-2026-014",
    status: "paid",
    total: 4800,
    currency: "USD",
    issue_date: "2026-11-01",
    due_date: "2026-11-15",
  },
  {
    id: "demo-inv-2",
    invoice_number: "INV-2026-019",
    status: "sent",
    total: 3200,
    currency: "USD",
    issue_date: "2026-12-01",
    due_date: "2026-12-15",
  },
];

function formatMoney(amount: number, currency = "USD") {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency || "USD"} ${amount.toLocaleString()}`;
  }
}

export function InvoicesPage({
  workspace,
  mode,
}: {
  workspace: PortalWorkspace;
  mode: PortalMode;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const invoicesQuery = useQuery({
    queryKey: ["portal-invoices", mode, workspace.selected_client_id],
    queryFn: async (): Promise<PortalInvoiceRow[]> => {
      if (mode === "demo") return DEMO_INVOICES;
      if (!supabase) return [];
      const { data, error } = await supabase
        .from("invoices")
        .select("id, invoice_number, status, total, currency, issue_date, due_date")
        .eq("client_id", workspace.selected_client_id)
        .neq("status", "draft")
        .order("issue_date", { ascending: false })
        .limit(100);
      if (error) return [];
      return (data ?? []) as PortalInvoiceRow[];
    },
  });

  const rows = invoicesQuery.data ?? [];
  const filtered = rows.filter(
    (row) =>
      (statusFilter === "all" || row.status === statusFilter) &&
      row.invoice_number.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const primaryCurrency = rows[0]?.currency ?? "USD";
  const totalBilled = rows.reduce((sum, r) => sum + Number(r.total || 0), 0);
  const totalPaid = rows
    .filter((r) => r.status === "paid")
    .reduce((sum, r) => sum + Number(r.total || 0), 0);
  const balanceDue = Math.max(0, totalBilled - totalPaid);

  const toneFor = (status: string): "green" | "yellow" | "blue" | "neutral" => {
    if (status === "paid") return "green";
    if (status === "overdue") return "yellow";
    if (status === "sent" || status === "partially_paid") return "blue";
    return "neutral";
  };

  return (
    <>
      <PageHeading
        title="Invoices & billing"
        description="Track issued invoices, due dates, and payment status for your company."
      />

      <dl className="portal-kpi-ledger portal-invoice-ledger" aria-label="Billing totals">
        <div className="portal-kpi-cell">
          <div className="portal-kpi-head">
            <span className="portal-kpi-index">01</span>
            <dt>Total billed</dt>
          </div>
          <dd>{formatMoney(totalBilled, primaryCurrency)}</dd>
          <div className="portal-kpi-foot">
            <span className="portal-kpi-tag is-neutral">{rows.length} invoice{rows.length === 1 ? "" : "s"}</span>
          </div>
        </div>
        <div className="portal-kpi-cell">
          <div className="portal-kpi-head">
            <span className="portal-kpi-index">02</span>
            <dt>Paid</dt>
          </div>
          <dd>{formatMoney(totalPaid, primaryCurrency)}</dd>
          <div className="portal-kpi-foot">
            <span className="portal-kpi-tag is-sage">Settled</span>
          </div>
        </div>
        <div className="portal-kpi-cell">
          <div className="portal-kpi-head">
            <span className="portal-kpi-index">03</span>
            <dt>Balance due</dt>
          </div>
          <dd>{formatMoney(balanceDue, primaryCurrency)}</dd>
          <div className="portal-kpi-foot">
            <span className={`portal-kpi-tag ${balanceDue > 0 ? "is-clay" : "is-sage"}`}>
              {balanceDue > 0 ? "Open balance" : "All settled"}
            </span>
          </div>
        </div>
      </dl>

      <CollectionWorkspace
        search={search}
        onSearch={setSearch}
        searchLabel="Search invoices"
        placeholder="Search invoice number…"
        activeCount={Number(statusFilter !== "all")}
        filters={
          <label>
            Status
            <select
              aria-label="Filter invoices by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="sent">Sent</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="partially_paid">Partially paid</option>
            </select>
          </label>
        }
      >
        {invoicesQuery.isLoading ? (
          <p className="workspace-result-count">Loading invoices…</p>
        ) : filtered.length ? (
          <div className="portal-record-plane">
            <table className="portal-record-table" aria-label="Company invoices">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Issued</th>
                  <th>Due date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inv) => (
                  <tr key={inv.id}>
                    <td>
                      <div className="portal-record-identity">
                        <span className="workspace-file-icon">
                          <Receipt size={16} />
                        </span>
                        <span className="portal-record-name">{inv.invoice_number}</span>
                      </div>
                    </td>
                    <td className="portal-table-date">
                      {inv.issue_date ? date(inv.issue_date, { month: "short", day: "numeric", year: "numeric" }) : "—"}
                    </td>
                    <td className="portal-table-date">
                      {inv.due_date ? date(inv.due_date, { month: "short", day: "numeric", year: "numeric" }) : "—"}
                    </td>
                    <td className="portal-record-name">
                      {formatMoney(Number(inv.total || 0), inv.currency || "USD")}
                    </td>
                    <td>
                      <Status tone={toneFor(inv.status)}>
                        {inv.status.replaceAll("_", " ")}
                      </Status>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title={search || statusFilter !== "all" ? "No matching invoices" : "No invoices issued yet"}
            body={
              search || statusFilter !== "all"
                ? "Try clearing your search or status filter."
                : "Invoices published by your Ophanim billing team will appear here."
            }
          />
        )}
      </CollectionWorkspace>
    </>
  );
}
