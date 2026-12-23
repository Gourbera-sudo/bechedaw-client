"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  FolderPlus,
  ImagePlus,
  Pencil,
  Plus,
  Power,
  Save,
  Tags,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { SafeImage } from "@/components/safe-image";
import { EmptyState, ErrorState, PageHeader } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApi } from "@/hooks/use-api";
import { apiFetch, errorMessage, formatDate } from "@/lib/api";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAX_UPLOAD_BYTES = 1.5 * 1024 * 1024;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read image"));
    };
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.readAsDataURL(file);
  });
}

function CategoryForm({
  editing,
  onCancel,
  onSaved,
}: {
  editing: Category | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(editing?.name ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [image, setImage] = useState(editing?.image ?? "");
  const [isActive, setIsActive] = useState(editing?.isActive ?? true);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDataImage = image.startsWith("data:image/");
  const preview =
    isDataImage || /^https?:\/\//i.test(image) ? image : null;

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("Image is too large", {
        description: "Please upload a JPG, PNG or WebP under 1.5 MB.",
      });
      return;
    }
    setUploading(true);
    try {
      setImage(await readFileAsDataUrl(file));
      toast.success("Category image attached");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError("Please enter a category name (at least 2 characters).");
      return;
    }
    if (description.trim().length < 5) {
      setError("Please add a short description (at least 5 characters).");
      return;
    }
    if (image.trim().length === 0) {
      setError("Please add a cover image using a link or upload.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ success: boolean; message?: string }>(
        editing
          ? `/api/admin/categories/${editing.id}`
          : "/api/admin/categories",
        {
          method: editing ? "PATCH" : "POST",
          auth: true,
          body: {
            name: name.trim(),
            description: description.trim(),
            image: image.trim(),
            isActive,
          },
        },
      );
      toast.success(
        res.message ??
          (editing ? "Category updated successfully" : "Category created successfully"),
      );
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-3xl border border-primary/25 bg-card p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary">
            {editing ? <Pencil className="size-4.5" /> : <FolderPlus className="size-4.5" />}
          </span>
          <div>
            <h2 className="font-heading text-lg font-semibold tracking-tight">
              {editing ? `Edit “${editing.name}”` : "New category"}
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Categories appear on the homepage, browse filters and seller listing forms.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onCancel}
          aria-label="Close category form"
          className="rounded-full"
        >
          <X className="size-4" />
        </Button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm font-medium text-destructive"
        >
          {error}
        </div>
      )}

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="category-name">Name</Label>
            <Input
              id="category-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Musical Instruments"
              maxLength={60}
              className="h-11 rounded-xl bg-background"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category-description">Description</Label>
            <Textarea
              id="category-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Short line that helps buyers know what belongs in this category."
              rows={3}
              maxLength={500}
              className="rounded-xl bg-background"
            />
            <p className="text-xs text-muted-foreground">
              {description.trim().length}/5 characters minimum
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="category-image">Cover image URL</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="category-image"
                value={isDataImage ? "" : image}
                onChange={(event) => setImage(event.target.value)}
                placeholder={
                  isDataImage
                    ? "Uploaded image attached — remove it to paste a link instead"
                    : "https://… direct image link"
                }
                disabled={isDataImage}
                className="h-11 flex-1 rounded-xl bg-background"
              />
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  void onFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
              <Button
                type="button"
                variant="outline"
                disabled={uploading}
                className="h-11 shrink-0 rounded-xl px-4"
                onClick={() => fileRef.current?.click()}
              >
                <Upload className="size-4" />
                {uploading ? "Reading…" : "Upload"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Upload a JPG, PNG or WebP under 1.5 MB, or paste an https image link.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Preview
          </p>
          <div className="relative h-36 overflow-hidden rounded-2xl border border-border/80 bg-secondary">
            <SafeImage src={preview} alt={name || "Category preview"} />
            {preview && (
              <button
                type="button"
                onClick={() => setImage("")}
                aria-label="Remove category image"
                className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-colors hover:bg-destructive hover:text-white"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border/80 bg-background/70 px-3.5 py-3">
            <span>
              <span className="block text-sm font-medium">Active</span>
              <span className="block text-xs text-muted-foreground">
                {isActive
                  ? "Visible to buyers and sellers"
                  : "Hidden from the storefront"}
              </span>
            </span>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
              className="size-4 accent-primary"
            />
          </label>
        </div>
      </div>

      <div className="mt-5 flex flex-col-reverse gap-2 border-t border-border/70 pt-5 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="ghost"
          className="h-11 rounded-full px-5"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={submitting || uploading}
          className="h-11 rounded-full px-6 font-semibold"
        >
          <Save className="size-4" />
          {submitting
            ? "Saving…"
            : editing
              ? "Save changes"
              : "Create category"}
        </Button>
      </div>
    </form>
  );
}

export default function AdminCategoriesPage() {
  const {
    data: categories,
    loading,
    error,
    reload,
  } = useApi<Category[]>("/api/admin/categories", [], true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setEditorOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setEditorOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setEditing(null);
  };

  const handleSaved = () => {
    closeEditor();
    reload();
  };

  const toggleActive = async (category: Category) => {
    setBusyId(category.id);
    try {
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/api/admin/categories/${category.id}`,
        {
          method: "PATCH",
          auth: true,
          body: { isActive: !category.isActive },
        },
      );
      toast.success(
        res.message ??
          (category.isActive ? "Category hidden from storefront" : "Category activated"),
      );
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (category: Category) => {
    const count = category.listingCount ?? 0;
    if (
      !window.confirm(
        count > 0
          ? `"${category.name}" has ${count} listing${count === 1 ? "" : "s"} attached and cannot be deleted. Hide it instead?`
          : `Delete "${category.name}" permanently? This cannot be undone.`,
      )
    ) {
      return;
    }
    if (count > 0) {
      toast.error("Cannot delete a category that has listings attached", {
        description: "Deactivate it instead so sellers can't pick it for new listings.",
      });
      return;
    }
    setBusyId(category.id);
    try {
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/api/admin/categories/${category.id}`,
        { method: "DELETE", auth: true },
      );
      toast.success(res.message ?? "Category deleted");
      if (editing?.id === category.id) closeEditor();
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = categories.filter((category) => category.isActive).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin console"
        title="Categories"
        description="Curate the departments buyers browse. Deactivate a category to hide it from new listings without affecting existing items."
        actions={
          <Button
            className="h-10 rounded-full px-5"
            onClick={openCreate}
          >
            <Plus className="size-4" /> New category
          </Button>
        }
      />

      {editorOpen && (
        <CategoryForm
          key={editing?.id ?? "new"}
          editing={editing}
          onCancel={closeEditor}
          onSaved={handleSaved}
        />
      )}

      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 font-semibold text-foreground shadow-sm ring-1 ring-border/70">
          <Tags className="size-3.5 text-primary" />
          {categories.length} categor{categories.length === 1 ? "y" : "ies"}
        </span>
        <span className="rounded-full bg-emerald-600/10 px-3 py-1.5 font-semibold text-emerald-800">
          {activeCount} active
        </span>
        <span className="rounded-full bg-secondary px-3 py-1.5 font-semibold">
          {categories.length - activeCount} hidden
        </span>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-72 animate-pulse rounded-2xl border border-border/80 bg-card"
            />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="No categories yet"
          description="Create your first category so sellers can start listing items and buyers can browse by department."
          action={
            <Button className="h-10 rounded-full px-5" onClick={openCreate}>
              <Plus className="size-4" /> New category
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => {
            const busy = busyId === category.id;
            const count = category.listingCount ?? 0;
            return (
              <article
                key={category.id}
                className={cn(
                  "flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-colors",
                  category.isActive
                    ? "border-border/80"
                    : "border-dashed border-border bg-card/70",
                )}
              >
                <div className="relative h-36 w-full bg-secondary">
                  <SafeImage src={category.image} alt={category.name} />
                  <div className="absolute left-2 top-2 flex flex-wrap gap-1.5">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide shadow-sm",
                        category.isActive
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-700 text-white",
                      )}
                    >
                      {category.isActive ? "Active" : "Hidden"}
                    </span>
                  </div>
                  <span className="absolute right-2 top-2 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-bold text-foreground shadow-sm">
                    {count} listing{count === 1 ? "" : "s"}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h2 className="font-heading text-lg font-semibold leading-snug">
                    {category.name}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {category.description}
                  </p>
                  <p className="mt-2 text-[11px] text-muted-foreground/80">
                    Created {formatDate(category.createdAt)}
                  </p>

                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border/70 pt-3.5">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      className="rounded-full"
                      onClick={() => openEdit(category)}
                    >
                      <Pencil className="size-3.5" /> Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      className={cn(
                        "rounded-full",
                        !category.isActive &&
                          "text-emerald-700 hover:bg-emerald-600/10 hover:text-emerald-800",
                      )}
                      onClick={() => void toggleActive(category)}
                    >
                      <Power className="size-3.5" />
                      {busy
                        ? "Saving…"
                        : category.isActive
                          ? "Hide"
                          : "Activate"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      className="ml-auto rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => void remove(category)}
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {categories.length > 0 && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-border/80 bg-card px-4 py-3 text-xs leading-relaxed text-muted-foreground shadow-sm">
          <ImagePlus className="mt-0.5 size-4 shrink-0 text-primary" />
          Categories with existing listings can&apos;t be deleted — hide them instead so
          historical orders and seller dashboards keep their labels.
        </div>
      )}
    </div>
  );
}
