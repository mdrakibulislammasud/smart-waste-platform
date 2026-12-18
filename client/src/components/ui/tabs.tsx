"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";
export const Tabs = TabsPrimitive.Root;
export function TabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) { return <TabsPrimitive.List className={cn("inline-flex h-11 items-center gap-1 rounded-full bg-muted p-1", className)} {...props} />; }
export function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) { return <TabsPrimitive.Trigger className={cn("rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition data-[state=active]:bg-white data-[state=active]:text-forest-950 data-[state=active]:shadow-sm dark:data-[state=active]:bg-forest-900 dark:data-[state=active]:text-white", className)} {...props} />; }
export function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) { return <TabsPrimitive.Content className={cn("mt-4 focus-visible:outline-none", className)} {...props} />; }
