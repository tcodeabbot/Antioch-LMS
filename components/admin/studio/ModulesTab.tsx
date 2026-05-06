"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, Loader2, X, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  gqlFetch,
  sanityMutate,
  GET_ALL_MODULES,
  GET_ALL_LESSONS,
} from "@/lib/graphql-queries";

type LessonRef = { _id: string; title: string };
type Module = {
  _id: string;
  title: string;
  lessons?: LessonRef[];
};

type ModuleForm = {
  title: string;
  lessonIds: string[];
};

const emptyForm: ModuleForm = { title: "", lessonIds: [] };

export function ModulesTab() {
  const [modules, setModules] = useState<Module[]>([]);
  const [allLessons, setAllLessons] = useState<LessonRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ModuleForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [modData, lessonData] = await Promise.all([
        gqlFetch<{ allModule: Module[] }>(GET_ALL_MODULES),
        gqlFetch<{ allLesson: LessonRef[] }>(GET_ALL_LESSONS),
      ]);
      setModules(modData.allModule ?? []);
      setAllLessons(lessonData.allLesson ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(mod: Module) {
    setEditingId(mod._id);
    setForm({
      title: mod.title,
      lessonIds: mod.lessons?.map((l) => l._id) ?? [],
    });
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  function toggleLesson(id: string) {
    setForm((f) => ({
      ...f,
      lessonIds: f.lessonIds.includes(id)
        ? f.lessonIds.filter((l) => l !== id)
        : [...f.lessonIds, id],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const data: Record<string, unknown> = {
        title: form.title.trim(),
        lessons: form.lessonIds.map((id) => ({
          _type: "reference",
          _ref: id,
          _key: id,
        })),
      };

      if (editingId) {
        await sanityMutate("update", "module", data, editingId);
      } else {
        await sanityMutate("create", "module", data);
      }

      await fetchData();
      closeForm();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await sanityMutate("delete", "module", undefined, id);
      await fetchData();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{modules.length} module{modules.length !== 1 ? "s" : ""}</p>
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4 mr-1" />
          New Module
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-auto"><X className="h-3 w-3" /></button>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-background rounded-lg shadow-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h3 className="font-semibold text-lg">{editingId ? "Edit Module" : "New Module"}</h3>
              <button onClick={closeForm} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="m-title">Title *</Label>
                <Input
                  id="m-title"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Module title"
                  required
                />
              </div>

              {allLessons.length > 0 && (
                <div className="space-y-1.5">
                  <Label>Lessons</Label>
                  <div className="border border-border rounded-md max-h-48 overflow-y-auto divide-y divide-border">
                    {allLessons.map((lesson) => (
                      <label
                        key={lesson._id}
                        className="flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-muted/50 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={form.lessonIds.includes(lesson._id)}
                          onChange={() => toggleLesson(lesson._id)}
                          className="rounded border-input"
                        />
                        <span>{lesson.title}</span>
                      </label>
                    ))}
                  </div>
                  {form.lessonIds.length > 0 && (
                    <p className="text-xs text-muted-foreground">{form.lessonIds.length} lesson{form.lessonIds.length !== 1 ? "s" : ""} selected</p>
                  )}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={saving} className="flex-1">
                  {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingId ? "Save Changes" : "Create Module"}
                </Button>
                <Button type="button" variant="outline" onClick={closeForm} disabled={saving}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : modules.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>No modules yet.</p>
          <button onClick={openCreate} className="text-primary text-sm mt-1 hover:underline">Create your first module</button>
        </div>
      ) : (
        <div className="space-y-2">
          {modules.map((mod) => (
            <div key={mod._id} className="border border-border rounded-lg overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3">
                <button
                  onClick={() => setExpandedId(expandedId === mod._id ? null : mod._id)}
                  className="flex-1 flex items-center gap-2 text-left min-w-0"
                >
                  <span className="font-medium text-sm truncate">{mod.title}</span>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {mod.lessons?.length ?? 0} lesson{(mod.lessons?.length ?? 0) !== 1 ? "s" : ""}
                  </span>
                  {expandedId === mod._id
                    ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 ml-auto" />
                    : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 ml-auto" />
                  }
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(mod)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(mod._id)}
                    disabled={deletingId === mod._id}
                    className="text-destructive hover:text-destructive"
                  >
                    {deletingId === mod._id
                      ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      : <Trash2 className="h-3.5 w-3.5" />
                    }
                  </Button>
                </div>
              </div>
              {expandedId === mod._id && (
                <div className="border-t border-border px-4 py-3 bg-muted/30 text-sm">
                  <p className="text-muted-foreground mb-2"><span className="font-medium text-foreground">ID:</span> {mod._id}</p>
                  {mod.lessons && mod.lessons.length > 0 ? (
                    <ul className="space-y-1">
                      {mod.lessons.map((l) => (
                        <li key={l._id} className="text-muted-foreground pl-2 border-l-2 border-border">{l.title}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground italic">No lessons assigned</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
