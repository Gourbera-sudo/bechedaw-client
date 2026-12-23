"use client";

import { useRef, useState, type FormEvent } from "react";
import { Camera, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, errorMessage } from "@/lib/api";

export function ProfileForm() {
  const { user, refresh } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [profileImage, setProfileImage] = useState(
    user?.profileImage ?? user?.image ?? "",
  );
  const [businessName, setBusinessName] = useState(user?.businessName ?? "");
  const [businessDescription, setBusinessDescription] = useState(
    user?.businessDescription ?? "",
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;
  const isSeller = user.role === "seller";

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error("Image is too large", {
        description: "Please choose an image under 1.5 MB.",
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setProfileImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/api/users/me", {
        method: "PATCH",
        auth: true,
        body: {
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          profileImage,
          ...(isSeller
            ? {
                businessName: businessName.trim(),
                businessDescription: businessDescription.trim(),
              }
            : {}),
        },
      });
      await refresh();
      toast.success("Profile updated successfully");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm font-medium text-destructive"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-background/60 p-4 sm:flex-row sm:items-center">
        <UserAvatar
          name={name || user.name}
          src={profileImage || null}
          className="size-16"
        />
        <div className="space-y-2">
          <p className="text-sm font-semibold">Profile photo</p>
          <p className="text-xs text-muted-foreground">
            JPG, PNG or WebP up to 1.5 MB. A clear face or shop logo builds trust.
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => onFile(event.target.files?.[0])}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => fileRef.current?.click()}
            >
              <Camera className="size-4" /> Upload photo
            </Button>
            {profileImage && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => setProfileImage("")}
              >
                Remove
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="profile-name">Full name</Label>
          <Input
            id="profile-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your full name"
            className="h-11 rounded-xl bg-background"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="profile-email">Email address</Label>
          <Input
            id="profile-email"
            value={user.email}
            disabled
            className="h-11 rounded-xl bg-muted"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="profile-phone">Phone number</Label>
          <Input
            id="profile-phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+91 98765 00000"
            className="h-11 rounded-xl bg-background"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="profile-address">Address</Label>
          <Textarea
            id="profile-address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="House, street, area, city, PIN code"
            rows={2}
            className="rounded-xl bg-background"
          />
        </div>
      </div>

      {isSeller && (
        <div className="space-y-4 rounded-2xl border border-primary/20 bg-primary/4 p-4">
          <div>
            <p className="font-heading text-base font-semibold">Shop details</p>
            <p className="text-xs text-muted-foreground">
              Shown on your listings and seller profile.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-business">Shop or business name</Label>
            <Input
              id="profile-business"
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              placeholder="e.g. Kolkata Gadget Hub"
              className="h-11 rounded-xl bg-background"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-business-desc">About your shop</Label>
            <Textarea
              id="profile-business-desc"
              value={businessDescription}
              onChange={(event) => setBusinessDescription(event.target.value)}
              placeholder="What do you sell? What makes your shop trustworthy?"
              rows={3}
              className="rounded-xl bg-background"
            />
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={saving}
          className="h-11 rounded-full px-6 font-semibold"
        >
          {saving ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Saving…
            </>
          ) : (
            <>
              <Save className="size-4" /> Save changes
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
