import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import { SEED_PRODUCTS } from '../data/seedProducts';
import { CartItem, ConsultationPreferences, Product } from '../types';

const SESSION_STORAGE_KEY = 'nail_hub_consultation_session_id';
const CART_STORAGE_KEY = 'nail_hub_cart_items';

function getOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && existing.length >= 24 && /^[a-zA-Z0-9_-]+$/.test(existing)) {
      return existing;
    }
    const randomPart =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID().replace(/-/g, '')
        : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}_${Math.random().toString(36).slice(2)}`;
    const nextId = `nhm_${randomPart}`.slice(0, 40);
    localStorage.setItem(SESSION_STORAGE_KEY, nextId);
    return nextId;
  } catch {
    return `nhm_session_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  }
}

interface StoreContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  products: Product[];
  productsLoading: boolean;
  isUsingSeedFallback: boolean;
  seedCatalogToFirestore: () => Promise<void>;
  saveProduct: (product: Product, isNew: boolean) => Promise<void>;
  removeProduct: (productId: string) => Promise<void>;
  sessionId: string;
  savedConsultation: ConsultationPreferences | null;
  saveConsultation: (
    prefs: Omit<ConsultationPreferences, 'sessionId' | 'userId' | 'createdAt' | 'updatedAt'>
  ) => Promise<ConsultationPreferences>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, variant?: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, variant: string, quantity: number) => void;
  removeFromCart: (productId: string, variant: string) => void;
  clearCart: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);

  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);

  const [sessionId] = useState<string>(() => getOrCreateSessionId());
  const [savedConsultation, setSavedConsultation] = useState<ConsultationPreferences | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // Listen to Firebase Auth
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified) {
        if (nextUser.email === ADMIN_BOOTSTRAP_EMAIL) {
          setIsAdminDoc(true);
        } else {
          try {
            const snap = await getDoc(doc(db, 'admins', nextUser.uid));
            setIsAdminDoc(snap.exists());
          } catch {
            setIsAdminDoc(false);
          }
        }
      } else {
        setIsAdminDoc(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const isAdmin = Boolean(
    user &&
      user.emailVerified &&
      (user.email === ADMIN_BOOTSTRAP_EMAIL || isAdminDoc)
  );

  // Subscribe to Firestore products
  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('name', 'asc'));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const items: Product[] = snapshot.docs.map((d) => ({
          ...(d.data() as Omit<Product, 'id'>),
          id: d.id,
        }));
        setFirestoreProducts(items);
        setProductsLoading(false);
      },
      (err) => {
        setProductsLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'products');
      }
    );
    return () => unsub();
  }, []);

  // Load saved consultation for current session
  useEffect(() => {
    let active = true;
    async function loadSessionConsultation() {
      try {
        const snap = await getDoc(doc(db, 'consultations', sessionId));
        if (active && snap.exists()) {
          setSavedConsultation({
            ...(snap.data() as ConsultationPreferences),
            id: snap.id,
          });
        }
      } catch {
        // First visit or non-existent session doc is expected
      }
    }
    loadSessionConsultation();
    return () => {
      active = false;
    };
  }, [sessionId]);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const signOutUser = async () => {
    await signOut(auth);
  };

  const seedCatalogToFirestore = async () => {
    for (const item of SEED_PRODUCTS) {
      const { id, ...payload } = item;
      try {
        await setDoc(doc(db, 'products', id), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `products/${id}`);
      }
    }
  };

  const saveProduct = async (product: Product, isNew: boolean) => {
    const { id, createdAt, updatedAt, ...rest } = product;
    const targetRef = doc(db, 'products', id);
    try {
      await setDoc(targetRef, {
        ...rest,
        createdAt: isNew || !createdAt ? serverTimestamp() : createdAt,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `products/${id}`);
    }
  };

  const removeProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
    }
  };

  const saveConsultation = async (
    prefs: Omit<ConsultationPreferences, 'sessionId' | 'userId' | 'createdAt' | 'updatedAt'>
  ): Promise<ConsultationPreferences> => {
    const ref = doc(db, 'consultations', sessionId);
    const existingSnap = await getDoc(ref).catch(() => null);
    const currentUserId = user && user.emailVerified ? user.uid : null;

    const payload = {
      sessionId,
      userId: existingSnap?.exists()
        ? (existingSnap.data().userId ?? currentUserId)
        : currentUserId,
      experienceLevel: prefs.experienceLevel,
      productInterests: prefs.productInterests,
      preferredStyles: prefs.preferredStyles,
      budgetTier: prefs.budgetTier,
      ownedProducts: prefs.ownedProducts,
      targetProductId: prefs.targetProductId ?? null,
      nailShape: prefs.nailShape,
      nailLength: prefs.nailLength,
      colorPalette: prefs.colorPalette,
      recommendationAudience: prefs.recommendationAudience,
      recommendedProductIds: prefs.recommendedProductIds,
      createdAt: existingSnap?.exists() ? existingSnap.data().createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(ref, payload);
      const saved: ConsultationPreferences = {
        ...payload,
        id: sessionId,
      };
      setSavedConsultation(saved);
      return saved;
    } catch (err) {
      handleFirestoreError(
        err,
        existingSnap?.exists() ? OperationType.UPDATE : OperationType.CREATE,
        `consultations/${sessionId}`
      );
    }
  };

  const isUsingSeedFallback = !productsLoading && firestoreProducts.length === 0;
  const products = firestoreProducts.length > 0 ? firestoreProducts : SEED_PRODUCTS;

  const addToCart = (product: Product, variant?: string, quantity = 1) => {
    const chosenVariant = variant || product.variants[0] || 'Standard';
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.product.id === product.id && item.variant === chosenVariant
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity };
        return updated;
      }
      return [...prev, { product, variant: chosenVariant, quantity }];
    });
    setIsCartOpen(true);
  };

  const updateCartQuantity = (productId: string, variant: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, variant);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId && item.variant === variant
          ? { ...item, quantity }
          : item
      )
    );
  };

  const removeFromCart = (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.variant === variant))
    );
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        signInWithGoogle,
        signOutUser,
        products,
        productsLoading,
        isUsingSeedFallback,
        seedCatalogToFirestore,
        saveProduct,
        removeProduct,
        sessionId,
        savedConsultation,
        saveConsultation,
        cart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
