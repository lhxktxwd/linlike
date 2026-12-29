import {
  Bell,
  ChevronDown,
  CircleHelp,
  Copy,
  Download,
  Eye,
  Filter,
  Info,
  Pencil,
  Plus,
  Search,
  Settings,
  Share2,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { useState } from "react";
import {
  Badge,
  Button,
  Checkbox,
  Combobox,
  Dialog,
  DropdownMenu,
  InlineMetricsStrip,
  Input,
  Kbd,
  PageHeader,
  Popover,
  Select,
  StatusDot,
  Switch,
  Textarea,
  Toast,
  Tooltip,
  useToast,
} from "../src";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-b border-mg-line px-5 py-5 last:border-b-0">
      <div className="mb-3">
        <h2 className="text-mg-base font-semibold text-mg-ink">{title}</h2>
        {description ? (
          <p className="mt-0.5 text-mg-sm leading-4 text-mg-ink-muted">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function ComponentsView() {
  const { toast } = useToast();
  const [invalidName, setInvalidName] = useState("");
  const [invalidEmail, setInvalidEmail] = useState("not-an-email");
  const [emailTouched, setEmailTouched] = useState(true);
  const [runtime, setRuntime] = useState("node");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [checked, setChecked] = useState(true);
  const [switched, setSwitched] = useState(false);
  const [selected, setSelected] = useState("all");

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: "Mist Graphite" },
          { label: "Component Lab", current: true },
        ]}
        actions={
          <>
            <Badge tone="ok">v0.1.0</Badge>
            <Button variant="primary" size="sm">
              <Plus size={14} strokeWidth={1.8} aria-hidden="true" />
              Primary action
            </Button>
          </>
        }
      />
      <div className="mg-scrollbar min-h-0 flex-1 overflow-y-auto">
        <InlineMetricsStrip
          items={[
            { label: "Tier 0 atoms", value: "11" },
            { label: "Tier 1 shell", value: "6" },
            { label: "Tier 2 overlays", value: "6" },
            { label: "Control height", value: "30", suffix: "px" },
            { label: "Row height", value: "38", suffix: "px" },
            { label: "Primary", value: "#111318" },
          ]}
        />

        <Section
          title="Button"
          description="Graphite-black primary, white secondary, ghost, and restrained danger. 28px (sm) / 30px (md)."
        >
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary">
              <Plus size={14} strokeWidth={1.8} aria-hidden="true" />
              Primary
            </Button>
            <Button variant="secondary">
              <Download size={14} strokeWidth={1.6} aria-hidden="true" />
              Secondary
            </Button>
            <Button variant="ghost">
              <Share2 size={14} strokeWidth={1.6} aria-hidden="true" />
              Ghost
            </Button>
            <Button variant="danger">
              <Trash2 size={14} strokeWidth={1.6} aria-hidden="true" />
              Danger
            </Button>
            <Button variant="primary" size="sm">
              Small
            </Button>
            <Button variant="primary" disabled>
              Disabled
            </Button>
            <Button variant="secondary" loading>
              Saving
            </Button>
            <Tooltip content="Search records" shortcut="⌘K">
              <Button variant="secondary" size="icon" aria-label="Search">
                <Search size={15} strokeWidth={1.6} aria-hidden="true" />
              </Button>
            </Tooltip>
          </div>
        </Section>

        <Section
          title="Input · Textarea · Select · Combobox"
          description="30px controls, 6px radius, inline 12px validation text, and mono tabular numerals."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="lab-name" className="mb-1 block text-mg-sm font-medium text-mg-ink-2">
                Invalid input
              </label>
              <Input
                id="lab-name"
                value={invalidName}
                invalid
                error="Workspace name is required."
                placeholder="e.g. coldline-prod"
                onChange={(event) => setInvalidName(event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="lab-email" className="mb-1 block text-mg-sm font-medium text-mg-ink-2">
                Live validation
              </label>
              <Input
                id="lab-email"
                value={invalidEmail}
                invalid={emailTouched && !invalidEmail.includes("@")}
                error={
                  emailTouched && !invalidEmail.includes("@")
                    ? "Enter a valid email address."
                    : undefined
                }
                hint="Used for incident notifications."
                onChange={(event) => {
                  setEmailTouched(true);
                  setInvalidEmail(event.target.value);
                }}
              />
            </div>
            <div>
              <label htmlFor="lab-select" className="mb-1 block text-mg-sm font-medium text-mg-ink-2">
                Select
              </label>
              <Select id="lab-select" defaultValue="production">
                <option value="production">Production</option>
                <option value="staging">Staging</option>
                <option value="preview">Preview</option>
              </Select>
            </div>
            <div>
              <label htmlFor="lab-runtime" className="mb-1 block text-mg-sm font-medium text-mg-ink-2">
                Combobox (searchable)
              </label>
              <Combobox
                id="lab-runtime"
                aria-label="Runtime"
                value={runtime}
                onValueChange={setRuntime}
                options={[
                  { value: "node", label: "Node 24", description: "Bun · 512MB" },
                  { value: "rust", label: "Rust · Axum", description: "Native · 256MB" },
                  { value: "python", label: "Python 3.14", description: "uv · 768MB" },
                  { value: "go", label: "Go 1.26", description: "Static · 192MB" },
                ]}
              />
            </div>
            <div>
              <label htmlFor="lab-textarea" className="mb-1 block text-mg-sm font-medium text-mg-ink-2">
                Textarea
              </label>
              <Textarea
                id="lab-textarea"
                placeholder="Add a change note…"
                hint="Markdown is supported."
                rows={2}
              />
            </div>
            <div>
              <label htmlFor="lab-disabled" className="mb-1 block text-mg-sm font-medium text-mg-ink-2">
                Disabled / mono
              </label>
              <Input
                id="lab-disabled"
                disabled
                mono
                defaultValue="WRK-2048"
                leading={<Filter size={14} strokeWidth={1.6} aria-hidden="true" />}
              />
            </div>
          </div>
        </Section>

        <Section
          title="Checkbox · Switch · StatusDot · Badge · Kbd"
          description="Semantic color appears only as 6px dots, 14px icons, or validation states."
        >
          <div className="flex flex-wrap items-start gap-x-8 gap-y-4">
            <div className="flex flex-col gap-2">
              <Checkbox
                label="Enable audit trail"
                description="Every mutation is recorded."
                checked={checked}
                onCheckedChange={setChecked}
              />
              <Checkbox label="Indeterminate" indeterminate />
              <Checkbox label="Disabled" disabled />
              <Checkbox label="Invalid" invalid error="Required to continue." />
            </div>
            <div className="flex flex-col gap-2">
              <Switch
                label="Auto-scale"
                description="Scale between 2 and 24 replicas."
                checked={switched}
                onCheckedChange={setSwitched}
              />
              <Switch label="Disabled" disabled />
              <Switch label="Invalid" invalid error="Cannot change while deploying." />
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-4">
                <StatusDot tone="ok" label="Running" />
                <StatusDot tone="warn" label="Degraded" />
                <StatusDot tone="info" label="Syncing" />
                <StatusDot tone="err" label="Failed" />
                <StatusDot tone="neutral" label="Paused" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="ok">Healthy</Badge>
                <Badge tone="warn">Degraded</Badge>
                <Badge tone="err">Failed</Badge>
                <Badge tone="neutral">Paused</Badge>
                <Badge variant="plain" tone="info">Plain</Badge>
              </div>
              <div className="flex items-center gap-2">
                <Kbd>⌘</Kbd>
                <Kbd>K</Kbd>
                <span className="text-mg-sm text-mg-ink-muted">Shortcut keycaps</span>
              </div>
            </div>
          </div>
        </Section>

        <Section
          title="Popover · DropdownMenu · Dialog · Toast"
          description="Floating layers use the pod shadow; Dialog is reserved for confirmation."
        >
          <div className="flex flex-wrap items-center gap-2">
            <Popover
              ariaLabel="Workspace info"
              trigger={
                <Button variant="secondary">
                  <Info size={14} strokeWidth={1.6} aria-hidden="true" />
                  Popover
                </Button>
              }
            >
              <div className="w-[260px] p-1">
                <p className="text-mg-base font-medium text-mg-ink">Workspace quota</p>
                <p className="mt-1 text-mg-sm leading-4 text-mg-ink-muted">
                  128 of 200 workloads in use. Quotas reset on the first of the month.
                </p>
                <div className="mt-2 flex items-center justify-between rounded-control bg-mg-surface-subtle px-2 py-1.5">
                  <span className="text-mg-sm text-mg-ink-2">Usage</span>
                  <span className="font-mono text-mg-sm tabular-nums text-mg-ink">64%</span>
                </div>
              </div>
            </Popover>

            <DropdownMenu
              ariaLabel="More actions"
              items={[
                { id: "edit", label: "Edit workspace", icon: <Pencil size={14} strokeWidth={1.6} />, shortcut: "E" },
                { id: "duplicate", label: "Duplicate", icon: <Copy size={14} strokeWidth={1.6} /> },
                { id: "preview", label: "Preview", icon: <Eye size={14} strokeWidth={1.6} /> },
                { id: "delete", label: "Delete workspace", icon: <Trash2 size={14} strokeWidth={1.6} />, danger: true, separatorBefore: true },
              ]}
              onSelect={(id) =>
                toast({
                  title: "Menu action",
                  description: `Selected “${id}”.`,
                  tone: id === "delete" ? "err" : "info",
                })
              }
              trigger={
                <Button variant="secondary">
                  Dropdown
                  <ChevronDown size={14} strokeWidth={1.6} aria-hidden="true" />
                </Button>
              }
            />

            <Button variant="danger" onClick={() => setDialogOpen(true)}>
              <Trash2 size={14} strokeWidth={1.6} aria-hidden="true" />
              Open Dialog
            </Button>

            <Button
              variant="secondary"
              onClick={() =>
                toast({
                  title: "Changes saved",
                  description: "Workload configuration is up to date.",
                  tone: "ok",
                })
              }
            >
              <Bell size={14} strokeWidth={1.6} aria-hidden="true" />
              Trigger Toast
            </Button>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <Toast
              title="Deployment complete"
              description="12 replicas are healthy."
              tone="ok"
              duration={0}
              showClose={false}
            />
            <Toast
              title="Latency above threshold"
              description="P95 is 412ms in ap-southeast-1."
              tone="warn"
              duration={0}
              showClose={false}
            />
            <Toast
              title="Sync failed"
              description="Retry the partner feed."
              tone="err"
              duration={0}
              showClose={false}
            />
          </div>
        </Section>

        <Section
          title="Segmented pills · Inline property rows"
          description="Pill filters are 9999px; inline properties reveal edit affordance on hover."
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {["all", "running", "degraded", "failed"].map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={selected === item}
                onClick={() => setSelected(item)}
                className={
                  selected === item
                    ? "mg-transition h-6 rounded-pill border border-mg-primary bg-mg-primary px-2.5 text-mg-sm font-medium capitalize text-mg-primary-fg hover:bg-mg-primary-hover"
                    : "mg-transition h-6 rounded-pill border border-mg-line-default bg-mg-surface px-2.5 text-mg-sm capitalize text-mg-ink-2 hover:border-mg-line-strong hover:bg-mg-surface-subtle hover:text-mg-ink"
                }
              >
                {item}
              </button>
            ))}
          </div>
          <div className="mt-4 max-w-[520px]">
            <div className="grid grid-cols-[96px_1fr] gap-3 border-b border-mg-line py-2 text-mg-base">
              <span className="text-mg-sm text-mg-ink-muted">Workload ID</span>
              <span className="font-mono text-mg-sm tabular-nums text-mg-ink">WRK-2048</span>
            </div>
            <div className="grid grid-cols-[96px_1fr] gap-3 border-b border-mg-line py-2 text-mg-base">
              <span className="text-mg-sm text-mg-ink-muted">Region</span>
              <span className="font-mono text-mg-sm tabular-nums text-mg-ink">us-east-1</span>
            </div>
            <div className="grid grid-cols-[96px_1fr] gap-3 py-2 text-mg-base">
              <span className="text-mg-sm text-mg-ink-muted">Updated</span>
              <span className="font-mono text-mg-sm tabular-nums text-mg-ink">14:32:08</span>
            </div>
          </div>
        </Section>

        <Section
          title="Iconography"
          description="lucide-react at 14–16px with strokeWidth 1.6."
        >
          <div className="flex flex-wrap items-center gap-4 text-mg-ink-2">
            {[
              <Search key="search" size={16} strokeWidth={1.6} />,
              <Filter key="filter" size={16} strokeWidth={1.6} />,
              <Settings key="settings" size={16} strokeWidth={1.6} />,
              <User key="user" size={16} strokeWidth={1.6} />,
              <Sparkles key="sparkles" size={16} strokeWidth={1.6} />,
              <CircleHelp key="help" size={16} strokeWidth={1.6} />,
              <Bell key="bell" size={16} strokeWidth={1.6} />,
            ]}
          </div>
        </Section>
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Delete workspace?"
        description="This permanently removes 128 workloads, their audit history, and all associated API keys. This action cannot be undone."
        tone="danger"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                setDialogOpen(false);
                toast({
                  title: "Workspace deleted",
                  description: "coldline-prod was removed.",
                  tone: "err",
                });
              }}
            >
              Delete workspace
            </Button>
          </>
        }
      />
    </>
  );
}
