import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PRODUCT_TYPES, SOAPS } from '../data/soaps';
import { jyosDb } from '../lib/supabase';

function isMissingTableError(error) {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('could not find the table')
  );
}

function mapProductRow(row) {
  return {
    id: row.id,
    productType: row.product_type || 'soap',
    name: row.name,
    shortTag: row.short_tag || '',
    categories: Array.isArray(row.categories) ? row.categories : [],
    skinType: row.skin_type || '',
    price: Number(row.price),
    weight: row.weight || '',
    cureTime: row.cure_time || '',
    aroma: row.aroma || '',
    image: row.image || '/images/hero.jpg',
    summary: row.summary || '',
    whyLove: row.why_love || '',
    ingredients: Array.isArray(row.ingredients) ? row.ingredients : [],
    stockStatus: row.stock_status || 'in_stock',
    batchReadyLabel: row.batch_ready_label || 'Ready now',
    isActive: row.is_active !== false,
    deletedAt: row.deleted_at || null,
    sortOrder: row.sort_order ?? 0,
    updatedAt: row.updated_at || null,
    updatedBy: row.updated_by || null,
  };
}

function makeSlugId(name, existingIds) {
  const base =
    (name || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'product';
  if (!existingIds.has(base)) return base;
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base}-${suffix}`;
}

function normalizeIngredients(raw) {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  return String(raw || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildWritePayload(input, updatedBy) {
  const typeMeta = PRODUCT_TYPES[input.productType] || PRODUCT_TYPES.soap;
  return {
    product_type: input.productType || 'soap',
    name: (input.name || '').trim(),
    short_tag: (input.shortTag || '').trim() || typeMeta.label,
    categories: Array.isArray(input.categories) ? input.categories : [],
    skin_type: (input.skinType || '').trim() || 'All Skin Types',
    price: Math.max(0, Math.round(Number(input.price) || 0)),
    weight: (input.weight || '').trim() || typeMeta.defaultWeight,
    cure_time: (input.cureTime || '').trim() || typeMeta.defaultCureTime,
    aroma: (input.aroma || '').trim() || 'Natural botanical',
    image: (input.image || '').trim() || typeMeta.defaultImage || '/images/hero.jpg',
    summary: (input.summary || '').trim(),
    why_love: (input.whyLove || '').trim() || (input.summary || '').trim(),
    ingredients: normalizeIngredients(input.ingredients),
    stock_status: input.stockStatus || 'in_stock',
    batch_ready_label: (input.batchReadyLabel || '').trim() || 'Ready now',
    updated_at: new Date().toISOString(),
    updated_by: updatedBy || null,
  };
}

export function useCatalog(authKey = 'anon') {
  const tableRef = useRef('products');
  const [catalogTable, setCatalogTable] = useState('products');
  const [products, setProducts] = useState(SOAPS);
  const [catalogSource, setCatalogSource] = useState('fallback');
  const [loading, setLoading] = useState(Boolean(jyosDb));

  const reloadCatalog = useCallback(async () => {
    if (!jyosDb) {
      setProducts(SOAPS);
      setCatalogSource('fallback');
      setLoading(false);
      return;
    }

    setLoading(true);
    let activeTable = tableRef.current;
    let { data, error } = await jyosDb
      .from(activeTable)
      .select('*')
      .order('sort_order', { ascending: true });

    if (error && activeTable === 'products' && isMissingTableError(error)) {
      activeTable = 'soaps';
      const fallbackRes = await jyosDb
        .from('soaps')
        .select('*')
        .order('sort_order', { ascending: true });
      data = fallbackRes.data;
      error = fallbackRes.error;
    }

    if (error || !Array.isArray(data) || data.length === 0) {
      setProducts(SOAPS);
      setCatalogSource('fallback');
      setLoading(false);
      return;
    }

    tableRef.current = activeTable;
    setCatalogTable(activeTable);
    setProducts(data.map(mapProductRow));
    setCatalogSource('supabase');
    setLoading(false);
  }, []);

  useEffect(() => {
    reloadCatalog();
  }, [reloadCatalog, authKey]);

  const addProduct = useCallback(
    async (input, updatedBy) => {
      if (!jyosDb) {
        return {
          error: new Error(
            'Supabase is not configured. Check your environment variables.'
          ),
        };
      }

      const existingIds = new Set(products.map((p) => p.id));
      const id = makeSlugId(input.name, existingIds);
      const maxSortOrder = products.reduce(
        (max, p) => Math.max(max, Number(p.sortOrder) || 0),
        0
      );

      const payload = {
        id,
        ...buildWritePayload(input, updatedBy),
        is_active: true,
        deleted_at: null,
        sort_order: maxSortOrder + 1,
      };

      const { data, error } = await jyosDb
        .from(tableRef.current)
        .insert(payload)
        .select('*')
        .single();

      if (error) {
        return { error };
      }

      const created = mapProductRow(data);
      setProducts((prev) => [...prev, created]);
      setCatalogSource('supabase');
      return { data: created, error: null };
    },
    [products]
  );

  const updateProduct = useCallback(async (id, input, updatedBy) => {
    if (!jyosDb) {
      return {
        error: new Error(
          'Supabase is not configured. Check your environment variables.'
        ),
      };
    }

    const payload = buildWritePayload(input, updatedBy);

    const { data, error } = await jyosDb
      .from(tableRef.current)
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return { error };
    }

    const updated = mapProductRow(data);
    setProducts((prev) => prev.map((item) => (item.id === id ? updated : item)));
    setCatalogSource('supabase');
    return { data: updated, error: null };
  }, []);

  const setProductActive = useCallback(async (id, nextIsActive, updatedBy) => {
    if (!jyosDb) {
      return {
        error: new Error(
          'Supabase is not configured. Check your environment variables.'
        ),
      };
    }

    const payload = {
      is_active: Boolean(nextIsActive),
      deleted_at: nextIsActive ? null : new Date().toISOString(),
      updated_at: new Date().toISOString(),
      updated_by: updatedBy || null,
    };

    const { data, error } = await jyosDb
      .from(tableRef.current)
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return { error };
    }

    const updated = mapProductRow(data);
    setProducts((prev) => prev.map((item) => (item.id === id ? updated : item)));
    setCatalogSource('supabase');
    return { data: updated, error: null };
  }, []);

  const activeProducts = useMemo(
    () => products.filter((item) => item.isActive !== false),
    [products]
  );

  return {
    products,
    activeProducts,
    soaps: activeProducts,
    catalogSource,
    catalogTable,
    loading,
    reloadCatalog,
    addProduct,
    updateProduct,
    setProductActive,
  };
}
