import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PRODUCT_TYPES, SOAPS } from '../data/soaps';
import { jyosDb } from '../lib/supabase';

const LEGACY_PUBLIC_PRODUCT_COLUMNS =
  'id, product_type, name, short_tag, categories, skin_type, price, weight, cure_time, aroma, image, summary, why_love, ingredients, stock_status, batch_ready_label, is_active, sort_order';
const LEGACY_ADMIN_PRODUCT_COLUMNS = `${LEGACY_PUBLIC_PRODUCT_COLUMNS}, deleted_at, updated_at, updated_by`;
const PUBLIC_PRODUCT_COLUMNS = `${LEGACY_PUBLIC_PRODUCT_COLUMNS}, is_most_loved`;
const ADMIN_PRODUCT_COLUMNS = `${PUBLIC_PRODUCT_COLUMNS}, deleted_at, updated_at, updated_by`;

function isMissingColumnError(error) {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '').toLowerCase();
  return code === '42703' || msg.includes('is_most_loved');
}

function validateImageUrl(raw) {
  const value = (raw || '').trim();
  if (!value) return '/images/hero.jpg';
  if (value.startsWith('/images/') && !value.includes('..')) {
    return value;
  }
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    // invalid URL
  }
  return null;
}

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
    isMostLoved: Boolean(row.is_most_loved),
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

function buildWritePayload(input, safeImage) {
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
    image: safeImage || typeMeta.defaultImage || '/images/hero.jpg',
    summary: (input.summary || '').trim(),
    why_love: (input.whyLove || '').trim() || (input.summary || '').trim(),
    ingredients: normalizeIngredients(input.ingredients),
    stock_status: input.stockStatus || 'in_stock',
    batch_ready_label: (input.batchReadyLabel || '').trim() || 'Ready now',
  };
}

export function useCatalog(authKey = 'anon') {
  const isSignedIn = Boolean(authKey && authKey !== 'anon');
  const selectColumns = isSignedIn ? ADMIN_PRODUCT_COLUMNS : PUBLIC_PRODUCT_COLUMNS;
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
      .select(selectColumns)
      .order('sort_order', { ascending: true });

    if (error && isMissingColumnError(error)) {
      const legacyColumns = isSignedIn
        ? LEGACY_ADMIN_PRODUCT_COLUMNS
        : LEGACY_PUBLIC_PRODUCT_COLUMNS;
      const legacyRes = await jyosDb
        .from(activeTable)
        .select(legacyColumns)
        .order('sort_order', { ascending: true });
      data = legacyRes.data;
      error = legacyRes.error;
    }

    if (error && activeTable === 'products' && isMissingTableError(error)) {
      activeTable = 'soaps';
      const fallbackRes = await jyosDb
        .from('soaps')
        .select(selectColumns)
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
  }, [selectColumns]);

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

      const safeImage = validateImageUrl(input.image);
      if (!safeImage) {
        return {
          error: new Error(
            'Image URL must be a local /images/... path or an https:// URL.'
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
        ...buildWritePayload(input, safeImage),
        is_active: true,
        deleted_at: null,
        sort_order: maxSortOrder + 1,
      };

      const { data, error } = await jyosDb
        .from(tableRef.current)
        .insert(payload)
        .select(ADMIN_PRODUCT_COLUMNS)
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

    const safeImage = validateImageUrl(input.image);
    if (!safeImage) {
      return {
        error: new Error(
          'Image URL must be a local /images/... path or an https:// URL.'
        ),
      };
    }

    const payload = buildWritePayload(input, safeImage);

    const { data, error } = await jyosDb
      .from(tableRef.current)
      .update(payload)
      .eq('id', id)
      .select(ADMIN_PRODUCT_COLUMNS)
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

    const existingProduct = products.find((item) => item.id === id);
    const payload = {
      is_active: Boolean(nextIsActive),
      deleted_at: nextIsActive ? null : new Date().toISOString(),
    };
    if (!nextIsActive && existingProduct?.isMostLoved) {
      payload.is_most_loved = false;
    }

    const { data, error } = await jyosDb
      .from(tableRef.current)
      .update(payload)
      .eq('id', id)
      .select(ADMIN_PRODUCT_COLUMNS)
      .single();

    if (error) {
      return { error };
    }

    const updated = mapProductRow(data);
    setProducts((prev) => prev.map((item) => (item.id === id ? updated : item)));
    setCatalogSource('supabase');
    return { data: updated, error: null };
  }, [products]);

  const setMostLovedProduct = useCallback(async (productId) => {
    if (!jyosDb) {
      return {
        error: new Error(
          'Supabase is not configured. Check your environment variables.'
        ),
      };
    }

    const { error } = await jyosDb.rpc('set_most_loved_product', {
      target_product_id: productId,
    });

    if (error) {
      return { error };
    }

    setProducts((prev) =>
      prev.map((item) => ({
        ...item,
        isMostLoved: item.id === productId,
      }))
    );
    setCatalogSource('supabase');
    return { error: null };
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
    setMostLovedProduct,
  };
}
