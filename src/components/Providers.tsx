"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { ClerkProvider, useAuth, useUser } from "@clerk/nextjs";
import { ConvexReactClient, useConvexAuth, useMutation } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { api } from "../../convex/_generated/api";

const ConvexEnabledContext = createContext(false);

export function useConvexEnabled(): boolean {
  return useContext(ConvexEnabledContext);
}

function UserProfileSync() {
  const { isAuthenticated } = useConvexAuth();
  const { user } = useUser();
  const upsertUser = useMutation(api.users.upsertCurrentUser);
  const syncedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    if (syncedIdRef.current === user.id) return;

    syncedIdRef.current = user.id;
    const displayName =
      user.fullName?.trim() ||
      user.username?.trim() ||
      user.primaryEmailAddress?.emailAddress?.split("@")[0] ||
      "Wooty Member";

    upsertUser({
      name: displayName,
      username: user.username ?? undefined,
      email: user.primaryEmailAddress?.emailAddress ?? undefined,
      imageUrl: user.imageUrl ?? undefined,
    }).catch(() => {
      syncedIdRef.current = null;
    });
  }, [isAuthenticated, user, upsertUser]);

  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL?.trim() || "";
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() || "";

  const convexClient = useMemo(
    () => (convexUrl ? new ConvexReactClient(convexUrl) : null),
    [convexUrl],
  );

  if (!clerkKey) {
    return (
      <ConvexEnabledContext.Provider value={false}>
        {children}
      </ConvexEnabledContext.Provider>
    );
  }

  return (
    <ClerkProvider>
      {convexClient ? (
        <ConvexProviderWithClerk client={convexClient} useAuth={useAuth}>
          <ConvexEnabledContext.Provider value={true}>
            <UserProfileSync />
            {children}
          </ConvexEnabledContext.Provider>
        </ConvexProviderWithClerk>
      ) : (
        <ConvexEnabledContext.Provider value={false}>
          {children}
        </ConvexEnabledContext.Provider>
      )}
    </ClerkProvider>
  );
}
