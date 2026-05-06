"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { CoursesTab } from "./CoursesTab";
import { ModulesTab } from "./ModulesTab";
import { LessonsTab } from "./LessonsTab";
import { BookOpen, Layers, PlayCircle, Info } from "lucide-react";

const TABS = [
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "modules", label: "Modules", icon: Layers },
  { id: "lessons", label: "Lessons", icon: PlayCircle },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function AdminStudio() {
  const [activeTab, setActiveTab] = useState<TabId>("courses");

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 p-4 bg-muted/40 border border-border rounded-lg text-sm text-muted-foreground">
        <Info className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
        <div>
          <p>
            <span className="font-medium text-foreground">GraphQL-powered studio.</span>{" "}
            Reads use the Sanity GraphQL API. Writes use the Sanity Mutation API via a server-side token.
          </p>
          <p className="mt-0.5">
            Workflow: create <strong>Lessons</strong> first → group into <strong>Modules</strong> → assemble <strong>Courses</strong>.
          </p>
        </div>
      </div>

      <div className="flex gap-1 border-b border-border">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors",
              activeTab === id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      <div>
        {activeTab === "courses" && <CoursesTab />}
        {activeTab === "modules" && <ModulesTab />}
        {activeTab === "lessons" && <LessonsTab />}
      </div>
    </div>
  );
}
