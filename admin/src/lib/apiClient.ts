/**
 * Centralized API client for the admin dashboard.
 *
 * Every outgoing request attaches the `x-resource-id` header so the
 * backend authorization middleware (middlewares/authorization.go) can
 * resolve the obfuscated key → internal resource and enforce RBAC.
 *
 * The obfuscated keys MUST stay in sync with
 * backend/middlewares/authorization.go → ResourceMap.
 */

export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

/**
 * Obfuscated resource keys – must match `ResourceMap` in
 * backend/middlewares/authorization.go
 */
export const RESOURCE = {
  BOOKING: 'bk_99x',
  VEHICLE: 'vh_88y',
  BUSINESS: 'bd_77z',
  OWNER: 'bo_66a',
  REVIEW: 'rv_55b',
  USER: 'us_44c',
  AI_SUMMARY: 'as_33d',
  LOCATION: 'lc_22e',
} as const;

export type ResourceKey = (typeof RESOURCE)[keyof typeof RESOURCE];

import { useAuthStore } from '../stores/authStore';

/**
 * Low-level authenticated request helper.
 *
 * @param method     HTTP method
 * @param path       URL path (appended to BASE_URL)
 * @param opts.body  Optional JSON body
 * @param opts.resourceId  The obfuscated resource key for access control
 * @param opts.authenticated  Whether to attach the Bearer token (default true)
 */
export async function request<T>(
  method: string,
  path: string,
  opts: {
    body?: unknown;
    resourceId?: ResourceKey;
    authenticated?: boolean;
  } = {},
): Promise<T> {
  const { body, resourceId, authenticated = true } = opts;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json, application/problem+json',
  };

  if (authenticated) {
    const token = useAuthStore.getState().token;
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  if (resourceId) {
    headers['x-resource-id'] = resourceId;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      message = err.message ?? err.error ?? err.title ?? message;
    } catch {
      // response wasn't JSON
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}
