import React, { useEffect, useRef, useState } from 'react';
import { Download, Edit2, Plus, ShieldCheck, Trash2, Upload } from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  OperationType,
  db,
  handleFirestoreError,
} from '../firebase';
import { useStore } from '../context/StoreContext';
import {
  ConsultationPreferences,
  Enquiry,
  ExperienceLevel,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
} from '../types';
import { ProductVisual } from '../components/ProductVisual';

const EMPTY_PRODUCT: Product = {
  id: '',
  name: '',
  slug: '',
  category: 'Gel Nail Polishes',
  shortDescription: '',
  description: '',
  price: 38,
  rating: 4.9,
  reviewCount: 0,
  inStock: true,
  featured: false,
  bestSeller: false,
  experienceLevels: ['Beginner', 'Intermediate', 'Professional'],
  styles: ['Minimal'],
  nailShapes: ['Almond', 'Square', 'Oval'],
  variants: ['Standard'],
  images: ['/src/assets/images/product_gel_polish_set_1795845224188.jpg'],
  svgIllustration: 'gel-trio',
  specifications: ['HEMA-Free Studio Formula'],
  usageInstructions: 'Prep nail plate, cure base for 60s, apply thin coats, and seal with top coat.',
  compatibilityNotes: 'Compatible with 365nm–405nm UV/LED lamps.',
  compatibleCategories: ['UV/LED Nail Lamps'],
  complementaryProductIds: [],
  relatedProductIds: [],
  tags: ['gel', 'studio'],
};

export const AdminPage: React.FC = () => {
  const {
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    products,
    isUsingSeedFallback,
    seedCatalogToFirestore,
    saveProduct,
    removeProduct,
  } = useStore();

  const [tab, setTab] = useState<'products' | 'consultations' | 'enquiries'>('products');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [adminFeedback, setAdminFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [consultations, setConsultations] = useState<ConsultationPreferences[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);

  // Subscribe to consultations & enquiries ONLY when verified admin
  useEffect(() => {
    if (!isAdmin) return;

    const qCons = query(
      collection(db, 'consultations'),
      orderBy('updatedAt', 'desc')
    );
    const unsubCons = onSnapshot(
      qCons,
      (snap) => {
        setConsultations(
          snap.docs.map((d) => ({
            ...(d.data() as ConsultationPreferences),
            id: d.id,
          }))
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'consultations');
      }
    );

    const qEnq = query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'));
    const unsubEnq = onSnapshot(
      qEnq,
      (snap) => {
        setEnquiries(
          snap.docs.map((d) => ({
            ...(d.data() as Omit<Enquiry, 'id'>),
            id: d.id,
          }))
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'enquiries');
      }
    );

    return () => {
      unsubCons();
      unsubEnq();
    };
  }, [isAdmin]);

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-16 text-center text-sm text-[#63565C]">
        Checking studio authentication...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-6 py-16">
        <div className="bg-white border border-[#E6DEE4] rounded-2xl p-8 lg:p-10 text-center space-y-5">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#F8EFF3] text-[#8E3A59] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#1F171A]">
            Mehak Studio Admin Portal
          </h1>
          <p className="text-sm text-[#63565C] leading-relaxed">
            Sign in with the studio administrator Google account ({ADMIN_BOOTSTRAP_EMAIL}) to manage products, customer consultation preferences, and enquiries.
          </p>
          {user && !isAdmin && (
            <div className="p-3 bg-[#F3EFF2] border border-[#E6DEE4] rounded-lg text-xs text-[#1F171A] space-y-2">
              <p>
                Signed in as <strong>{user.email}</strong>, which does not have administrator permissions.
              </p>
              <button
                type="button"
                onClick={signOutUser}
                className="underline font-medium text-[#8E3A59]"
              >
                Sign out and switch account
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={signInWithGoogle}
            className="px-6 py-3 bg-[#1F171A] text-white text-sm font-medium rounded-lg hover:bg-[#3A2B30] transition-colors"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  const handleSeedCatalog = async () => {
    setSeeding(true);
    setAdminFeedback(null);
    try {
      await seedCatalogToFirestore();
      setAdminFeedback('Curated catalog synced to Firestore.');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveProductForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingProduct(true);
    setAdminFeedback(null);

    const slugBase = (editingProduct.slug || editingProduct.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const cleanId =
      editingProduct.id.trim() || `${slugBase}-${Date.now().toString(36)}`;

    try {
      await saveProduct(
        {
          ...editingProduct,
          id: cleanId,
          slug: slugBase || cleanId,
          price: Number(editingProduct.price) || 25,
          rating: Number(editingProduct.rating) || 4.8,
          reviewCount: Number(editingProduct.reviewCount) || 0,
        },
        isCreatingNew
      );
      setEditingProduct(null);
      setIsCreatingNew(false);
      setAdminFeedback(`Saved "${editingProduct.name}".`);
    } finally {
      setSavingProduct(false);
    }
  };

  const downloadJson = (filename: string, data: unknown) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportAllJson = () => {
    downloadJson('nail-hub-by-mehak-export.json', {
      exportedAt: new Date().toISOString(),
      products,
      consultations,
      enquiries,
    });
    setAdminFeedback('Exported full catalog, consultations, and enquiries as JSON.');
  };

  const handleImportProductsJson = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list: Product[] = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed.products)
          ? parsed.products
          : [];
      if (list.length === 0) {
        setAdminFeedback('No product array found in selected JSON file.');
        return;
      }
      let count = 0;
      for (const item of list) {
        if (!item.name || !item.category) continue;
        const cleanId =
          item.id ||
          item.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
        await saveProduct({ ...EMPTY_PRODUCT, ...item, id: cleanId }, true);
        count++;
      }
      setAdminFeedback(`Imported ${count} products from JSON into Firestore.`);
    } catch {
      setAdminFeedback('Invalid JSON file. Please check formatting and try again.');
    } finally {
      e.target.value = '';
    }
  };

  const handleEnquiryStatus = async (
    enquiryId: string,
    status: Enquiry['status']
  ) => {
    try {
      await updateDoc(doc(db, 'enquiries', enquiryId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${enquiryId}`);
    }
  };

  const handleDeleteEnquiry = async (enquiryId: string) => {
    try {
      await deleteDoc(doc(db, 'enquiries', enquiryId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `enquiries/${enquiryId}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E6DEE4]">
        <div>
          <p className="text-xs font-medium tracking-widest uppercase text-[#8E3A59]">
            Studio Management
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#1F171A]">
            Admin Dashboard
          </h1>
          <p className="text-xs text-[#63565C] mt-1">
            Signed in as {user.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isUsingSeedFallback && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedCatalog}
              className="px-4 py-2 text-xs font-medium bg-[#8E3A59] text-white rounded-lg hover:bg-[#742C47]"
            >
              {seeding ? 'Syncing...' : 'Publish Default Catalog to Firestore'}
            </button>
          )}
          <button
            type="button"
            onClick={handleExportAllJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E6DEE4] bg-white rounded-lg hover:bg-[#F3EFF2]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportProductsJson}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E6DEE4] bg-white rounded-lg hover:bg-[#F3EFF2]"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Import Products JSON</span>
          </button>
          <button
            type="button"
            onClick={signOutUser}
            className="px-4 py-2 text-xs font-medium border border-[#E6DEE4] bg-white rounded-lg hover:bg-[#F3EFF2]"
          >
            Sign Out
          </button>
        </div>
      </div>

      {adminFeedback && (
        <div className="px-4 py-3 bg-[#F8EFF3] border border-[#E6DEE4] rounded-lg text-xs text-[#1F171A] font-medium">
          {adminFeedback}
        </div>
      )}

      {/* Segmented Tabs */}
      <div className="inline-flex items-center gap-1 p-1 bg-[#F3EFF2] border border-[#E6DEE4] rounded-xl">
        <button
          type="button"
          onClick={() => setTab('products')}
          className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors tabular-nums ${
            tab === 'products' ? 'bg-white text-[#1F171A] shadow-xs' : 'text-[#63565C]'
          }`}
        >
          Products ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('consultations')}
          className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors tabular-nums ${
            tab === 'consultations' ? 'bg-white text-[#1F171A] shadow-xs' : 'text-[#63565C]'
          }`}
        >
          Customer Preferences ({consultations.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('enquiries')}
          className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors tabular-nums ${
            tab === 'enquiries' ? 'bg-white text-[#1F171A] shadow-xs' : 'text-[#63565C]'
          }`}
        >
          Enquiries ({enquiries.length})
        </button>
      </div>

      {/* TAB 1: Products */}
      {tab === 'products' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
              Catalog Inventory
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsCreatingNew(true);
                setEditingProduct({ ...EMPTY_PRODUCT });
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#1F171A] text-white text-xs font-medium rounded-lg hover:bg-[#3A2B30]"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>

          {editingProduct && (
            <form
              onSubmit={handleSaveProductForm}
              className="bg-white border border-[#E6DEE4] rounded-2xl p-6 space-y-5"
            >
              <h3 className="font-display text-2xl font-semibold text-[#1F171A]">
                {isCreatingNew ? 'Add New Product' : `Edit: ${editingProduct.name}`}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#1F171A]">Product Name</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E6DEE4] rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#1F171A]">Category</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value as ProductCategory,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E6DEE4] rounded-lg"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#1F171A]">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E6DEE4] rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[#1F171A]">Short Description</label>
                <input
                  type="text"
                  required
                  value={editingProduct.shortDescription}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      shortDescription: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E6DEE4] rounded-lg"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[#1F171A]">Full Description</label>
                <textarea
                  rows={3}
                  required
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E6DEE4] rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#1F171A]">
                    Variants (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.variants.join(', ')}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        variants: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E6DEE4] rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#1F171A]">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.tags.join(', ')}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        tags: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E6DEE4] rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#1F171A]">
                    Image Path or URL
                  </label>
                  <input
                    type="text"
                    value={editingProduct.images[0] || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        images: e.target.value.trim() ? [e.target.value.trim()] : [],
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E6DEE4] rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#1F171A]">
                    Compatibility Notes
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.compatibilityNotes}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        compatibilityNotes: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E6DEE4] rounded-lg"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingProduct.inStock}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, inStock: e.target.checked })
                    }
                  />
                  <span>In Stock</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingProduct.featured}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, featured: e.target.checked })
                    }
                  />
                  <span>Featured on Homepage</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingProduct.bestSeller}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, bestSeller: e.target.checked })
                    }
                  />
                  <span>Best Seller</span>
                </label>
                <div className="flex items-center gap-2">
                  <span>Experience:</span>
                  {(['Beginner', 'Intermediate', 'Professional'] as ExperienceLevel[]).map(
                    (lvl) => (
                      <label key={lvl} className="inline-flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={editingProduct.experienceLevels.includes(lvl)}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...editingProduct.experienceLevels, lvl]
                              : editingProduct.experienceLevels.filter((x) => x !== lvl);
                            setEditingProduct({
                              ...editingProduct,
                              experienceLevels: next.length ? next : ['Beginner'],
                            });
                          }}
                        />
                        <span>{lvl}</span>
                      </label>
                    )
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-5 py-2.5 bg-[#8E3A59] text-white text-xs font-medium rounded-lg hover:bg-[#742C47]"
                >
                  {savingProduct ? 'Saving...' : 'Save Product'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setIsCreatingNew(false);
                  }}
                  className="px-4 py-2.5 border border-[#E6DEE4] text-xs font-medium rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-[#E6DEE4] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF9FA] border-b border-[#E6DEE4] text-xs text-[#63565C]">
                  <tr>
                    <th className="py-3.5 px-4 font-medium">Product</th>
                    <th className="py-3.5 px-4 font-medium">Category</th>
                    <th className="py-3.5 px-4 font-medium">Price</th>
                    <th className="py-3.5 px-4 font-medium">Availability</th>
                    <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EFF2]">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-9 rounded overflow-hidden bg-[#F3EFF2] shrink-0">
                            <ProductVisual product={p} />
                          </div>
                          <div>
                            <p className="font-medium text-[#1F171A]">{p.name}</p>
                            <p className="text-xs text-[#63565C]">{p.variants.length} variants</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#63565C]">{p.category}</td>
                      <td className="py-3.5 px-4 font-semibold tabular-nums">
                        ${p.price.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        {p.inStock ? 'In Stock' : 'Out of Stock'}
                        {p.featured ? ' · Featured' : ''}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setIsCreatingNew(false);
                              setEditingProduct(p);
                            }}
                            aria-label={`Edit ${p.name}`}
                            className="p-2 text-[#63565C] hover:text-[#1F171A] border border-[#E6DEE4] rounded-lg"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeProduct(p.id)}
                            aria-label={`Delete ${p.name}`}
                            className="p-2 text-[#63565C] hover:text-[#8E3A59] border border-[#E6DEE4] rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Customer Preferences */}
      {tab === 'consultations' && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
            Saved Consultation Preferences
          </h2>
          {consultations.length === 0 ? (
            <div className="bg-white border border-[#E6DEE4] rounded-xl p-8 text-sm text-[#63565C]">
              No customer consultations have been submitted yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {consultations.map((c) => (
                <article
                  key={c.sessionId}
                  className="bg-white border border-[#E6DEE4] rounded-xl p-5 space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between text-[#63565C]">
                    <span className="font-semibold text-[#1F171A]">
                      {c.experienceLevel} · {c.recommendationAudience}
                    </span>
                    <span className="tabular-nums">{c.budgetTier}</span>
                  </div>
                  <p className="text-[#1F171A]">
                    <span className="text-[#63565C]">Interests: </span>
                    {c.productInterests.join(', ')}
                  </p>
                  <p className="text-[#1F171A]">
                    <span className="text-[#63565C]">Styles: </span>
                    {c.preferredStyles.join(', ')}
                  </p>
                  <p className="text-[#1F171A]">
                    <span className="text-[#63565C]">Shape &amp; Length: </span>
                    {c.nailLength} {c.nailShape} · {c.colorPalette}
                  </p>
                  <p className="text-[#63565C]">
                    Already owns: {c.ownedProducts.join(', ')}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Enquiries */}
      {tab === 'enquiries' && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
            Customer Enquiries &amp; Order Reservations
          </h2>
          {enquiries.length === 0 ? (
            <div className="bg-white border border-[#E6DEE4] rounded-xl p-8 text-sm text-[#63565C]">
              No customer enquiries recorded yet.
            </div>
          ) : (
            <div className="space-y-4">
              {enquiries.map((enq) => (
                <article
                  key={enq.id}
                  className="bg-white border border-[#E6DEE4] rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[#1F171A]">
                        {enq.subject}
                      </h3>
                      <p className="text-xs text-[#63565C]">
                        {enq.name} · {enq.email}
                        {enq.productInterest ? ` · ${enq.productInterest}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label="Enquiry status"
                        value={enq.status}
                        onChange={(e) =>
                          handleEnquiryStatus(
                            enq.id,
                            e.target.value as Enquiry['status']
                          )
                        }
                        className="px-3 py-1.5 text-xs border border-[#E6DEE4] rounded-lg bg-[#FAF9FA]"
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="resolved">Resolved</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteEnquiry(enq.id)}
                        aria-label="Delete enquiry"
                        className="p-1.5 text-[#63565C] hover:text-[#8E3A59] border border-[#E6DEE4] rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-[#1F171A] whitespace-pre-line leading-relaxed">
                    {enq.message}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
