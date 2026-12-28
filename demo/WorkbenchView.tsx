import {
  ArrowDownToLine,
  Bell,
  ChevronRight,
  CircleAlert,
  Clock3,
  Copy,
  Download,
  Ellipsis,
  ExternalLink,
  Gauge,
  List,
  Pause,
  Plus,
  Search,
  Settings2,
  SquareTerminal,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  Checkbox,
  Combobox,
  DataList,
  Drawer,
  DropdownMenu,
  FilterBar,
  InlineMetricsStrip,
  InlinePropertyRow,
  Input,
  Kbd,
  PageHeader,
  Select,
  StatusDot,
  Switch,
  Textarea,
  Tooltip,
  useToast,
  type DataListColumn,
} from "../src";
import type { Workload } from "./data";

interface WorkbenchViewProps {
  workloads: Workload[];
  selectedIds: string[];
  onSelectedChange: (ids: string[]) => void;
  activeWorkload: Workload | null;
  onActiveWorkloadChange: (workload: Workload | null) => void;
  onOpenCommand: () => void;
}

const filterTabs = [
  { id: "all", label: "All" },
  { id: "ok", label: "Running" },
  { id: "warn", label: "Degraded" },
  { id: "err", label: "Failed" },
  { id: "neutral", label: "Paused" },
] as const;

export function WorkbenchView({
  workloads,
  selectedIds,
  onSelectedChange,
  activeWorkload,
  onActiveWorkloadChange,
  onOpenCommand,
}: WorkbenchViewProps) {
  const { toast } = useToast();
  const [filter, setFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [view, setView] = useState("list");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [detailName, setDetailName] = useState("");
  const [detailReplicas, setDetailReplicas] = useState("1");
  const [detailEndpoint, setDetailEndpoint] = useState("");
  const [detailRuntime, setDetailRuntime] = useState("node");
  const [detailNotes, setDetailNotes] = useState("");
  const [detailAutoScale, setDetailAutoScale] = useState(true);
  const [detailAlerting, setDetailAlerting] = useState(true);
  const [nameError, setNameError] = useState<string | undefined>();
  const [replicasError, setReplicasError] = useState<string | undefined>();
  const [endpointError, setEndpointError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return workloads.filter((workload) => {
      const matchesFilter = filter === "all" || workload.status === filter;
      const matchesQuery =
        !needle ||
        [workload.name, workload.id, workload.service, workload.owner, workload.region]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      return matchesFilter && matchesQuery;
    });
  }, [workloads, filter, query]);

  const counts = useMemo(
    () => ({
      all: workloads.length,
      ok: workloads.filter((item) => item.status === "ok").length,
      warn: workloads.filter((item) => item.status === "warn").length,
      err: workloads.filter((item) => item.status === "err").length,
      neutral: workloads.filter((item) => item.status === "neutral").length,
    }),
    [workloads],
  );

  const openWorkload = (workload: Workload) => {
    setDetailName(workload.name);
    setDetailReplicas(String(workload.replicas));
    setDetailEndpoint(workload.endpoint);
    setDetailRuntime(
      workload.runtime.startsWith("Node")
        ? "node"
        : workload.runtime.startsWith("Rust")
          ? "rust"
          : "python",
    );
    setDetailNotes(workload.notes);
    setDetailAutoScale(workload.autoScale);
    setDetailAlerting(workload.alerting);
    setNameError(undefined);
    setReplicasError(undefined);
    setEndpointError(undefined);
    onActiveWorkloadChange(workload);
    setDrawerOpen(true);
  };

  const saveWorkload = () => {
    let valid = true;
    if (!detailName.trim()) {
      setNameError("A workload name is required.");
      valid = false;
    } else {
      setNameError(undefined);
    }
    const replicas = Number(detailReplicas);
    if (!Number.isInteger(replicas) || replicas < 1 || replicas > 64) {
      setReplicasError("Replicas must be a whole number between 1 and 64.");
      valid = false;
    } else {
      setReplicasError(undefined);
    }
    if (!/^https:\/\/.+/.test(detailEndpoint.trim())) {
      setEndpointError("Endpoint must be a valid https:// URL.");
      valid = false;
    } else {
      setEndpointError(undefined);
    }
    if (!valid || !activeWorkload) return;

    setSaving(true);
    window.setTimeout(() => {
      setSaving(false);
      setDrawerOpen(false);
      toast({
        title: "Workload saved",
        description: `${detailName} · ${activeWorkload.id} updated.`,
        tone: "ok",
      });
    }, 450);
  };

  const columns: DataListColumn<Workload>[] = [
    {
      id: "name",
      header: "Workload",
      render: (workload) => (
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium text-mg-ink">{workload.name}</span>
          <span className="hidden truncate font-mono text-[11px] tabular-nums text-mg-ink-3 lg:inline">
            {workload.service}
          </span>
        </span>
      ),
    },
    {
      id: "id",
      header: "ID",
      width: 92,
      render: (workload) => (
        <span className="font-mono text-[12px] tabular-nums text-mg-ink-2">{workload.id}</span>
      ),
    },
    {
      id: "status",
      header: "Status",
      width: 104,
      render: (workload) => <StatusDot tone={workload.status} label={workload.statusLabel} />,
    },
    {
      id: "region",
      header: "Region",
      width: 132,
      render: (workload) => (
        <span className="font-mono text-[12px] tabular-nums text-mg-ink-2">{workload.region}</span>
      ),
    },
    {
      id: "latency",
      header: "P95",
      width: 84,
      align: "right",
      render: (workload) => (
        <span className="font-mono text-[12px] tabular-nums text-mg-ink">
          {workload.latency > 0 ? `${workload.latency}ms` : "—"}
        </span>
      ),
    },
    {
      id: "owner",
      header: "Owner",
      width: 116,
      render: (workload) => (
        <span className="truncate text-[12px] text-mg-ink-2">{workload.owner}</span>
      ),
    },
    {
      id: "updated",
      header: "Updated",
      width: 92,
      align: "right",
      render: (workload) => (
        <span className="font-mono text-[12px] tabular-nums text-mg-ink-3">
          {workload.updated}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      width: 40,
      align: "center",
      stopRowClick: true,
      render: (workload) => (
        <DropdownMenu
          ariaLabel={`Actions for ${workload.name}`}
          items={[
            { id: "open", label: "Open details", icon: <ExternalLink size={14} strokeWidth={1.6} /> },
            { id: "copy", label: "Copy workload ID", icon: <Copy size={14} strokeWidth={1.6} /> },
            { id: "pause", label: "Pause workload", icon: <Pause size={14} strokeWidth={1.6} /> },
            {
              id: "delete",
              label: "Delete workload",
              icon: <Trash2 size={14} strokeWidth={1.6} />,
              danger: true,
              separatorBefore: true,
            },
          ]}
          onSelect={(id) => {
            if (id === "open") openWorkload(workload);
            if (id === "copy") {
              void navigator.clipboard?.writeText(workload.id);
              toast({ title: "Copied", description: workload.id, tone: "info" });
            }
            if (id === "pause") {
              toast({ title: "Workload paused", description: workload.name, tone: "warn" });
            }
            if (id === "delete") {
              toast({
                title: "Delete requires confirmation",
                description: "Use the detail drawer to confirm destructive changes.",
                tone: "err",
              });
            }
          }}
          trigger={
            <button
              type="button"
              aria-label={`Actions for ${workload.name}`}
              className="mg-transition flex size-7 items-center justify-center rounded-control text-mg-ink-3 hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus"
            >
              <Ellipsis size={15} strokeWidth={1.6} aria-hidden="true" />
            </button>
          }
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: "Coldline Ops" },
          { label: "Workbench", current: true },
        ]}
        actions={
          <>
            <Tooltip content="Open command palette" shortcut="⌘K">
              <Button variant="ghost" size="sm" onClick={onOpenCommand}>
                <SquareTerminal size={14} strokeWidth={1.6} aria-hidden="true" />
                <span className="hidden sm:inline">Commands</span>
                <Kbd className="hidden md:inline-flex">⌘K</Kbd>
              </Button>
            </Tooltip>
            <Button variant="ghost" size="icon-sm" aria-label="Notifications">
              <Bell size={15} strokeWidth={1.6} aria-hidden="true" />
            </Button>
            <Button variant="primary" size="sm">
              <Plus size={14} strokeWidth={1.8} aria-hidden="true" />
              New workload
            </Button>
          </>
        }
      />

      <InlineMetricsStrip
        items={[
          { label: "Active workloads", value: "128", icon: <Gauge size={14} strokeWidth={1.6} /> },
          { label: "P95 latency", value: "184", suffix: "ms" },
          { label: "Error rate", value: "0.42", suffix: "%" },
          { label: "Monthly spend", value: "¥12,480" },
          { label: "Queue depth", value: "24" },
          { label: "Uptime 30d", value: "99.98", suffix: "%" },
        ]}
      />

      <FilterBar
        filters={filterTabs.map((tab) => ({
          id: tab.id,
          label: tab.label,
          count: counts[tab.id],
        }))}
        activeFilter={filter}
        onFilterChange={setFilter}
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="Search workloads…"
        views={[
          { id: "list", label: "List view", icon: <List size={14} strokeWidth={1.6} /> },
          { id: "compact", label: "Compact view", icon: <Settings2 size={14} strokeWidth={1.6} /> },
        ]}
        activeView={view}
        onViewChange={setView}
      />

      <div className="flex h-8 shrink-0 items-center justify-between border-b border-mg-line px-4 text-[12px] text-mg-ink-3">
        <span className="flex items-center gap-2">
          <Search size={13} strokeWidth={1.6} aria-hidden="true" />
          <span>
            Showing <span className="font-mono tabular-nums text-mg-ink-2">{filtered.length}</span> of{" "}
            <span className="font-mono tabular-nums text-mg-ink-2">{workloads.length}</span> workloads
          </span>
        </span>
        <span className="hidden items-center gap-2 sm:flex">
          <Clock3 size={13} strokeWidth={1.6} aria-hidden="true" />
          <span>Synced 14:32</span>
        </span>
      </div>

      <DataList
        ariaLabel="Workloads"
        rows={filtered}
        columns={columns}
        getRowId={(workload) => workload.id}
        rowLabel={(workload) => workload.name}
        selectedIds={selectedIds}
        onSelectedChange={onSelectedChange}
        onRowClick={openWorkload}
        activeRowId={activeWorkload?.id}
        emptyState="No workloads match the current filters."
        batchActions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                toast({
                  title: "Export queued",
                  description: `${selectedIds.length} workloads will be exported as CSV.`,
                  tone: "info",
                })
              }
            >
              <Download size={14} strokeWidth={1.6} aria-hidden="true" />
              Export
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                toast({
                  title: "Paused",
                  description: `${selectedIds.length} workloads paused.`,
                  tone: "warn",
                });
                onSelectedChange([]);
              }}
            >
              <Pause size={14} strokeWidth={1.6} aria-hidden="true" />
              Pause
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() =>
                toast({
                  title: "Delete requires confirmation",
                  description: "Destructive actions are guarded by a Dialog.",
                  tone: "err",
                })
              }
            >
              <Trash2 size={14} strokeWidth={1.6} aria-hidden="true" />
              Delete
            </Button>
          </>
        }
      />

      {!drawerOpen && selectedIds.length === 0 ? (
        <button
          type="button"
          onClick={onOpenCommand}
          className="mg-transition fixed bottom-5 left-1/2 z-40 flex h-9 -translate-x-1/2 items-center gap-2.5 rounded-float border border-mg-line bg-mg-surface px-3 text-[13px] text-mg-ink-2 shadow-mg-pod hover:border-mg-line-strong hover:bg-mg-surface-subtle hover:text-mg-ink active:bg-mg-shell-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus focus-visible:ring-offset-2 focus-visible:ring-offset-mg-shell"
        >
          <SquareTerminal size={15} strokeWidth={1.6} aria-hidden="true" className="text-mg-ink-3" />
          <span>Search workloads or run a command…</span>
          <Kbd>⌘K</Kbd>
        </button>
      ) : null}

      <Drawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        entityId={activeWorkload ? `${activeWorkload.id} · ${activeWorkload.region}` : undefined}
        title={activeWorkload?.name ?? "Workload"}
        description="Production workload · Changes are logged to the audit trail."
        width={464}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm">
              <Trash2 size={14} strokeWidth={1.6} aria-hidden="true" />
              Delete
            </Button>
            <Button variant="primary" size="sm" loading={saving} onClick={saveWorkload}>
              Save changes
            </Button>
          </>
        }
      >
        {activeWorkload ? (
          <div className="space-y-5">
            <section>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-[12px] font-medium uppercase tracking-[0.05em] text-mg-ink-3">
                  Overview
                </h3>
                <Badge tone={activeWorkload.status}>{activeWorkload.statusLabel}</Badge>
              </div>
              <div className="space-y-0.5">
                <InlinePropertyRow
                  label="Workload ID"
                  value={activeWorkload.id}
                  editable={false}
                  mono
                />
                <InlinePropertyRow
                  label="Owner"
                  value={activeWorkload.owner}
                  onValueChange={(value) =>
                    toast({ title: "Owner updated", description: value, tone: "ok" })
                  }
                />
                <InlinePropertyRow
                  label="Service"
                  value={activeWorkload.service}
                  editable={false}
                  mono
                />
                <InlinePropertyRow
                  label="Region"
                  value={activeWorkload.region}
                  editable={false}
                  mono
                />
                <InlinePropertyRow
                  label="Notes"
                  value={activeWorkload.notes}
                  multiline
                  onValueChange={(value) =>
                    toast({ title: "Notes updated", description: value.slice(0, 48), tone: "ok" })
                  }
                />
              </div>
            </section>

            <section className="border-t border-mg-line pt-4">
              <h3 className="mb-3 text-[12px] font-medium uppercase tracking-[0.05em] text-mg-ink-3">
                Configuration
              </h3>
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="workload-name"
                    className="mb-1 block text-[12px] font-medium text-mg-ink-2"
                  >
                    Display name
                  </label>
                  <Input
                    id="workload-name"
                    value={detailName}
                    invalid={Boolean(nameError)}
                    error={nameError}
                    onChange={(event) => {
                      setDetailName(event.target.value);
                      if (nameError) setNameError(undefined);
                    }}
                    placeholder="e.g. Checkout API Gateway"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="workload-replicas"
                      className="mb-1 block text-[12px] font-medium text-mg-ink-2"
                    >
                      Replicas
                    </label>
                    <Input
                      id="workload-replicas"
                      value={detailReplicas}
                      mono
                      inputMode="numeric"
                      invalid={Boolean(replicasError)}
                      error={replicasError}
                      onChange={(event) => {
                        setDetailReplicas(event.target.value);
                        if (replicasError) setReplicasError(undefined);
                      }}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="workload-runtime"
                      className="mb-1 block text-[12px] font-medium text-mg-ink-2"
                    >
                      Runtime
                    </label>
                    <Combobox
                      id="workload-runtime"
                      value={detailRuntime}
                      onValueChange={setDetailRuntime}
                      options={[
                        { value: "node", label: "Node 24", description: "Bun runtime · 512MB" },
                        { value: "rust", label: "Rust · Axum", description: "Native binary · 256MB" },
                        { value: "python", label: "Python 3.14", description: "uv · 768MB" },
                        { value: "go", label: "Go 1.26", description: "Static binary · 192MB" },
                      ]}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="workload-endpoint"
                    className="mb-1 block text-[12px] font-medium text-mg-ink-2"
                  >
                    Public endpoint
                  </label>
                  <Input
                    id="workload-endpoint"
                    value={detailEndpoint}
                    mono
                    invalid={Boolean(endpointError)}
                    error={endpointError}
                    onChange={(event) => {
                      setDetailEndpoint(event.target.value);
                      if (endpointError) setEndpointError(undefined);
                    }}
                    placeholder="https://api.example.com/service"
                  />
                </div>

                <div>
                  <label
                    htmlFor="workload-tier"
                    className="mb-1 block text-[12px] font-medium text-mg-ink-2"
                  >
                    Environment
                  </label>
                  <Select id="workload-tier" defaultValue="production">
                    <option value="production">Production</option>
                    <option value="staging">Staging</option>
                    <option value="preview">Preview</option>
                  </Select>
                </div>

                <div>
                  <label
                    htmlFor="workload-notes"
                    className="mb-1 block text-[12px] font-medium text-mg-ink-2"
                  >
                    Change note
                  </label>
                  <Textarea
                    id="workload-notes"
                    value={detailNotes}
                    onChange={(event) => setDetailNotes(event.target.value)}
                    placeholder="Why is this change being made?"
                    rows={3}
                  />
                </div>

                <div className="flex items-start justify-between gap-4 rounded-control border border-mg-line bg-mg-surface-subtle px-3 py-2.5">
                  <Switch
                    label="Auto-scale"
                    description="Scale replicas between 2 and 24 based on p95."
                    checked={detailAutoScale}
                    onCheckedChange={setDetailAutoScale}
                  />
                  <Checkbox
                    label="Alerts"
                    checked={detailAlerting}
                    onCheckedChange={setDetailAlerting}
                    className="pt-0.5"
                  />
                </div>
              </div>
            </section>

            <section className="border-t border-mg-line pt-4">
              <h3 className="mb-2 text-[12px] font-medium uppercase tracking-[0.05em] text-mg-ink-3">
                Recent activity
              </h3>
              <div className="space-y-2 text-[12px] text-mg-ink-2">
                <div className="flex items-center gap-2">
                  <ArrowDownToLine size={14} strokeWidth={1.6} className="text-mg-ink-3" aria-hidden="true" />
                  <span className="flex-1">Rollout completed to 12 replicas</span>
                  <span className="font-mono tabular-nums text-mg-ink-3">14:02</span>
                </div>
                <div className="flex items-center gap-2">
                  <TriangleAlert size={14} strokeWidth={1.6} className="text-mg-warn" aria-hidden="true" />
                  <span className="flex-1">Latency alert resolved</span>
                  <span className="font-mono tabular-nums text-mg-ink-3">13:18</span>
                </div>
                <div className="flex items-center gap-2">
                  <CircleAlert size={14} strokeWidth={1.6} className="text-mg-ink-3" aria-hidden="true" />
                  <span className="flex-1">Configuration snapshot created</span>
                  <span className="font-mono tabular-nums text-mg-ink-3">11:40</span>
                </div>
              </div>
              <button
                type="button"
                className="mg-transition mt-3 inline-flex items-center gap-1 rounded-[4px] text-[12px] text-mg-ink-2 hover:text-mg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus"
              >
                Open audit log
                <ChevronRight size={13} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </section>
          </div>
        ) : null}
      </Drawer>
    </>
  );
}
