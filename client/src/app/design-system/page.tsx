
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { SectionHeading } from "@/components/ui/section-heading";
import { Select } from "@/components/ui/select";
import {
  Skeleton,
  DashboardSkeleton,
  TableSkeleton,
  FormSkeleton,
} from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Reveal,
  RevealGroup,
  RevealItem,
} from "@/components/ui/reveal";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ErrorState } from "@/components/ui/error-state";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { MagneticButton } from "@/components/ui/magnetic-button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Explicit literal types prevent TypeScript from widening
// the variant values to a generic string.
const buttonVariants = [
  { label: "primary", variant: "default" },
  { label: "secondary", variant: "outline" },
  { label: "outline", variant: "outline" },
  { label: "ghost", variant: "ghost" },
  { label: "lime", variant: "default" },
  { label: "destructive", variant: "destructive" },
] as const;

export default function DesignSystemPage() {
  if (process.env.NODE_ENV !== "development") {
    return (
      <main className="grid min-h-[60vh] place-items-center">
        <p className="text-muted-foreground">Not found</p>
      </main>
    );
  }

  const statuses = [
    "REQUESTED",
    "APPROVED",
    "REJECTED",
    "SCHEDULED",
    "COLLECTED",
    "AWAITING_PAYMENT",
    "NO_PAYMENT_DUE",
    "PAID",
    "COMPLETED",
    "CANCELLED",
    "UNPAID",
    "PENDING",
    "FAILED",
  ];

  return (
    <main className="bg-sand-50 py-12 dark:bg-background">
      <Container className="space-y-12">
        <SectionHeading
          eyebrow="Internal QA · Phase 0"
          title="EcoCollect design"
          highlight="system"
          subtitle="Tokens, primitives and interaction patterns for the product."
        />

        {/* Brand Palette */}
        <section className="space-y-4">
          <h2 className="font-display text-h3">
            Brand palette
          </h2>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {[
              { n: "Forest 950", c: "bg-forest-950" },
              { n: "Forest 900", c: "bg-forest-900" },
              { n: "Forest 700", c: "bg-forest-700" },
              { n: "Emerald 600", c: "bg-emerald-600" },
              { n: "Mint 100", c: "bg-mint-100" },
              { n: "Lime 400", c: "bg-lime-400" },
              { n: "Sand 50", c: "bg-sand-50" },
            ].map((x) => (
              <div
                key={x.n}
                className="overflow-hidden rounded-xl border"
              >
                <div className={`h-16 ${x.c}`} />

                <p className="bg-white p-2 text-xs font-medium dark:bg-forest-900">
                  {x.n}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section className="space-y-4">
          <h2 className="font-display text-h3">
            Typography
          </h2>

          <p className="font-display text-display-xl">
            Waste less. Live more.
          </p>

          <p className="text-body-lg">
            Body large · Designed for clarity, confidence and a lighter
            footprint.
          </p>

          <p className="font-mono text-sm">
            JetBrains Mono · ECO-00142
          </p>
        </section>

        {/* Buttons & Badges */}
        <section className="space-y-4">
          <h2 className="font-display text-h3">
            Buttons & badges
          </h2>

          <div className="flex flex-wrap gap-3">
            {buttonVariants.map(({ label, variant }) => (
              <Button key={label} variant={variant}>
                {label}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {["success", "warning", "danger", "info", "outline"].map(
              (v) => (
                <Badge key={v} variant={v as "success"}>
                  {v}
                </Badge>
              )
            )}
          </div>
        </section>

        {/* Form Controls */}
        <section className="space-y-4">
          <h2 className="font-display text-h3">
            Form controls
          </h2>

          <div className="grid gap-4 md:grid-cols-3">
            <Input placeholder="Your email address" />

            <Select defaultValue="">
              <option value="" disabled>
                Select an area
              </option>
              <option>Example option</option>
            </Select>

            <Textarea placeholder="Additional instructions" />
          </div>
        </section>

        {/* Request & Payment Statuses */}
        <section className="space-y-4">
          <h2 className="font-display text-h3">
            Request & payment statuses
          </h2>

          <div className="flex flex-wrap gap-2">
            {statuses.map((s) => (
              <StatusBadge key={s} status={s} />
            ))}
          </div>
        </section>

        {/* Cards, Loading & Empty State */}
        <section className="space-y-4">
          <h2 className="font-display text-h3">
            Cards, loading & empty state
          </h2>

          <div className="grid gap-4 md:grid-cols-3">
            <Card hover>
              <CardTitle>Collection impact</CardTitle>

              <CardDescription>
                Small actions, measurable change.
              </CardDescription>

              <CardContent>
                <p className="font-display text-h2">
                  <AnimatedCounter value={1284} suffix=" kg" />
                </p>
              </CardContent>
            </Card>

            <div className="space-y-2">
              <Skeleton className="h-40" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>

            <EmptyState
              title="Nothing here yet"
              description="New activity will appear here."
            />
          </div>
        </section>

        {/* Skeleton Variants */}
        <section className="space-y-4">
          <h2 className="font-display text-h3">
            Skeleton variants
          </h2>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border bg-white p-2 dark:bg-[hsl(var(--surface))]">
              <TableSkeleton />
            </div>

            <div className="overflow-hidden rounded-2xl border bg-white p-2 dark:bg-[hsl(var(--surface))]">
              <FormSkeleton />
            </div>
          </div>

          <DashboardSkeleton />
        </section>

        {/* Theme */}
        <section className="space-y-4">
          <h2 className="font-display text-h3">
            Theme
          </h2>

          <ThemeToggle />
        </section>

        {/* Error State */}
        <section className="space-y-4">
          <h2 className="font-display text-h3">
            Error state
          </h2>

          <ErrorState
            title="Preview error state"
            description="A retry action can be wired to an existing fetch callback."
            onRetry={() => undefined}
          />
        </section>

        {/* Interactions */}
        <section className="space-y-4">
          <h2 className="font-display text-h3">
            Interactions
          </h2>

          <div className="flex flex-wrap gap-3">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">
                  Open dialog
                </Button>
              </DialogTrigger>

              <DialogContent>
                <DialogTitle className="font-display text-h3">
                  A focused dialog
                </DialogTitle>

                <DialogDescription className="mt-2">
                  Accessible, keyboard-dismissible and responsive.
                </DialogDescription>
              </DialogContent>
            </Dialog>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  Dropdown menu
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent>
                <DropdownMenuItem>
                  Profile
                </DropdownMenuItem>

                <DropdownMenuItem>
                  Settings
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost">
                    Hover or focus
                  </Button>
                </TooltipTrigger>

                <TooltipContent>
                  Helpful contextual detail
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <MagneticButton className="rounded-full bg-lime-400 px-5 py-3 text-sm font-semibold text-forest-950">
              Magnetic interaction
            </MagneticButton>
          </div>

          <Tabs defaultValue="one">
            <TabsList>
              <TabsTrigger value="one">
                Overview
              </TabsTrigger>

              <TabsTrigger value="two">
                Details
              </TabsTrigger>
            </TabsList>

            <TabsContent value="one">
              A compact tab panel.
            </TabsContent>

            <TabsContent value="two">
              Another tab panel.
            </TabsContent>
          </Tabs>

          <Accordion type="single" collapsible>
            <AccordionItem value="item">
              <AccordionTrigger>
                Accordion example
              </AccordionTrigger>

              <AccordionContent>
                Content is revealed with accessible keyboard interaction.
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <RevealGroup className="grid gap-3 sm:grid-cols-3">
            <RevealItem>
              <p className="rounded-xl bg-mint-100 p-5 text-forest-950">
                Staggered reveal 01
              </p>
            </RevealItem>

            <RevealItem>
              <p className="rounded-xl bg-mint-100 p-5 text-forest-950">
                Staggered reveal 02
              </p>
            </RevealItem>

            <RevealItem>
              <p className="rounded-xl bg-mint-100 p-5 text-forest-950">
                Staggered reveal 03
              </p>
            </RevealItem>
          </RevealGroup>

          <Reveal>
            <p className="rounded-xl bg-mint-100 p-5 text-forest-950">
              Reveal component · animates when entering the viewport.
            </p>
          </Reveal>
        </section>
      </Container>
    </main>
  );
}
