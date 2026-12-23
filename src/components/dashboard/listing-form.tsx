"use client";

import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  ImagePlus,
  Images as ImagesIcon,
  Info,
  Loader2,
  MapPin,
  Plus,
  Save,
  Send,
  Tags,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { ButtonLink } from "@/components/button-link";
import { SafeImage } from "@/components/safe-image";
import { EmptyState, ErrorState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApi } from "@/hooks/use-api";
import { apiFetch, errorMessage } from "@/lib/api";
import type { Category, Listing, ListingCondition } from "@/lib/types";

const CONDITIONS: { value: ListingCondition; label: string }[] = [
  { value: "new", label: "New — unused, sealed or with tags" },
  { value: "like-new", label: "Like new — barely used, no visible wear" },
  { value: "used", label: "Used — gently used with signs of wear" },
  { value: "refurbished", label: "Refurbished — restored and tested" },
];

const CITY_SUGGESTIONS = [
  "Kolkata",
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Pune",
  "Ahmedabad",
  "Jaipur",
  "Lucknow",
  "Chandigarh",
  "Kochi",
  "Indore",
  "Surat",
  "Nagpur",
  "Bhopal",
  "Coimbatore",
  "Visakhapatnam",
  "Patna",
  "Guwahati",
];

const MAX_IMAGES = 5;
const MAX_UPLOAD_BYTES = 800 * 1024;

const SELECT_CLASS =
  "flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50";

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

function FormSkeleton() {
  return (
    <div className="space-y-5">
      <div className="h-64 animate-pulse rounded-3xl border border-border/80 bg-card" />
      <div className="h-64 animate-pulse rounded-3xl border border-border/80 bg-card" />
      <div className="h-56 animate-pulse rounded-3xl border border-border/80 bg-card" />
    </div>
  );
}

function FormSection({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof Info;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary">
          <Icon className="size-4.5" />
        </span>
        <div>
          <h2 className="font-heading text-lg font-semibold tracking-tight">{title}</h2>
          {description && (
            <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function ListingFormFields({
  mode,
  listingId,
  categories,
  initial,
}: {
  mode: "create" | "edit";
  listingId?: string;
  categories: Category[];
  initial?: Listing | null;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [categoryId, setCategoryId] = useState(
    initial?.categoryId ?? categories[0]?.id ?? "",
  );
  const [condition, setCondition] = useState<ListingCondition>(
    initial?.condition ?? "used",
  );
  const [location, setLocation] = useState(initial?.location ?? "");
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [imageLink, setImageLink] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addImageLink = () => {
    const value = imageLink.trim();
    if (!/^https?:\/\/\S+$/i.test(value)) {
      toast.error("Enter a valid image URL starting with http:// or https://");
      return;
    }
    if (images.length >= MAX_IMAGES) {
      toast.error(`You can add up to ${MAX_IMAGES} photos`);
      return;
    }
    if (images.includes(value)) {
      toast.error("That photo is already added");
      return;
    }
    setImages((prev) => [...prev, value]);
    setImageLink("");
  };

  const onFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      toast.error(`You can add up to ${MAX_IMAGES} photos`);
      return;
    }
    const accepted: string[] = [];
    setUploading(true);
    try {
      for (const file of files.slice(0, remaining)) {
        if (!file.type.startsWith("image/")) {
          toast.error(`${file.name} is not an image`);
          continue;
        }
        if (file.size > MAX_UPLOAD_BYTES) {
          toast.error(`${file.name} is too large`, {
            description: "Please upload images under 800 KB each.",
          });
          continue;
        }
        try {
          accepted.push(await readFileAsDataUrl(file));
        } catch {
          toast.error(`Could not read ${file.name}`);
        }
      }
      if (files.length > remaining) {
        toast.message(`Only ${remaining} more photo${remaining === 1 ? "" : "s"} could be added`);
      }
      if (accepted.length > 0) {
        setImages((prev) => [...prev, ...accepted].slice(0, MAX_IMAGES));
      }
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (title.trim().length < 3) {
      setError("Please enter a title of at least 3 characters.");
      return;
    }
    if (description.trim().length < 20) {
      setError("Please describe the item in at least 20 characters.");
      return;
    }
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Please enter a price greater than ₹0.");
      return;
    }
    if (numericPrice > 10_000_000) {
      setError("Price is too large. Please enter a price under ₹1,00,00,000.");
      return;
    }
    if (!categoryId) {
      setError("Please choose a category.");
      return;
    }
    if (location.trim().length < 2) {
      setError("Please enter the city or area where the item is located.");
      return;
    }
    if (images.length === 0) {
      setError("Please add at least one photo using a link or upload.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ success: boolean; message?: string }>(
        mode === "edit" && listingId
          ? `/api/seller/listings/${encodeURIComponent(listingId)}`
          : "/api/seller/listings",
        {
          method: mode === "edit" ? "PATCH" : "POST",
          auth: true,
          body: {
            title: title.trim(),
            description: description.trim(),
            images,
            price: numericPrice,
            categoryId,
            condition,
            location: location.trim(),
          },
        },
      );
      toast.success(
        res.message ??
          (mode === "edit"
            ? "Listing updated and sent for approval"
            : "Listing submitted for admin approval"),
      );
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {mode === "edit" && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-brand-saffron/40 bg-brand-saffron/10 px-4 py-3 text-sm text-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          <p className="leading-relaxed">
            Any edit sends this listing back to admin review, so it will be hidden from
            buyers until re-approved. Listings that are sold or have confirmed orders
            can&apos;t be edited.
          </p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm font-medium text-destructive"
        >
          {error}
        </div>
      )}

      <FormSection
        icon={ImagePlus}
        title="Item basics"
        description="A clear title and honest description help buyers decide quickly."
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="listing-title">Title</Label>
            <Input
              id="listing-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Royal Enfield Thunderbird 350 — 2019, single owner"
              maxLength={120}
              className="h-11 rounded-xl bg-background"
            />
            <p className="text-xs text-muted-foreground">
              {title.trim().length}/3 characters minimum
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="listing-description">Description</Label>
            <Textarea
              id="listing-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe the condition, age, what's included in the box, any flaws, and why you're selling it."
              rows={6}
              maxLength={5000}
              className="rounded-xl bg-background"
            />
            <p className="text-xs text-muted-foreground">
              {description.trim().length}/20 characters minimum — be transparent about
              wear and tear.
            </p>
          </div>
        </div>
      </FormSection>

      <FormSection
        icon={Tags}
        title="Pricing, category & location"
        description="Buyers filter by category, condition, price and city."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="listing-price">Price (₹)</Label>
            <Input
              id="listing-price"
              type="number"
              inputMode="decimal"
              min={1}
              step="1"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="e.g. 12500"
              className="h-11 rounded-xl bg-background"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="listing-category">Category</Label>
            <select
              id="listing-category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className={SELECT_CLASS}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="listing-condition">Condition</Label>
            <select
              id="listing-condition"
              value={condition}
              onChange={(event) => setCondition(event.target.value as ListingCondition)}
              className={SELECT_CLASS}
            >
              {CONDITIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="listing-location">Location</Label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="listing-location"
                list="listing-city-suggestions"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="City or area, e.g. Kolkata"
                maxLength={100}
                className="h-11 rounded-xl bg-background pl-10"
              />
              <datalist id="listing-city-suggestions">
                {CITY_SUGGESTIONS.map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>
            </div>
          </div>
        </div>
      </FormSection>

      <FormSection
        icon={ImagesIcon}
        title="Photos"
        description="Add 1–5 photos. The first photo is used as the cover image."
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={imageLink}
              onChange={(event) => setImageLink(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addImageLink();
                }
              }}
              placeholder="Paste an image URL (https://…)"
              aria-label="Image URL"
              className="h-11 flex-1 rounded-xl bg-background"
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-xl px-4"
                onClick={addImageLink}
                disabled={images.length >= MAX_IMAGES}
              >
                <Plus className="size-4" /> Add link
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(event) => void onFiles(event)}
              />
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-xl px-4"
                onClick={() => fileRef.current?.click()}
                disabled={uploading || images.length >= MAX_IMAGES}
              >
                {uploading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Upload className="size-4" />
                )}
                Upload
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Uploaded images should be JPG, PNG or WebP under 800 KB each.{" "}
            {images.length}/{MAX_IMAGES} photos added.
          </p>

          {images.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-background/60 px-6 py-10 text-center">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary">
                <ImagePlus className="size-5" />
              </span>
              <p className="text-sm font-medium">No photos yet</p>
              <p className="max-w-xs text-xs text-muted-foreground">
                Paste a link or upload real photos of your item. Listings with clear
                photos sell faster.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {images.map((image, index) => (
                <div
                  key={`${image.slice(0, 48)}-${index}`}
                  className="group relative h-32 overflow-hidden rounded-2xl border border-border/80 bg-secondary"
                >
                  <SafeImage src={image} alt={`Listing photo ${index + 1}`} />
                  {index === 0 && (
                    <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
                      Cover
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    aria-label={`Remove photo ${index + 1}`}
                    className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-colors hover:bg-destructive hover:text-white"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </FormSection>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
        <ButtonLink
          href="/dashboard/seller/listings"
          variant="ghost"
          className="h-11 rounded-full px-5"
        >
          Cancel
        </ButtonLink>
        <Button
          type="submit"
          disabled={submitting || uploading}
          className="h-11 rounded-full px-6 font-semibold"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Saving…
            </>
          ) : mode === "edit" ? (
            <>
              <Save className="size-4" /> Save & resubmit for approval
            </>
          ) : (
            <>
              <Send className="size-4" /> Submit for approval
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

export function ListingForm({
  mode,
  listingId,
}: {
  mode: "create" | "edit";
  listingId?: string;
}) {
  const isEdit = mode === "edit";
  const {
    data: categories,
    loading: categoriesLoading,
    error: categoriesError,
    reload: reloadCategories,
  } = useApi<Category[]>("/api/categories", []);
  const {
    data: listing,
    loading: listingLoading,
    error: listingError,
    reload: reloadListing,
  } = useApi<Listing | null>(
    isEdit && listingId
      ? `/api/seller/listings/${encodeURIComponent(listingId)}`
      : null,
    null,
    true,
  );

  if (categoriesLoading || (isEdit && listingLoading)) return <FormSkeleton />;
  if (categoriesError) {
    return <ErrorState message={categoriesError} onRetry={reloadCategories} />;
  }
  if (isEdit && listingError) {
    return <ErrorState message={listingError} onRetry={reloadListing} />;
  }
  if (isEdit && !listing) {
    return (
      <EmptyState
        icon={Tags}
        title="Listing not found"
        description="This listing may have been removed, or it doesn't belong to your shop."
        action={
          <ButtonLink href="/dashboard/seller/listings" className="h-10 rounded-full px-5">
            Back to my listings
          </ButtonLink>
        }
      />
    );
  }
  if (categories.length === 0) {
    return (
      <EmptyState
        icon={Tags}
        title="No categories available"
        description="An admin needs to create at least one active category before you can list an item."
      />
    );
  }

  return (
    <ListingFormFields
      key={listing?.id ?? "new"}
      mode={mode}
      listingId={listingId}
      categories={categories}
      initial={listing}
    />
  );
}
