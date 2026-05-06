"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, Loader2, X, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  gqlFetch,
  sanityMutate,
  GET_ALL_COURSES,
  GET_ALL_MODULES,
  GET_CATEGORIES,
  GET_INSTRUCTORS,
  slugify,
} from "@/lib/graphql-queries";

type Ref = { _id: string; name?: string; title?: string };
type ModuleRef = { _id: string; title: string };
type Course = {
  _id: string;
  title: string;
  description?: string;
  price?: number;
  publicationStatus?: string;
  slug?: { current: string };
  instructor?: Ref;
  category?: Ref;
  modules?: ModuleRef[];
};

type CourseForm = {
  title: string;
  description: string;
  price: string;
  publicationStatus: string;
  categoryId: string;
  instructorId: string;
  moduleIds: string[];
};

const emptyForm: CourseForm = {
  title: "",
  description: "",
  price: "",
  publicationStatus: "draft",
  categoryId: "",
  instructorId: "",
  moduleIds: [],
};

const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
};

export function CoursesTab() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Ref[]>([]);
  const [instructors, setInstructors] = useState<Ref[]>([]);
  const [allModules, setAllModules] = useState<ModuleRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CourseForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [courseData, catData, instrData, modData] = await Promise.all([
        gqlFetch<{ allCourse: Course[] }>(GET_ALL_COURSES),
        gqlFetch<{ allCategory: Ref[] }>(GET_CATEGORIES),
        gqlFetch<{ allInstructor: Ref[] }>(GET_INSTRUCTORS),
        gqlFetch<{ allModule: ModuleRef[] }>(GET_ALL_MODULES),
      ]);
      setCourses(courseData.allCourse ?? []);
      setCategories(catData.allCategory ?? []);
      setInstructors(instrData.allInstructor ?? []);
      setAllModules(modData.allModule ?? []);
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

  function openEdit(course: Course) {
    setEditingId(course._id);
    setForm({
      title: course.title,
      description: course.description ?? "",
      price: course.price != null ? String(course.price) : "",
      publicationStatus: course.publicationStatus ?? "draft",
      categoryId: course.category?._id ?? "",
      instructorId: course.instructor?._id ?? "",
      moduleIds: course.modules?.map((m) => m._id) ?? [],
    });
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  function toggleModule(id: string) {
    setForm((f) => ({
      ...f,
      moduleIds: f.moduleIds.includes(id)
        ? f.moduleIds.filter((m) => m !== id)
        : [...f.moduleIds, id],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.categoryId) return;
    setSaving(true);
    try {
      const data: Record<string, unknown> = {
        title: form.title.trim(),
        publicationStatus: form.publicationStatus,
        category: { _type: "reference", _ref: form.categoryId },
        ...(form.description && { description: form.description }),
        ...(form.price && { price: parseFloat(form.price) }),
        ...(form.instructorId && {
          instructor: { _type: "reference", _ref: form.instructorId },
        }),
        modules: form.moduleIds.map((id) => ({
          _type: "reference",
          _ref: id,
          _key: id,
        })),
      };

      if (editingId) {
        await sanityMutate("update", "course", data, editingId);
      } else {
        data.slug = { _type: "slug", current: slugify(form.title) };
        await sanityMutate("create", "course", data);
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
      await sanityMutate("delete", "course", undefined, id);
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
        <p className="text-sm text-muted-foreground">{courses.length} course{courses.length !== 1 ? "s" : ""}</p>
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4 mr-1" />
          New Course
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
              <h3 className="font-semibold text-lg">{editingId ? "Edit Course" : "New Course"}</h3>
              <button onClick={closeForm} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="c-title">Title *</Label>
                <Input
                  id="c-title"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Course title"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="c-desc">Description</Label>
                <textarea
                  id="c-desc"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="What will students learn?"
                  rows={3}
                  className="border-input dark:bg-input/30 border w-full rounded-md px-3 py-2 text-sm bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="c-price">Price (USD)</Label>
                  <Input
                    id="c-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <Select
                    value={form.publicationStatus}
                    onValueChange={(v) => setForm((f) => ({ ...f, publicationStatus: v }))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(STATUS_LABELS).map(([val, label]) => (
                        <SelectItem key={val} value={val}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Category *</Label>
                <Select
                  value={form.categoryId}
                  onValueChange={(v) => setForm((f) => ({ ...f, categoryId: v }))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat._id} value={cat._id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {categories.length === 0 && (
                  <p className="text-xs text-muted-foreground">No categories found. Add one in Sanity Studio first.</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label>Instructor</Label>
                <Select
                  value={form.instructorId}
                  onValueChange={(v) => setForm((f) => ({ ...f, instructorId: v }))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select an instructor" />
                  </SelectTrigger>
                  <SelectContent>
                    {instructors.map((instr) => (
                      <SelectItem key={instr._id} value={instr._id}>{instr.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {allModules.length > 0 && (
                <div className="space-y-1.5">
                  <Label>Modules</Label>
                  <div className="border border-border rounded-md max-h-48 overflow-y-auto divide-y divide-border">
                    {allModules.map((mod) => (
                      <label
                        key={mod._id}
                        className="flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-muted/50 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={form.moduleIds.includes(mod._id)}
                          onChange={() => toggleModule(mod._id)}
                          className="rounded border-input"
                        />
                        <span>{mod.title}</span>
                      </label>
                    ))}
                  </div>
                  {form.moduleIds.length > 0 && (
                    <p className="text-xs text-muted-foreground">{form.moduleIds.length} module{form.moduleIds.length !== 1 ? "s" : ""} selected</p>
                  )}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={saving || !form.categoryId} className="flex-1">
                  {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingId ? "Save Changes" : "Create Course"}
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
      ) : courses.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>No courses yet.</p>
          <button onClick={openCreate} className="text-primary text-sm mt-1 hover:underline">Create your first course</button>
        </div>
      ) : (
        <div className="space-y-2">
          {courses.map((course) => (
            <div key={course._id} className="border border-border rounded-lg overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3">
                <button
                  onClick={() => setExpandedId(expandedId === course._id ? null : course._id)}
                  className="flex-1 flex items-center gap-2 text-left min-w-0"
                >
                  <span className="font-medium text-sm truncate">{course.title}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded shrink-0 ${
                    course.publicationStatus === "published"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      : course.publicationStatus === "archived"
                      ? "bg-muted text-muted-foreground"
                      : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                  }`}>
                    {STATUS_LABELS[course.publicationStatus ?? "draft"] ?? course.publicationStatus}
                  </span>
                  {course.price != null && (
                    <span className="text-xs text-muted-foreground shrink-0">${course.price}</span>
                  )}
                  {expandedId === course._id
                    ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 ml-auto" />
                    : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 ml-auto" />
                  }
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(course)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(course._id)}
                    disabled={deletingId === course._id}
                    className="text-destructive hover:text-destructive"
                  >
                    {deletingId === course._id
                      ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      : <Trash2 className="h-3.5 w-3.5" />
                    }
                  </Button>
                </div>
              </div>
              {expandedId === course._id && (
                <div className="border-t border-border px-4 py-3 bg-muted/30 text-sm space-y-1.5">
                  <p className="text-muted-foreground"><span className="font-medium text-foreground">ID:</span> {course._id}</p>
                  {course.slug && <p className="text-muted-foreground"><span className="font-medium text-foreground">Slug:</span> {course.slug.current}</p>}
                  {course.category && <p className="text-muted-foreground"><span className="font-medium text-foreground">Category:</span> {course.category.name}</p>}
                  {course.instructor && <p className="text-muted-foreground"><span className="font-medium text-foreground">Instructor:</span> {course.instructor.name}</p>}
                  {course.description && <p className="text-muted-foreground">{course.description}</p>}
                  {course.modules && course.modules.length > 0 && (
                    <div>
                      <p className="font-medium text-foreground mb-1">Modules ({course.modules.length}):</p>
                      <ul className="space-y-0.5">
                        {course.modules.map((m) => (
                          <li key={m._id} className="text-muted-foreground pl-2 border-l-2 border-border">{m.title}</li>
                        ))}
                      </ul>
                    </div>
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
