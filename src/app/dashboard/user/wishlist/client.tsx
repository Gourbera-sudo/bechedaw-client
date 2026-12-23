"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { ButtonLink } from "@/components/button-link";
import { ListingCard, ListingCardSkeleton } from "@/components/listing-card";
import { EmptyState, ErrorState, PageHeader } from "@/components/states";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { apiFetch, errorMessage } from "@/lib/api";
import type { Listing } from "@/lib/types";

export default function WishlistPage() {
  const { refresh } = useAuth();
  const { data: listings, loading, error, reload } = useApi<Listing[]>(
    "/api/users/me/wishlist",
    [],
    true,
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  const remove = async (listingId: string) => {
    setBusyId(listingId);
    try {
      await apiFetch(`/api/users/me/wishlist/${listingId}`, {
        method: "POST",
        auth: true,
      });
      toast.success("Removed from wishlist");
      reload();
      void refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Buyer dashboard"
        title="My wishlist"
        description={
          listings.length > 0
            ? `${listings.length} saved item${listings.length === 1 ? "" : "s"} waiting for you.`
            : "Tap the heart on any listing to save it here for later."
        }
        actions={
          <ButtonLink href="/listings" variant="outline" className="h-10 rounded-full px-5">
            Browse listings
          </ButtonLink>
        }
      />

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <ListingCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : listings.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Found something you love? Tap the heart icon on a listing and it will be saved here across your devices."
          action={
            <ButtonLink href="/listings" className="h-10 rounded-full px-5">
              Discover listings
            </ButtonLink>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {listings.map((listing) => (
            <div key={listing.id} className="space-y-2">
              <ListingCard listing={listing} />
              <Button
                variant="ghost"
                size="sm"
                disabled={busyId === listing.id}
                onClick={() => void remove(listing.id)}
                className="w-full rounded-full text-muted-foreground hover:bg-destructive/8 hover:text-destructive"
              >
                <Heart className="size-3.5" />
                {busyId === listing.id ? "Removing…" : "Remove from wishlist"}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
