import { useCallback, useEffect, useState } from 'react';
import { SOAPS } from '../data/soaps';
import { jyosDb } from '../lib/supabase';

function mapSoapRow(row) {
  return {
    id: row.id,
    name: row.name,
    shortTag: row.short_tag,
    categories: Array.isArray(row.categories) ? row.categories : [],
    skinType: row.skin_type,
    price: Number(row.price),
    weight: row.weight,
    cureTime: row.cure_time,
    aroma: row.aroma,
    image: row.image,
    summary: row.summary,
    whyLove: row.why_love,
    ingredients: Array.isArray(row.ingredients) ? row.ingredients : [],
    stockStatus: row.stock_status || 'in_stock',
    batchReadyLabel: row.batch_ready_label || 'Ready now',
    sortOrder: row.sort_order ?? 0,
    updatedAt: row.updated_at || null,
    updatedBy: row.updated_by || null,
  };
}

export function useCatalog() {
  const [soaps, setSoaps] = useState(SOAPS);
  const [catalogSource, setCatalogSource] = useState('fallback');
  const [loading, setLoading] = useState(Boolean(jyosDb));

  const reloadCatalog = useCallback(async () => {
    if (!jyosDb) {
      setSoaps(SOAPS);
      setCatalogSource('fallback');
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await jyosDb
      .from('soaps')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error || !Array.isArray(data) || data.length === 0) {
      setSoaps(SOAPS);
      setCatalogSource('fallback');
      setLoading(false);
      return;
    }

    setSoaps(data.map(mapSoapRow));
    setCatalogSource('supabase');
    setLoading(false);
  }, []);

  useEffect(() => {
    reloadCatalog();
  }, [reloadCatalog]);

  const updateSoap = useCallback(
    async (id, { price, stockStatus, batchReadyLabel, summary }, updatedBy) => {
      if (!jyosDb) {
        return {
          error: new Error(
            'Supabase is not configured. Check your environment variables.'
          ),
        };
      }

      const payload = {
        price: Math.max(0, Math.round(Number(price) || 0)),
        stock_status: stockStatus,
        batch_ready_label: (batchReadyLabel || '').trim() || 'Ready now',
        summary: (summary || '').trim(),
        updated_at: new Date().toISOString(),
        updated_by: updatedBy || null,
      };

      const { data, error } = await jyosDb
        .from('soaps')
        .update(payload)
        .eq('id', id)
        .select('*')
        .single();

      if (error) {
        return { error };
      }

      const updated = mapSoapRow(data);
      setSoaps((prev) => prev.map((soap) => (soap.id === id ? updated : soap)));
      setCatalogSource('supabase');
      return { data: updated, error: null };
    },
    []
  );

  return {
    soaps,
    catalogSource,
    loading,
    reloadCatalog,
    updateSoap,
  };
}
