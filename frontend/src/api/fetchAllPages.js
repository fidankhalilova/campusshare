import { api } from "./client";

export async function fetchAllPages(path, params = {}) {
    const all = [];
    let page = 1;
    for (; ;) {
        const { data, pagination } = await api.get(path, { ...params, page, limit: 100 });
        all.push(...data);
        if (!pagination?.hasNextPage) break;
        page += 1;
    }
    return all;
}