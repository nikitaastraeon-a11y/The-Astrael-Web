import reviewsData from "./etsyReviews.json";

// Verbatim Etsy buyer reviews of Nikita's readings, newest first.
// Source: docs/etsy-reviews.json. etsyReviews.json is the public copy: first name, date,
// rating and words only. Order IDs stay out of the site bundle.
export interface Review { name: string; date: string; rating: number; text: string }
export const reviews = reviewsData as Review[];

export function reviewStats(list: Review[] = reviews) {
  const total = list.length;
  const avg = total ? list.reduce((s, r) => s + r.rating, 0) / total : 0;
  const byStar = [5, 4, 3, 2, 1].map((star) => ({ star, count: list.filter((r) => r.rating === star).length }));
  const withWords = list.filter((r) => r.text).length;
  return { total, avg, byStar, withWords, since: total ? list[total - 1].date : "" };
}
