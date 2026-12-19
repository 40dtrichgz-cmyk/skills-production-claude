import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase';
import type {
  AnnouncementDTO,
  CategoryDTO,
  FaqDTO,
  MePayload,
  PlanDTO,
  ProductDTO,
  ShowcaseItemDTO,
} from '../shared/types';

export type AppView =
  | 'home'
  | 'explore'
  | 'product'
  | 'map'
  | 'videostudio'
  | 'showcase'
  | 'how'
  | 'pricing'
  | 'studio'
  | 'admin';

export interface ToastItem {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'error';
}

interface AppContextValue {
  view: AppView;
  selectedSlug: string | null;
  navigate: (view: AppView, slug?: string | null) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  catalogQuery: string;
  setCatalogQuery: (q: string) => void;

  // Public bootstrap data
  loadingBootstrap: boolean;
  bootstrapError: string | null;
  products: ProductDTO[];
  categories: CategoryDTO[];
  plans: PlanDTO[];
  showcase: ShowcaseItemDTO[];
  faqs: FaqDTO[];
  announcement: AnnouncementDTO | null;
  stripeConfigured: boolean;
  refreshBootstrap: () => Promise<void>;

  // Auth & member data
  firebaseUser: User | null;
  authReady: boolean;
  me: MePayload | null;
  loadingMe: boolean;
  refreshMe: () => Promise<void>;
  handleSignIn: () => Promise<void>;
  handleSignOut: () => Promise<void>;
  toggleSaveProduct: (productId: number) => Promise<void>;
  startTrial: (productId: number) => Promise<boolean>;
  requestDownload: (productId: number) => Promise<void>;
  startCheckout: (planSlug: string) => Promise<void>;

  // Notifications
  toasts: ToastItem[];
  pushToast: (message: string, tone?: 'info' | 'success' | 'error') => void;
  dismissToast: (id: number) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<AppView>(() => {
    const params = new URLSearchParams(window.location.search);
    const v = params.get('view') as AppView | null;
    const valid: AppView[] = ['home', 'explore', 'product', 'map', 'videostudio', 'showcase', 'how', 'pricing', 'studio', 'admin'];
    return v && valid.includes(v) ? v : 'home';
  });
  const [selectedSlug, setSelectedSlug] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('slug');
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [catalogQuery, setCatalogQuery] = useState('');
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [loadingBootstrap, setLoadingBootstrap] = useState(true);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [plans, setPlans] = useState<PlanDTO[]>([]);
  const [showcase, setShowcase] = useState<ShowcaseItemDTO[]>([]);
  const [faqs, setFaqs] = useState<FaqDTO[]>([]);
  const [announcement, setAnnouncement] = useState<AnnouncementDTO | null>(null);
  const [stripeConfigured, setStripeConfigured] = useState(false);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [me, setMe] = useState<MePayload | null>(null);
  const [loadingMe, setLoadingMe] = useState(false);

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((nextView: AppView, slug: string | null = null) => {
    setView(nextView);
    setSelectedSlug(slug);
    const url = new URL(window.location.href);
    url.searchParams.set('view', nextView);
    if (slug && nextView === 'product') {
      url.searchParams.set('slug', slug);
    } else {
      url.searchParams.delete('slug');
    }
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const v = params.get('view') as AppView | null;
      const valid: AppView[] = ['home', 'explore', 'product', 'map', 'videostudio', 'showcase', 'how', 'pricing', 'studio', 'admin'];
      setView(v && valid.includes(v) ? v : 'home');
      setSelectedSlug(params.get('slug'));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshBootstrap = useCallback(async () => {
    setLoadingBootstrap(true);
    setBootstrapError(null);
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'ไม่สามารถโหลดข้อมูลแคตตาล็อกได้');
      }
      const data = await res.json();
      setProducts(data.products ?? []);
      setCategories(data.categories ?? []);
      setPlans(data.plans ?? []);
      setShowcase(data.showcase ?? []);
      setFaqs(data.faqs ?? []);
      setAnnouncement(data.announcement ?? null);
      setStripeConfigured(Boolean(data.stripeConfigured));
    } catch (err) {
      setBootstrapError(err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลแพลตฟอร์มได้');
    } finally {
      setLoadingBootstrap(false);
    }
  }, []);

  const refreshMe = useCallback(async () => {
    if (!auth.currentUser) {
      setMe(null);
      return;
    }
    setLoadingMe(true);
    try {
      const res = await authFetch('/api/me');
      if (!res.ok) {
        throw new Error('ไม่สามารถซิงก์ข้อมูลบัญชีได้');
      }
      const data = (await res.json()) as MePayload;
      setMe(data);
    } catch (err) {
      console.error('refreshMe error:', err);
      pushToast('ไม่สามารถโหลดข้อมูลบัญชี My Studio ได้', 'error');
    } finally {
      setLoadingMe(false);
    }
  }, [pushToast]);

  useEffect(() => {
    void refreshBootstrap();
  }, [refreshBootstrap]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        void refreshMe();
      } else {
        setMe(null);
      }
    });
    return () => unsub();
  }, [refreshMe]);

  const handleSignIn = useCallback(async () => {
    try {
      await signInWithGoogle();
      setAuthModalOpen(false);
      pushToast('เข้าสู่ระบบสำเร็จ', 'success');
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user') return;
      pushToast('ไม่สามารถเข้าสู่ระบบได้ กรุณาอนุญาตป๊อปอัปแล้วลองอีกครั้ง', 'error');
    }
  }, [pushToast]);

  const handleSignOut = useCallback(async () => {
    await logOut();
    setMe(null);
    pushToast('ออกจากระบบเรียบร้อยแล้ว', 'info');
    if (view === 'studio' || view === 'admin') {
      navigate('home');
    }
  }, [navigate, pushToast, view]);

  const toggleSaveProduct = useCallback(
    async (productId: number) => {
      if (!firebaseUser) {
        setAuthModalOpen(true);
        return;
      }
      try {
        const res = await authFetch(`/api/products/${productId}/save`, { method: 'POST' });
        if (!res.ok) {
          const b = await res.json().catch(() => ({}));
          throw new Error(b.error || 'ไม่สามารถอัปเดตรายการที่บันทึกได้');
        }
        const { saved } = await res.json();
        await refreshMe();
        pushToast(saved ? 'บันทึกทักษะไว้ใน My Studio แล้ว' : 'นำทักษะออกจากรายการที่บันทึกแล้ว', 'success');
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'ไม่สามารถบันทึกทักษะได้', 'error');
      }
    },
    [firebaseUser, pushToast, refreshMe],
  );

  const startTrial = useCallback(
    async (productId: number): Promise<boolean> => {
      if (!firebaseUser) {
        setAuthModalOpen(true);
        return false;
      }
      try {
        const res = await authFetch('/api/trials/start', {
          method: 'POST',
          body: JSON.stringify({ productId }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          pushToast(data.error || 'ไม่สามารถเปิดใช้สิทธิ์ทดลองฟรีได้', 'error');
          return false;
        }
        await refreshMe();
        pushToast('เปิดใช้สิทธิ์ทดลองฟรี Skills Map แล้ว สามารถดาวน์โหลดคู่มือเริ่มต้นได้ทันที', 'success');
        return true;
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'ไม่สามารถเปิดใช้สิทธิ์ทดลองฟรีได้', 'error');
        return false;
      }
    },
    [firebaseUser, pushToast, refreshMe],
  );

  const requestDownload = useCallback(
    async (productId: number) => {
      if (!firebaseUser) {
        setAuthModalOpen(true);
        return;
      }
      try {
        const res = await authFetch('/api/downloads/request', {
          method: 'POST',
          body: JSON.stringify({ productId }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          pushToast(data.error || 'บัญชีนี้ยังไม่มีสิทธิ์ดาวน์โหลดทักษะนี้', 'error');
          return;
        }
        // Trigger direct download of the signed short-lived URL
        const link = document.createElement('a');
        link.href = data.downloadUrl;
        link.download = data.fileName || 'skill-package.zip';
        document.body.appendChild(link);
        link.click();
        link.remove();

        pushToast(`เริ่มดาวน์โหลดแล้ว (${data.fileName})`, 'success');
        window.setTimeout(() => {
          void refreshMe();
        }, 1200);
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'ไม่สามารถเริ่มดาวน์โหลดได้', 'error');
      }
    },
    [firebaseUser, pushToast, refreshMe],
  );

  const startCheckout = useCallback(
    async (planSlug: string) => {
      if (!firebaseUser) {
        setAuthModalOpen(true);
        return;
      }
      try {
        const res = await authFetch('/api/billing/create-checkout-session', {
          method: 'POST',
          body: JSON.stringify({ planSlug }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          pushToast(data.error || 'ระบบชำระเงิน Stripe ยังไม่พร้อมใช้งาน', 'error');
          return;
        }
        if (data.url && typeof data.url === 'string' && data.url.startsWith('https://')) {
          window.location.assign(data.url);
        } else {
          pushToast('ไม่ได้รับลิงก์ชำระเงินจาก Stripe', 'error');
        }
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'ไม่สามารถเริ่มขั้นตอนชำระเงินได้', 'error');
      }
    },
    [firebaseUser, pushToast],
  );

  return (
    <AppContext.Provider
      value={{
        view,
        selectedSlug,
        navigate,
        searchOpen,
        setSearchOpen,
        catalogQuery,
        setCatalogQuery,
        loadingBootstrap,
        bootstrapError,
        products,
        categories,
        plans,
        showcase,
        faqs,
        announcement,
        stripeConfigured,
        refreshBootstrap,
        firebaseUser,
        authReady,
        me,
        loadingMe,
        refreshMe,
        handleSignIn,
        handleSignOut,
        toggleSaveProduct,
        startTrial,
        requestDownload,
        startCheckout,
        toasts,
        pushToast,
        dismissToast,
        authModalOpen,
        setAuthModalOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
