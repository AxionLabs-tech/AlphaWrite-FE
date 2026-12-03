"use client";

import { useState, useCallback, useEffect } from "react";
import { adminApi } from "../modules/admin";
import { ApiError } from "../apiClient";
import type {
  AdminLoginBody,
  AdminLoginResponse,
  AdminVerifyTotpBody,
  AdminVerifyRecoveryBody,
  AdminAuthResponse,
  AdminStatsResponse,
  AdminSystemStatusResponse,
  AdminSystemStatusUpdateBody,
  AdminUser,
  AdminUsersParams,
} from "../dtos/admin";

function getErrorMessage(e: unknown, fallback: string): string {
  if (!(e instanceof ApiError) || typeof e.body !== "object" || e.body === null || !("detail" in e.body)) {
    return e instanceof Error ? e.message : fallback;
  }
  const detail = (e.body as { detail: unknown }).detail;
  return typeof detail === "string" ? detail : fallback;
}

// ── Action hooks ──

export interface UseAdminLoginResult {
  login: (body: AdminLoginBody) => Promise<AdminLoginResponse | null>;
  isLoading: boolean;
  error: string | null;
  resetError: () => void;
}

export function useAdminLogin(): UseAdminLoginResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (body: AdminLoginBody) => {
    setIsLoading(true);
    setError(null);
    try {
      return await adminApi.adminLogin(body);
    } catch (e) {
      setError(getErrorMessage(e, "Login failed."));
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { login, isLoading, error, resetError: useCallback(() => setError(null), []) };
}

export interface UseAdminVerifyTotpResult {
  verifyTotp: (body: AdminVerifyTotpBody) => Promise<AdminAuthResponse | null>;
  isLoading: boolean;
  error: string | null;
  resetError: () => void;
}

export function useAdminVerifyTotp(): UseAdminVerifyTotpResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const verifyTotp = useCallback(async (body: AdminVerifyTotpBody) => {
    setIsLoading(true);
    setError(null);
    try {
      return await adminApi.adminVerifyTotp(body);
    } catch (e) {
      setError(getErrorMessage(e, "TOTP verification failed."));
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { verifyTotp, isLoading, error, resetError: useCallback(() => setError(null), []) };
}

export interface UseAdminVerifyRecoveryResult {
  verifyRecovery: (body: AdminVerifyRecoveryBody) => Promise<AdminAuthResponse | null>;
  isLoading: boolean;
  error: string | null;
  resetError: () => void;
}

export function useAdminVerifyRecovery(): UseAdminVerifyRecoveryResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const verifyRecovery = useCallback(async (body: AdminVerifyRecoveryBody) => {
    setIsLoading(true);
    setError(null);
    try {
      return await adminApi.adminVerifyRecovery(body);
    } catch (e) {
      setError(getErrorMessage(e, "Recovery code verification failed."));
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { verifyRecovery, isLoading, error, resetError: useCallback(() => setError(null), []) };
}

export interface UseUpdateUserPlanResult {
  updatePlan: (email: string, newPlan: string) => Promise<boolean>;
  isLoading: boolean;
  error: string | null;
  resetError: () => void;
}

export function useUpdateUserPlan(): UseUpdateUserPlanResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updatePlan = useCallback(async (email: string, newPlan: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await adminApi.updateUserPlan({ email, new_plan: newPlan });
      return true;
    } catch (e) {
      setError(getErrorMessage(e, "Failed to update user plan."));
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { updatePlan, isLoading, error, resetError: useCallback(() => setError(null), []) };
}

export interface UseSendEmailResult {
  sendEmail: (fields: { to: string; subject: string; body: string; image?: File }) => Promise<boolean>;
  isLoading: boolean;
  error: string | null;
  resetError: () => void;
}

export function useSendEmail(): UseSendEmailResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendEmail = useCallback(async (fields: { to: string; subject: string; body: string; image?: File }) => {
    setIsLoading(true);
    setError(null);
    try {
      await adminApi.sendEmail(fields);
      return true;
    } catch (e) {
      setError(getErrorMessage(e, "Failed to send email."));
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { sendEmail, isLoading, error, resetError: useCallback(() => setError(null), []) };
}

export interface UseBulkEmailResult {
  sendBulkEmail: (fields: { subject: string; body: string; user_emails: string[]; image?: File }) => Promise<boolean>;
  isLoading: boolean;
  error: string | null;
  resetError: () => void;
}

export function useBulkEmail(): UseBulkEmailResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendBulkEmail = useCallback(async (fields: { subject: string; body: string; user_emails: string[]; image?: File }) => {
    setIsLoading(true);
    setError(null);
    try {
      await adminApi.bulkEmail(fields);
      return true;
    } catch (e) {
      setError(getErrorMessage(e, "Failed to send bulk email."));
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { sendBulkEmail, isLoading, error, resetError: useCallback(() => setError(null), []) };
}

export interface UseSendWelcomeEmailResult {
  sendWelcome: (email: string) => Promise<boolean>;
  isLoading: boolean;
  error: string | null;
  resetError: () => void;
}

export function useSendWelcomeEmail(): UseSendWelcomeEmailResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendWelcome = useCallback(async (email: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await adminApi.sendWelcomeEmail({ email });
      return true;
    } catch (e) {
      setError(getErrorMessage(e, "Failed to send welcome email."));
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { sendWelcome, isLoading, error, resetError: useCallback(() => setError(null), []) };
}

export interface UseUpdateCreditsResult {
  updateCredits: () => Promise<boolean>;
  isLoading: boolean;
  error: string | null;
  resetError: () => void;
}

export function useUpdateCredits(): UseUpdateCreditsResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateCredits = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await adminApi.updateCredits();
      return true;
    } catch (e) {
      setError(getErrorMessage(e, "Failed to update credits."));
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { updateCredits, isLoading, error, resetError: useCallback(() => setError(null), []) };
}

export interface UseUpdateSubscriptionsResult {
  updateSubscriptions: () => Promise<boolean>;
  isLoading: boolean;
  error: string | null;
  resetError: () => void;
}

export function useUpdateSubscriptions(): UseUpdateSubscriptionsResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateSubscriptions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await adminApi.updateSubscriptions();
      return true;
    } catch (e) {
      setError(getErrorMessage(e, "Failed to update subscriptions."));
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { updateSubscriptions, isLoading, error, resetError: useCallback(() => setError(null), []) };
}

// ── Auto-fetch hooks ──
//
// Module-level caches keep the last successful response in memory so that
// navigating back to a page shows cached data immediately (no skeleton) while
// a background refetch keeps things fresh. Cleared on tab close.

let statsCache: AdminStatsResponse | null = null;
const usersCache = new Map<string, AdminUser[]>();
const userDetailCache = new Map<string, AdminUser>();

function usersCacheKey(params: AdminUsersParams | undefined): string {
  return JSON.stringify({
    skip: params?.skip ?? null,
    limit: params?.limit ?? null,
    plan_type: params?.plan_type ?? null,
    subscription_status: params?.subscription_status ?? null,
  });
}

export interface UseAdminStatsResult {
  data: AdminStatsResponse | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  resetError: () => void;
}

export function useAdminStats(): UseAdminStatsResult {
  const [data, setData] = useState<AdminStatsResponse | null>(statsCache);
  const [isLoading, setIsLoading] = useState(statsCache == null);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setError(null);
    if (statsCache == null) setIsLoading(true);
    try {
      const res = await adminApi.getStats();
      statsCache = res;
      setData(res);
    } catch (e) {
      setError(getErrorMessage(e, "Failed to load stats."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  return { data, isLoading, error, refetch: fetchStats, resetError: useCallback(() => setError(null), []) };
}

export interface UseAdminUsersResult {
  data: AdminUser[] | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  resetError: () => void;
}

export function useAdminUsers(params?: AdminUsersParams): UseAdminUsersResult {
  const skip = params?.skip;
  const limit = params?.limit;
  const planType = params?.plan_type;
  const subStatus = params?.subscription_status;

  const cacheKey = usersCacheKey({ skip, limit, plan_type: planType, subscription_status: subStatus });
  const cached = usersCache.get(cacheKey) ?? null;

  const [data, setData] = useState<AdminUser[] | null>(cached);
  const [isLoading, setIsLoading] = useState(cached == null);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setError(null);
    if (!usersCache.has(cacheKey)) setIsLoading(true);
    try {
      const res = await adminApi.getUsers({ skip, limit, plan_type: planType, subscription_status: subStatus });
      usersCache.set(cacheKey, res);
      setData(res);
    } catch (e) {
      setError(getErrorMessage(e, "Failed to load users."));
    } finally {
      setIsLoading(false);
    }
  }, [cacheKey, skip, limit, planType, subStatus]);

  useEffect(() => {
    // Sync state with cache when params change between renders
    const next = usersCache.get(cacheKey) ?? null;
    setData(next);
    setIsLoading(next == null);
    void fetchUsers();
  }, [cacheKey, fetchUsers]);

  return { data, isLoading, error, refetch: fetchUsers, resetError: useCallback(() => setError(null), []) };
}

// ── Single user by email ──

export interface UseAdminUserResult {
  data: AdminUser | null;
  isLoading: boolean;
  error: string | null;
  notFound: boolean;
  refetch: () => Promise<void>;
}

export function useAdminUser(email: string | null | undefined): UseAdminUserResult {
  const cacheKey = (email ?? "").toLowerCase();
  const cached = cacheKey ? userDetailCache.get(cacheKey) ?? null : null;

  const [data, setData] = useState<AdminUser | null>(cached);
  const [isLoading, setIsLoading] = useState(!!email && cached == null);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const fetchUser = useCallback(async () => {
    if (!email) {
      setIsLoading(false);
      return;
    }
    setError(null);
    setNotFound(false);
    if (!userDetailCache.has(cacheKey)) setIsLoading(true);
    try {
      const res = await adminApi.getUserByEmail(email);
      userDetailCache.set(cacheKey, res);
      setData(res);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        userDetailCache.delete(cacheKey);
        setNotFound(true);
        setData(null);
      } else {
        setError(getErrorMessage(e, "Failed to load user."));
      }
    } finally {
      setIsLoading(false);
    }
  }, [email, cacheKey]);

  useEffect(() => {
    // Sync state with cache when the email changes between renders
    const next = cacheKey ? userDetailCache.get(cacheKey) ?? null : null;
    setData(next);
    setIsLoading(!!email && next == null);
    void fetchUser();
  }, [cacheKey, email, fetchUser]);

  return { data, isLoading, error, notFound, refetch: fetchUser };
}

// ── System status ──

export interface UseAdminSystemStatusResult {
  data: AdminSystemStatusResponse | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useAdminSystemStatus(): UseAdminSystemStatusResult {
  const [data, setData] = useState<AdminSystemStatusResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    setError(null);
    try {
      const res = await adminApi.getSystemStatus();
      setData(res);
    } catch (e) {
      setError(getErrorMessage(e, "Failed to load system status."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStatus();
  }, [fetchStatus]);

  return { data, isLoading, error, refetch: fetchStatus };
}

export interface UseUpdateSystemStatusResult {
  updateStatus: (body: AdminSystemStatusUpdateBody) => Promise<AdminSystemStatusResponse | null>;
  isLoading: boolean;
  error: string | null;
  resetError: () => void;
}

export function useUpdateSystemStatus(): UseUpdateSystemStatusResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateStatus = useCallback(async (body: AdminSystemStatusUpdateBody) => {
    setIsLoading(true);
    setError(null);
    try {
      return await adminApi.updateSystemStatus(body);
    } catch (e) {
      setError(getErrorMessage(e, "Failed to update system status."));
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { updateStatus, isLoading, error, resetError: useCallback(() => setError(null), []) };
}
