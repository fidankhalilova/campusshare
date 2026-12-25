// derived from the review list, never stored (T17)
export function ratingSummary(reviews) {
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let total = 0;
    reviews.forEach((r) => {
        if (distribution[r.rating] !== undefined) {
            distribution[r.rating] += 1;
            total += r.rating;
        }
    });
    const count = reviews.length;
    return { count, average: count ? total / count : null, distribution };
}