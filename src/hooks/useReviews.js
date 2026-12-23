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
    // created_at is intentionally kept in DB only and not exposed in the UI
  };
}

export function useReviews() {
  const [reviews, setReviews] = useState(REVIEWS);
  const [reviewsSource, setReviewsSource] = useState('fallback');
  const [loading, setLoading] = useState(Boolean(jyosDb));

  const reloadReviews = useCallback(async () => {
    if (!jyosDb) {
      setReviews(REVIEWS);
      setReviewsSource('fallback');
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await jyosDb
      .from('reviews')
      .select('id, product_id, author_name, location, rating, comment, is_approved')
      .order('created_at', { ascending: false });

    if (error || !Array.isArray(data)) {
      setReviews(REVIEWS);
      setReviewsSource('fallback');
      setLoading(false);
      return;
    }

    setReviews(data.map(mapReviewRow));
    setReviewsSource('supabase');
    setLoading(false);
  }, []);

  useEffect(() => {
    reloadReviews();
  }, [reloadReviews]);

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
        .select('id, product_id, author_name, location, rating, comment, is_approved')
        .single();

      if (error) {
        return { error };
      }

      const created = mapReviewRow(data);
      setReviews((prev) => [created, ...prev]);
      setReviewsSource('supabase');
      return { data: created, error: null };
    },
    []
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
    ratingByProduct,
    reviewsSource,
    loading,
    reloadReviews,
    submitReview,
  };
}
