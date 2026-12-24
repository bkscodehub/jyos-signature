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
    const { data, error } = await jyosDb
      .from('reviews')
      .select('id, product_id, author_name, location, rating, comment, is_approved, created_at')
      .order('created_at', { ascending: false });

    if (error || !Array.isArray(data)) {
      setAllReviews(REVIEWS.map((r) => ({ ...r, isApproved: true, createdAt: null })));
      setReviewsSource('fallback');
      setLoading(false);
      return;
    }

    setAllReviews(data.map(mapReviewRow));
    setReviewsSource('supabase');
    setLoading(false);
  }, []);

  useEffect(() => {
    reloadReviews();
  }, [reloadReviews, authKey]);

  const submitReview = useCallback(
    async ({ productId, authorName, location, rating, comment }) => {
      if (!jyosDb) {
        return {
          error: new Error(
            'Supabase is not configured. Check your environment variables.'
          ),
        };
      }

      const payload = {
        product_id: productId,
        author_name: (authorName || '').trim() || null,
        location: (location || '').trim(),
        rating: Math.min(5, Math.max(1, Math.round(Number(rating) || 5))),
        comment: (comment || '').trim(),
        is_approved: true,
      };

      const { data, error } = await jyosDb
        .from('reviews')
        .insert(payload)
        .select('id, product_id, author_name, location, rating, comment, is_approved, created_at')
        .single();

      if (error) {
        return { error };
      }

      const created = mapReviewRow(data);
      setAllReviews((prev) => [created, ...prev]);
      setReviewsSource('supabase');
      return { data: created, error: null };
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
