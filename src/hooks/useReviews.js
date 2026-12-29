import { useCallback, useEffect, useMemo, useState } from 'react';
import { REVIEWS } from '../data/soaps';
import { jyosDb } from '../lib/supabase';

function mapReviewRow(row) {
  return {
    id: row.id,
    productId: row.product_id,
    authorName: row.author_name || '',
    location: row.location || '',
    rating: Math.min(5, Math.max(1, Number(row.rating) || 5)),
    comment: row.comment || '',
    isApproved: row.is_approved !== false,
    createdAt: row.created_at || null, // kept in DB/admin only, never shown on public storefront
  };
}

const PUBLIC_REVIEWS_LIMIT = 50;
const ADMIN_REVIEWS_LIMIT = 200;
const PUBLIC_REVIEW_COLUMNS = 'id, product_id, author_name, location, rating, comment, is_approved';
const ADMIN_REVIEW_COLUMNS = `${PUBLIC_REVIEW_COLUMNS}, created_at`;

export function useReviews(authKey = 'anon') {
  const [allReviews, setAllReviews] = useState(
    REVIEWS.map((r) => ({ ...r, isApproved: true, createdAt: null }))
  );
  const [reviewsSource, setReviewsSource] = useState('fallback');
  const [loading, setLoading] = useState(Boolean(jyosDb));

  const reloadReviews = useCallback(async () => {
    if (!jyosDb) {
      setAllReviews(REVIEWS.map((r) => ({ ...r, isApproved: true, createdAt: null })));
      setReviewsSource('fallback');
      setLoading(false);
      return;
    }

    setLoading(true);
    const isAnon = !authKey || authKey === 'anon';
    const limit = isAnon ? PUBLIC_REVIEWS_LIMIT : ADMIN_REVIEWS_LIMIT;
    const selectColumns = isAnon ? PUBLIC_REVIEW_COLUMNS : ADMIN_REVIEW_COLUMNS;
    const { data, error } = await jyosDb
      .from('reviews')
      .select(selectColumns)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !Array.isArray(data)) {
      setAllReviews(REVIEWS.map((r) => ({ ...r, isApproved: true, createdAt: null })));
      setReviewsSource('fallback');
      setLoading(false);
      return;
    }

    setAllReviews(data.map(mapReviewRow));
    setReviewsSource('supabase');
    setLoading(false);
  }, [authKey]);

  useEffect(() => {
    reloadReviews();
  }, [reloadReviews, authKey]);

  const submitReview = useCallback(
    async ({ productId, authorName, location, rating, comment, turnstileToken }) => {
      try {
        const res = await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productId,
            authorName: (authorName || '').trim(),
            location: (location || '').trim(),
            rating: Math.min(5, Math.max(1, Math.round(Number(rating) || 0))),
            comment: (comment || '').trim(),
            'cf-turnstile-response': turnstileToken || '',
          }),
        });

        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            error: new Error(
              payload.error || 'Could not save your review right now. Please try again later.'
            ),
          };
        }

        return { data: payload, error: null };
      } catch {
        return {
          error: new Error('Network error while submitting your review. Please try again.'),
        };
      }
    },
    []
  );

  const setReviewApproved = useCallback(async (id, nextApproved) => {
    if (!jyosDb) {
      return { error: new Error('Supabase is not configured.') };
    }

    const { data, error } = await jyosDb
      .from('reviews')
      .update({ is_approved: Boolean(nextApproved) })
      .eq('id', id)
      .select('id, product_id, author_name, location, rating, comment, is_approved, created_at')
      .single();

    if (error) {
      return { error };
    }

    const updated = mapReviewRow(data);
    setAllReviews((prev) => prev.map((r) => (r.id === id ? updated : r)));
    return { data: updated, error: null };
  }, []);

  const deleteReview = useCallback(async (id) => {
    if (!jyosDb) {
      return { error: new Error('Supabase is not configured.') };
    }

    const { error } = await jyosDb.from('reviews').delete().eq('id', id);
    if (error) {
      return { error };
    }

    setAllReviews((prev) => prev.filter((r) => r.id !== id));
    return { error: null };
  }, []);

  const reviews = useMemo(
    () => allReviews.filter((r) => r.isApproved !== false),
    [allReviews]
  );

  const ratingByProduct = useMemo(() => {
    const map = {};
    reviews.forEach((review) => {
      const pid = review.productId;
      if (!pid) return;
      if (!map[pid]) {
        map[pid] = { sum: 0, count: 0, average: 0, reviews: [] };
      }
      map[pid].sum += review.rating;
      map[pid].count += 1;
      map[pid].reviews.push(review);
      map[pid].average = map[pid].sum / map[pid].count;
    });
    return map;
  }, [reviews]);

  return {
    reviews,
    allReviews,
    ratingByProduct,
    reviewsSource,
    loading,
    reloadReviews,
    submitReview,
    setReviewApproved,
    deleteReview,
  };
}
