"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, Loader2, X, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { gqlFetch, sanityMutate, GET_ALL_LESSONS, slugify } from "@/lib/graphql-queries";

type Lesson = {
  _id: string;
  title: string;
  description?: string;
  videoUrl?: string;
  loomUrl?: string;
  duration?: number;
};

type LessonForm = {
  title: string;
  description: string;
  videoUrl: string;
  loomUrl: string;
  duration: string;
};

const emptyForm: LessonForm = {
  title: "",
  description: "",
  videoUrl: "",
  loomUrl: "",
  duration: "",
};

export function LessonsTab() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<LessonForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchLessons = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await gqlFetch<{ allLesson: Lesson[] }>(GET_ALL_LESSONS);
      setLessons(data.allLesson ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load lessons");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLessons();
  }, [fetchLessons]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(lesson: Lesson) {
    setEditingId(lesson._id);
    setForm({
      title: lesson.title,
      description: lesson.description ?? "",
      videoUrl: lesson.videoUrl ?? "",
      loomUrl: lesson.loomUrl ?? "",
      duration: lesson.duration != null ? String(lesson.duration) : "",
    });
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const data: Record<string, unknown> = {
        title: form.title.trim(),
        ...(form.description && { description: form.description }),
        ...(form.videoUrl && { videoUrl: form.videoUrl }),
        ...(form.loomUrl && { loomUrl: form.loomUrl }),
        ...(form.duration && { duration: parseFloat(form.duration) }),
      };

      if (editingId) {
        await sanityMutate("update", "lesson", data, editingId);
      } else {
        data.slug = { _type: "slug", current: slugify(form.title) };
        await sanityMutate("create", "lesson", data);
      }

      await fetchLessons();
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
      await sanityMutate("delete", "lesson", undefined, id);
      await fetchLessons();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{lessons.length} lesson{lessons.length !== 1 ? "s" : ""}</p>
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4 mr-1" />
          New Lesson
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
              <h3 className="font-semibold text-lg">{editingId ? "Edit Lesson" : "New Lesson"}</h3>
              <button onClick={closeForm} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="l-title">Title *</Label>
                <Input
                  id="l-title"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Lesson title"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="l-desc">Description</Label>
                <textarea
                  id="l-desc"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Brief description of this lesson"
                  rows={3}
                  className="border-input dark:bg-input/30 border w-full rounded-md px-3 py-2 text-sm bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="l-video">Video URL</Label>
                <Input
                  id="l-video"
                  type="url"
                  value={form.videoUrl}
                  onChange={(e) => setForm((f) => ({ ...f, videoUrl: e.target.value }))}
                  placeholder="https://youtube.com/..."
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="l-loom">Loom Share URL</Label>
                <Input
                  id="l-loom"
                  type="url"
                  value={form.loomUrl}
                  onChange={(e) => setForm((f) => ({ ...f, loomUrl: e.target.value }))}
                  placeholder="https://www.loom.com/share/..."
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="l-duration">Duration (minutes)</Label>
                <Input
                  id="l-duration"
                  type="number"
                  min="0"
                  value={form.duration}
                  onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))}
                  placeholder="15"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={saving} className="flex-1">
                  {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingId ? "Save Changes" : "Create Lesson"}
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
      ) : lessons.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>No lessons yet.</p>
          <button onClick={openCreate} className="text-primary text-sm mt-1 hover:underline">Create your first lesson</button>
        </div>
      ) : (
        <div className="space-y-2">
          {lessons.map((lesson) => (
            <div key={lesson._id} className="border border-border rounded-lg overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3">
                <button
                  onClick={() => setExpandedId(expandedId === lesson._id ? null : lesson._id)}
                  className="flex-1 flex items-center gap-2 text-left min-w-0"
                >
                  <span className="font-medium text-sm truncate">{lesson.title}</span>
                  {lesson.duration && (
                    <span className="text-xs text-muted-foreground shrink-0">{lesson.duration}m</span>
                  )}
                  {expandedId === lesson._id
                    ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 ml-auto" />
                    : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 ml-auto" />
                  }
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(lesson)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(lesson._id)}
                    disabled={deletingId === lesson._id}
                    className="text-destructive hover:text-destructive"
                  >
                    {deletingId === lesson._id
                      ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      : <Trash2 className="h-3.5 w-3.5" />
                    }
                  </Button>
                </div>
              </div>
              {expandedId === lesson._id && (
                <div className="border-t border-border px-4 py-3 bg-muted/30 space-y-1 text-sm text-muted-foreground">
                  <p><span className="font-medium text-foreground">ID:</span> {lesson._id}</p>
                  {lesson.description && <p>{lesson.description}</p>}
                  {lesson.videoUrl && <p><span className="font-medium text-foreground">Video:</span> {lesson.videoUrl}</p>}
                  {lesson.loomUrl && <p><span className="font-medium text-foreground">Loom:</span> {lesson.loomUrl}</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
