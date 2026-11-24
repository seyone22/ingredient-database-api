"use client";

import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const STORAGE_KEY = "foodrepo_admin_key";

interface AdminAuthContextValue {
  adminKey: string | null;
  isAdmin: boolean;
  isHydrated: boolean;
  openLoginModal: (onSuccess?: (key: string) => void) => void;
  logout: () => void;
  adminFetch: (
    input: RequestInfo | URL,
    init?: RequestInit,
  ) => Promise<Response>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [adminKey, setAdminKey] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  const [isOpen, setIsOpen] = useState(false);
  const [inputKey, setInputKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSuccessRef = useRef<((key: string) => void) | undefined>(undefined);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved?.trim()) {
        setAdminKey(saved.trim());
      }
    } catch {
      // Ignore storage access errors in restricted contexts
    } finally {
      setIsHydrated(true);
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setAdminKey(event.newValue?.trim() || null);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const openLoginModal = useCallback((onSuccess?: (key: string) => void) => {
    onSuccessRef.current = onSuccess;
    setError(null);
    setInputKey("");
    setShowKey(false);
    setIsOpen(true);
  }, []);

  const logout = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setAdminKey(null);
    setInputKey("");
    setError(null);
    setIsOpen(false);
  }, []);

  const handleOpenChange = (nextOpen: boolean) => {
    setIsOpen(nextOpen);
    if (!nextOpen) {
      onSuccessRef.current = undefined;
      setError(null);
      setInputKey("");
      setShowKey(false);
    }
  };

  const handleVerifyAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = inputKey.trim().replace(/^Bearer\s+/i, "").trim();
    if (!raw) {
      setError("Please enter your admin API key.");
      return;
    }

    setVerifying(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${raw}`,
          "x-admin-api-key": raw,
        },
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.authenticated) {
        setError(data?.error || "Invalid admin credentials.");
        return;
      }

      try {
        window.localStorage.setItem(STORAGE_KEY, raw);
      } catch {
        // Ignore storage errors
      }
      setAdminKey(raw);
      setIsOpen(false);
      setInputKey("");
      setShowKey(false);

      const callback = onSuccessRef.current;
      onSuccessRef.current = undefined;
      callback?.(raw);
    } catch (err: any) {
      setError(err?.message || "Failed to verify admin credentials.");
    } finally {
      setVerifying(false);
    }
  };

  const adminFetch = useCallback(
    async (input: RequestInfo | URL, init: RequestInit = {}) => {
      let currentKey = adminKey;
      if (!currentKey && typeof window !== "undefined") {
        try {
          currentKey = window.localStorage.getItem(STORAGE_KEY)?.trim() || null;
        } catch {
          currentKey = null;
        }
      }

      const headers = new Headers(init.headers);
      if (currentKey) {
        if (!headers.has("Authorization")) {
          headers.set("Authorization", `Bearer ${currentKey}`);
        }
        if (!headers.has("x-admin-api-key")) {
          headers.set("x-admin-api-key", currentKey);
        }
      }

      const res = await fetch(input, {
        ...init,
        headers,
      });

      if (res.status === 401) {
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          // Ignore
        }
        setAdminKey(null);
        setError("Admin credentials missing or expired. Please sign in again.");
        setIsOpen(true);
      }

      return res;
    },
    [adminKey],
  );

  const maskedKey = adminKey
    ? adminKey.length > 8
      ? `${adminKey.slice(0, 4)}••••••••${adminKey.slice(-4)}`
      : "••••••••"
    : null;

  return (
    <AdminAuthContext.Provider
      value={{
        adminKey,
        isAdmin: Boolean(adminKey),
        isHydrated,
        openLoginModal,
        logout,
        adminFetch,
      }}
    >
      {children}

      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {adminKey ? (
                <>
                  <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  Admin Mode Active
                </>
              ) : (
                <>
                  <KeyRound className="h-5 w-5 text-primary" />
                  Admin Authentication
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {adminKey
                ? "Your browser has verified admin credentials stored locally for FoodRepo write actions."
                : "Enter your FoodRepo admin API key to unlock AI enrichment, image refreshes, product mapping, and ingredient edits."}
            </DialogDescription>
          </DialogHeader>

          {adminKey && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2.5 text-xs">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Signed in with key{" "}
                  <code className="font-mono font-semibold">{maskedKey}</code>
                </span>
              </div>
              <Button
                type="button"
                variant="destructive"
                size="xs"
                onClick={logout}
                className="cursor-pointer"
              >
                <LogOut className="h-3 w-3 mr-1" />
                Sign Out
              </Button>
            </div>
          )}

          <form onSubmit={handleVerifyAndSave} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="foodrepo-admin-key-input"
                className="text-xs font-medium text-foreground"
              >
                {adminKey ? "Replace Admin API Key" : "Admin API Key"}
              </label>
              <div className="relative">
                <Input
                  id="foodrepo-admin-key-input"
                  type={showKey ? "text" : "password"}
                  placeholder="Paste admin API key or Bearer token..."
                  value={inputKey}
                  onChange={(e) => {
                    setInputKey(e.target.value);
                    if (error) setError(null);
                  }}
                  autoComplete="off"
                  autoFocus={!adminKey}
                  className="pr-9 font-mono text-xs h-9"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  aria-label={showKey ? "Hide API key" : "Show API key"}
                >
                  {showKey ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={verifying}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={verifying || !inputKey.trim()}
                className="cursor-pointer"
              >
                {verifying ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                    Verifying...
                  </>
                ) : adminKey ? (
                  "Update Key"
                ) : (
                  "Unlock Admin"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminAuthContext.Provider>
  );
}

export function AdminRequiredBanner({
  message = "Sign in with your FoodRepo admin API key to unlock write operations on this page.",
}: {
  message?: string;
}) {
  const { isAdmin, isHydrated, openLoginModal } = useAdminAuth();
  if (!isHydrated || isAdmin) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm">
      <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200">
        <KeyRound className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <span>{message}</span>
      </div>
      <Button
        type="button"
        size="sm"
        onClick={() => openLoginModal()}
        className="self-start sm:self-auto shrink-0 cursor-pointer"
      >
        <KeyRound className="h-3.5 w-3.5 mr-1.5" />
        Admin Login
      </Button>
    </div>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return ctx;
}
