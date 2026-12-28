import {
  Activity,
  Boxes,
  CircleHelp,
  Command,
  FolderKanban,
  Gauge,
  LayoutGrid,
  ListChecks,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  SquareTerminal,
  Terminal,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  AppShell,
  CommandPod,
  IconRail,
  Sidebar,
  useToast,
  type CommandItem,
} from "../src";
import { ComponentsView } from "./ComponentsView";
import { initialWorkloads, type Workload } from "./data";
import { WorkbenchView } from "./WorkbenchView";

type Page = "workbench" | "components";

export function App() {
  const { toast } = useToast();
  const [page, setPage] = useState<Page>("workbench");
  const [workloads] = useState<Workload[]>(initialWorkloads);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeWorkload, setActiveWorkload] = useState<Workload | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);

  const commandItems = useMemo<CommandItem[]>(
    () => [
      {
        id: "nav-workbench",
        label: "Go to Workbench",
        group: "Navigation",
        description: "High-density workload list and metrics",
        icon: <LayoutGrid size={14} strokeWidth={1.6} />,
        shortcut: "G W",
        onSelect: () => setPage("workbench"),
      },
      {
        id: "nav-components",
        label: "Go to Component Lab",
        group: "Navigation",
        description: "Inspect every Tier 0–2 component",
        icon: <ListChecks size={14} strokeWidth={1.6} />,
        shortcut: "G C",
        onSelect: () => setPage("components"),
      },
      {
        id: "new-workload",
        label: "Create workload",
        group: "Actions",
        description: "Provision a new production service",
        icon: <Plus size={14} strokeWidth={1.6} />,
        shortcut: "N",
        onSelect: () =>
          toast({
            title: "Create workload",
            description: "The creation flow is available from the Workbench header.",
            tone: "info",
          }),
      },
      {
        id: "export-csv",
        label: "Export workloads as CSV",
        group: "Actions",
        description: "Download all visible workloads",
        icon: <Boxes size={14} strokeWidth={1.6} />,
        keywords: ["download", "csv", "export"],
        onSelect: () =>
          toast({
            title: "Export queued",
            description: `${workloads.length} workloads will be exported.`,
            tone: "info",
          }),
      },
      {
        id: "pause-selected",
        label: "Pause selected workloads",
        group: "Actions",
        description:
          selectedIds.length > 0
            ? `${selectedIds.length} selected`
            : "Select rows in the list first",
        icon: <SquareTerminal size={14} strokeWidth={1.6} />,
        disabled: selectedIds.length === 0,
        onSelect: () => {
          toast({
            title: "Workloads paused",
            description: `${selectedIds.length} workloads paused.`,
            tone: "warn",
          });
          setSelectedIds([]);
        },
      },
      {
        id: "open-telemetry",
        label: "Open Edge Telemetry",
        group: "Workloads",
        description: "WRK-2041 · Degraded · ap-southeast-1",
        icon: <Activity size={14} strokeWidth={1.6} />,
        keywords: ["telemetry", "WRK-2041"],
        onSelect: () => {
          const target = workloads.find((workload) => workload.id === "WRK-2041");
          if (target) {
            setPage("workbench");
            setActiveWorkload(target);
          }
        },
      },
      {
        id: "open-gateway",
        label: "Open Checkout API Gateway",
        group: "Workloads",
        description: "WRK-2048 · Running · us-east-1",
        icon: <Gauge size={14} strokeWidth={1.6} />,
        keywords: ["gateway", "checkout", "WRK-2048"],
        onSelect: () => {
          const target = workloads.find((workload) => workload.id === "WRK-2048");
          if (target) {
            setPage("workbench");
            setActiveWorkload(target);
          }
        },
      },
      {
        id: "settings",
        label: "Open settings",
        group: "System",
        description: "Workspace preferences and billing",
        icon: <Settings size={14} strokeWidth={1.6} />,
        onSelect: () =>
          toast({
            title: "Settings",
            description: "This is a demo action.",
            tone: "neutral",
          }),
      },
    ],
    [selectedIds, toast, workloads],
  );

  const railItems = [
    { id: "workbench", label: "Workbench", icon: <LayoutGrid size={16} strokeWidth={1.6} /> },
    { id: "activity", label: "Activity", icon: <Activity size={16} strokeWidth={1.6} /> },
    { id: "deployments", label: "Deployments", icon: <Boxes size={16} strokeWidth={1.6} /> },
  ];

  const railFooter = [
    { id: "help", label: "Help", icon: <CircleHelp size={16} strokeWidth={1.6} /> },
    { id: "settings", label: "Settings", icon: <Settings size={16} strokeWidth={1.6} /> },
  ];

  const groups = [
    {
      label: "Operations",
      items: [
        { id: "workbench", label: "Workbench", icon: <LayoutGrid size={14} strokeWidth={1.6} />, badge: "128" },
        { id: "components", label: "Component Lab", icon: <ListChecks size={14} strokeWidth={1.6} /> },
        { id: "deployments", label: "Deployments", icon: <Boxes size={14} strokeWidth={1.6} /> },
        { id: "activity", label: "Activity", icon: <Activity size={14} strokeWidth={1.6} /> },
      ],
    },
    {
      label: "Workspace",
      items: [
        { id: "projects", label: "Projects", icon: <FolderKanban size={14} strokeWidth={1.6} /> },
        { id: "access", label: "Access control", icon: <ShieldCheck size={14} strokeWidth={1.6} /> },
        { id: "terminal", label: "Terminal", icon: <Terminal size={14} strokeWidth={1.6} /> },
      ],
    },
  ];

  return (
    <>
      <AppShell
        rail={
          <IconRail
            brand="M"
            items={railItems}
            footer={railFooter}
            activeId={page}
            onSelect={(id) => {
              if (id === "workbench") setPage("workbench");
              if (id === "settings") {
                toast({ title: "Settings", description: "This is a demo action.", tone: "neutral" });
              }
            }}
          />
        }
        sidebar={
          <Sidebar
            className="hidden md:flex"
            title="Coldline Ops"
            groups={groups}
            activeId={page}
            onSelect={(id) => {
              if (id === "workbench") setPage("workbench");
              if (id === "components") setPage("components");
            }}
            footer={
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                className="mg-transition flex h-7 w-full items-center gap-2 rounded-control px-2 text-mg-sm text-mg-ink-2 hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus"
              >
                <Command size={14} strokeWidth={1.6} aria-hidden="true" />
                <span className="flex-1 text-left">Command pod</span>
                <span className="font-mono text-mg-xs tabular-nums text-mg-ink-muted">⌘K</span>
              </button>
            }
          />
        }
      >
        {page === "workbench" ? (
          <WorkbenchView
            workloads={workloads}
            selectedIds={selectedIds}
            onSelectedChange={setSelectedIds}
            activeWorkload={activeWorkload}
            onActiveWorkloadChange={setActiveWorkload}
            onOpenCommand={() => setCommandOpen(true)}
          />
        ) : (
          <ComponentsView />
        )}
      </AppShell>

      <CommandPod
        items={commandItems}
        open={commandOpen}
        onOpenChange={setCommandOpen}
        showLauncher={false}
        position="center"
      />

      <span className="sr-only">
        <Search size={14} strokeWidth={1.6} aria-hidden="true" />
      </span>
    </>
  );
}
