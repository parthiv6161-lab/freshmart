"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "@react-three/drei";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Check, MapPin, Sparkles } from "lucide-react";
import { CameraViewButton } from "@/components/CameraViewButton";
import { CategoryNavigation } from "@/components/CategoryNavigation";
import { MovementControls } from "@/components/MovementControls";
import { ProductDetail } from "@/components/ProductDetail";
import { ProductPanel } from "@/components/ProductPanel";
import { SceneErrorBoundary } from "@/components/SceneErrorBoundary";
import { ShoppingTutorial, TutorialHelpButton } from "@/components/ShoppingTutorial";
import { StoreFallback } from "@/components/StoreFallback";
import { categoryById, isCategoryId, type CategoryId, type Vec3 } from "@/lib/categories";
import { useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import type { Product } from "@/lib/products";
import { packTrolley } from "@/lib/trolleyPacking";
import {
  createStoreControls,
  cycleCameraMode,
  getStoreView,
  getViewControls,
  navigateToCategory,
  type CameraMode,
  type StoreControls,
} from "@/lib/storeNavigation";

const SupermarketScene = dynamic(
  () => import("@/components/three/SupermarketScene"),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 flex items-center justify-center bg-[#E9DFCA]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-forest-200 border-t-forest" />
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-forest-500">
            Preparing aisles
          </p>
        </div>
      </div>
    ),
  },
);

const TUTORIAL_STORAGE_KEY = "freshmart-tutorial-seen";

export function SupermarketExperience({ initialCategory }: { initialCategory?: CategoryId | null }) {
  const router = useRouter();
  const initialCategoryId = isCategoryId(initialCategory) ? initialCategory : null;
  const [activeCategory, setActiveCategory] = useState<CategoryId | null>(initialCategoryId);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [tutorialChecked, setTutorialChecked] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cameraMode, setCameraMode] = useState<CameraMode>("third");
  const [sceneReady, setSceneReady] = useState(false);
  const [webglSupported, setWebglSupported] = useState<boolean | null>(null);
  const [sceneFailed, setSceneFailed] = useState(false);
  const initialView = useMemo(() => getStoreView(null), []);
  const initialControls = useMemo(() => getViewControls(initialView), [initialView]);
  const controlsRef = useRef<StoreControls>(
    createStoreControls(initialView.trolley, initialControls.yaw, initialControls.camera),
  );
  const initialNavigationRef = useRef(false);
  const lastCollectionRef = useRef({ id: "", at: 0 });
  const { active: assetsLoading, progress } = useProgress();
  const { getProductById } = useCatalog();
  const {
    lines,
    trolleyItems,
    flyingItems,
    count,
    subtotal,
    total,
    addToCart,
    clearFlyingItem,
    lastAddedId,
    clearLastAdded,
  } = useCart();
  const trolleyPlan = useMemo(() => packTrolley(trolleyItems), [trolleyItems]);

  const activeCategoryData = activeCategory ? categoryById[activeCategory] : null;
  const selectedCartQuantity = selectedProduct
    ? lines.find((line) => line.productId === selectedProduct.id)?.quantity ?? 0
    : 0;

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      (window as unknown as { __freshmartControls?: StoreControls }).__freshmartControls =
        controlsRef.current;
    }
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      (window as unknown as { __freshmartCart?: Record<string, unknown> }).__freshmartCart = {
        lines,
        trolleyItems,
        flyingItems,
        count,
        subtotal,
        total,
      };
    }
  }, [lines, trolleyItems, flyingItems, count, subtotal, total]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      (window as unknown as { __freshmartTrolley?: Record<string, unknown> }).__freshmartTrolley = {
        placements: trolleyPlan.placements,
        overflow: trolleyPlan.overflow,
        unitCount: trolleyPlan.unitCount,
        capacitySlots: trolleyPlan.capacitySlots,
      };
    }
  }, [trolleyPlan]);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    const supported = Boolean(
      canvas.getContext("webgl2") ?? canvas.getContext("webgl"),
    );
    setWebglSupported(supported);
    try {
      setTutorialOpen(window.localStorage.getItem(TUTORIAL_STORAGE_KEY) !== "1");
    } catch {
      setTutorialOpen(true);
    }
    setTutorialChecked(true);
  }, []);

  useEffect(() => {
    if (initialNavigationRef.current || !initialCategoryId) return;
    initialNavigationRef.current = true;
    navigateToCategory(controlsRef.current, initialCategoryId, null);
  }, [initialCategoryId]);

  const handleCategorySelect = useCallback(
    (id: CategoryId | null) => {
      navigateToCategory(controlsRef.current, id, activeCategory);
      setActiveCategory(id);
      if (typeof window !== "undefined") {
        const url = id ? `/shop?category=${id}` : "/shop";
        window.history.replaceState(null, "", url);
      }
    },
    [activeCategory],
  );

  const handleCycleCamera = useCallback(() => {
    setCameraMode(cycleCameraMode(controlsRef.current));
  }, []);

  const handleOpenCart = useCallback(() => {
    router.push("/cart");
  }, [router]);

  const handleSelectFromShelf = useCallback(
    (product: Product, position: Vec3) => {
      const now = performance.now();
      if (lastCollectionRef.current.id === product.id && now - lastCollectionRef.current.at < 320) {
        return;
      }
      lastCollectionRef.current = { id: product.id, at: now };
      setSelectedProduct(product);
      handleCategorySelect(product.category);
      addToCart(product, 1, [position[0], position[1] + 0.34, position[2]]);
    },
    [addToCart, handleCategorySelect],
  );

  const handleSelectFromPanel = useCallback((product: Product) => {
    setSelectedProduct((current) => (current?.id === product.id ? null : product));
  }, []);

  const handleAdd = useCallback(
    (product: Product, quantity = 1) => addToCart(product, quantity),
    [addToCart],
  );

  const handleDismissTutorial = useCallback((remember: boolean) => {
    setTutorialOpen(false);
    if (!remember) return;
    try {
      window.localStorage.setItem(TUTORIAL_STORAGE_KEY, "1");
    } catch {
      setTutorialOpen(false);
    }
  }, []);

  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const handleFlyingComplete = useCallback(
    (id: string) => clearFlyingItem(id),
    [clearFlyingItem],
  );
  const handleSceneError = useCallback(() => setSceneFailed(true), []);

  useEffect(() => {
    if (!lastAddedId) return;
    const timer = window.setTimeout(clearLastAdded, 2400);
    return () => window.clearTimeout(timer);
  }, [lastAddedId, clearLastAdded]);

  const lastAddedProduct = lastAddedId ? getProductById(lastAddedId) : null;
  const showFallback = webglSupported === false || sceneFailed;
  const showLoading =
    !showFallback && (webglSupported === null || !sceneReady || assetsLoading);

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#E9E3D6]">
      <div className="absolute inset-0 isolate z-0">
        {showFallback ? (
          <StoreFallback />
        ) : webglSupported ? (
          <SceneErrorBoundary fallback={<StoreFallback />} onError={handleSceneError}>
            <SupermarketScene
              activeCategory={activeCategory}
              selectedProductId={selectedProduct?.id ?? null}
              view={initialView}
              trolleyPlan={trolleyPlan}
              flyingItems={flyingItems}
              controlsRef={controlsRef}
              onSelectProduct={handleSelectFromShelf}
              onFlyingComplete={handleFlyingComplete}
              onReady={handleSceneReady}
              onOpenCart={handleOpenCart}
            />
          </SceneErrorBoundary>
        ) : null}
      </div>

      {!showFallback && (
        <>
          <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#0C2918]/12 via-transparent to-[#0C2918]/22" />

          <div className="pointer-events-none absolute left-3 top-[84px] z-20 max-w-[240px] lg:left-6 lg:top-24 lg:max-w-[280px]">
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.5 }}
              className="glass rounded-2xl px-3.5 py-2.5 shadow-sm"
            >
              <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-forest-400">
                <MapPin size={11} /> {activeCategoryData ? "Aisle view" : "Store overview"}
              </p>
              <p className="mt-0.5 font-display text-sm font-black text-forest-800">
                {activeCategoryData ? activeCategoryData.name : "Welcome to Freshmart"}
              </p>
            </motion.div>
          </div>

          <ProductPanel
            category={activeCategoryData}
            selectedProductId={selectedProduct?.id ?? null}
            onSelect={handleSelectFromPanel}
            onAdd={(product) => handleAdd(product, 1)}
          />

          <ProductDetail
            product={selectedProduct}
            cartQuantity={selectedCartQuantity}
            onClose={() => setSelectedProduct(null)}
          />

          <MovementControls controlsRef={controlsRef} paused={tutorialOpen} />

          <TutorialHelpButton onClick={() => setTutorialOpen(true)} />

          <CameraViewButton mode={cameraMode} onClick={handleCycleCamera} />

          <div className="pointer-events-none absolute inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-2 sm:px-3">
            <CategoryNavigation
              activeCategory={activeCategory}
              onSelect={handleCategorySelect}
            />
          </div>

          <div className="pointer-events-none absolute bottom-[132px] right-4 z-30 hidden text-right lg:block">
            <p className="flex items-center justify-end gap-1.5 rounded-full border border-forest-100 bg-[#FFFDF7] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-forest-700 shadow-md">
              <Sparkles size={12} /> Tap any product on a shelf
            </p>
          </div>
        </>
      )}

      <AnimatePresence>
        {showLoading && (
          <motion.div
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-[#E9E3D6]"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
              className="h-12 w-12 rounded-full border-[3px] border-forest-200 border-t-forest"
            />
            <p className="mt-4 text-[11px] font-black uppercase tracking-[0.24em] text-forest-500">
              Building your supermarket
            </p>
            <p className="mt-1 text-[10px] font-semibold text-forest-400">
              {Math.round(progress)}% of aisle details loaded
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <ShoppingTutorial
        open={tutorialChecked && !showFallback && !showLoading && tutorialOpen}
        onDismiss={handleDismissTutorial}
      />

      <AnimatePresence>
        {lastAddedProduct && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            className="pointer-events-none absolute left-1/2 top-[88px] z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-forest px-4 py-2 text-xs font-bold text-white shadow-lg"
          >
            <Check size={14} className="text-lime-300" /> Added to cart · {lastAddedProduct.name}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {trolleyPlan.overflow > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            className="pointer-events-none absolute left-1/2 top-[130px] z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-amber-200 bg-[#FFF8E8] px-4 py-2 text-xs font-bold text-amber-800 shadow-lg"
          >
            <AlertTriangle size={14} /> Trolley full · {trolleyPlan.overflow}{" "}
            {trolleyPlan.overflow === 1 ? "item" : "items"} waiting
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
