const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3001/api";
const USER_KEY = "campusshare:currentUserId";

let currentUserId = localStorage.getItem(USER_KEY);

export function setApiUserId(id) {
    currentUserId = id;
    if (id) localStorage.setItem(USER_KEY, id);
    else localStorage.removeItem(USER_KEY);
}

export const getApiUserId = () => currentUserId;

export const assetUrl = (path) => !path ? "" : path.startsWith("http") ? path : new URL(BASE).origin + path;

export class ApiError extends Error {
    constructor(status, code, message, details) {
        super(message);
        this.status = status;
        this.code = code;
        this.details = details;
    }
}

export async function apiRequest(path, { method = "GET", body, params, signal } = {}) {
    const url = new URL(BASE + path);
    if (params) {
        Object.entries(params).forEach(([k, v]) => {
            if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
        });
    }
    const headers = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (currentUserId) headers["X-User-Id"] = currentUserId;

    let res;
    try {
        res = await fetch(url, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
            signal,
        });
    } catch (err) {
        if (err.name === "AbortError") throw err;
        throw new ApiError(0, "NETWORK_ERROR", "Cannot reach the server. Is the backend running?");
    }

    const json = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) {
        const e = json?.error;
        throw new ApiError(res.status, e?.code ?? "UNKNOWN", e?.message ?? res.statusText, e?.details);
    }
    return json; // { data } or { data, pagination }
}

export const api = {
    get: (path, params, signal) => apiRequest(path, { params, signal }),
    post: (path, body) => apiRequest(path, { method: "POST", body }),
    patch: (path, body) => apiRequest(path, { method: "PATCH", body }),
    delete: (path) => apiRequest(path, { method: "DELETE" }),
};