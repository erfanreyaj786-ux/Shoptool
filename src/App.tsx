import React, {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Calculator, Moon, QrCode, Sun, WifiOff} from 'lucide-react';
import type {ActiveToolTab, ToolSettings} from './types/upi';
import {
  loadTheme,
  loadToolSettings,
  saveTheme,
  saveToolSettings,
  type ThemeMode,
} from './utils/storage';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {PWAInstallButton} from './components/PWAInstallButton';
import {DynamicQRTool} from './components/DynamicQRTool';
import {UnitCalculatorTool} from './components/UnitCalculatorTool';
import {ShopToolLogo} from './components/ShopToolLogo';

export default function App() {
  const [settings, setSettings] = useState<ToolSettings>(() => loadToolSettings());
  const [activeTab, setActiveTab] = useState<ActiveToolTab>('qr');
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [toast, setToast] = useState<string | null>(null);

  const isOnline = useOnlineStatus();

  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleSaveUpiId = (upiId: string) => {
    const updated: ToolSettings = {
      upiId,
      updatedAt: new Date().toISOString(),
    };
    setSettings(updated);
    saveToolSettings(updated);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FB] text-[#111827] dark:bg-[#071527] dark:text-[#F4F7FB]">
      {/* Dark Navy Hero Header Section (#0A2342) */}
      <header className="relative bg-[#0A2342] dark:bg-[#050E1B] rounded-b-[32px] pb-14 pt-4 sm:pb-16 sm:pt-5 overflow-hidden">
        {/* Subtle soft sky-blue diffused ambient shape */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[#DCEEFF]/[0.08] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-[#DCEEFF]/[0.06] blur-2xl"
        />

        <div className="relative mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 sm:px-6">
          <div className="flex items-center min-w-0">
            <ShopToolLogo onDark />
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton compact onDark />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/12 text-[#DCEEFF] hover:bg-white/20 transition-colors cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <Sun className="h-4.5 w-4.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Non-intrusive Offline Strip */}
      {!isOnline && (
        <div
          role="status"
          className="mx-auto mt-3 -mb-6 w-full max-w-5xl px-5 sm:px-6 relative z-20"
        >
          <div className="flex items-center gap-2 rounded-full bg-[#DCEEFF] px-4 py-2 text-xs font-medium text-[#0A2342]">
            <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Offline — Dynamic QR &amp; Unit Calculator work without internet.</span>
          </div>
        </div>
      )}

      {/* Floating White Rounded Cards Overlapping Dark Navy Header */}
      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-5 -mt-10 pb-28 sm:px-6 sm:-mt-11 lg:pb-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className={`${activeTab === 'qr' ? 'block' : 'hidden'} lg:block lg:col-span-7`}>
            <DynamicQRTool
              settings={settings}
              onSaveUpiId={handleSaveUpiId}
              onNotify={setToast}
            />
          </div>

          <div
            className={`${activeTab === 'calculator' ? 'block' : 'hidden'} lg:block lg:col-span-5`}
          >
            <UnitCalculatorTool />
          </div>
        </div>
      </main>

      {/* Minimalist White Bottom Navigation Bar:
          Active tab = dark navy pill with icon + label
          Inactive tab = grey icon only */}
      <nav
        role="tablist"
        aria-label="Select tool"
        className="fixed bottom-0 left-0 right-0 z-40 px-5 pb-4 pt-1 pb-safe lg:hidden pointer-events-none"
      >
        <div className="nav-float pointer-events-auto mx-auto flex h-[64px] max-w-[300px] items-center justify-around rounded-full px-2.5">
          <button
            type="button"
            role="tab"
            aria-label="Dynamic QR"
            aria-selected={activeTab === 'qr'}
            onClick={() => setActiveTab('qr')}
            className={`inline-flex h-[46px] items-center justify-center rounded-full transition-all duration-200 cursor-pointer ${
              activeTab === 'qr'
                ? 'btn-navy-pill gap-2 px-5 text-xs font-semibold'
                : 'w-[56px] text-[#6B7280] hover:text-[#111827] dark:text-[#8CA0B8] dark:hover:text-white'
            }`}
          >
            <QrCode className="h-5 w-5 shrink-0" aria-hidden="true" />
            {activeTab === 'qr' && (
              <span className="whitespace-nowrap">Dynamic QR</span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-label="Unit Calculator"
            aria-selected={activeTab === 'calculator'}
            onClick={() => setActiveTab('calculator')}
            className={`inline-flex h-[46px] items-center justify-center rounded-full transition-all duration-200 cursor-pointer ${
              activeTab === 'calculator'
                ? 'btn-navy-pill gap-2 px-5 text-xs font-semibold'
                : 'w-[56px] text-[#6B7280] hover:text-[#111827] dark:text-[#8CA0B8] dark:hover:text-white'
            }`}
          >
            <Calculator className="h-5 w-5 shrink-0" aria-hidden="true" />
            {activeTab === 'calculator' && (
              <span className="whitespace-nowrap">Unit Calculator</span>
            )}
          </button>
        </div>
      </nav>

      {/* Subtle Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{opacity: 0, y: 12}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: 8}}
            transition={{duration: 0.16}}
            className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 lg:bottom-auto lg:top-20 lg:left-auto lg:right-6 lg:translate-x-0 rounded-full bg-[#0A2342] px-5 py-2.5 text-xs font-semibold text-white shadow-lg dark:bg-[#DCEEFF] dark:text-[#0A2342] whitespace-nowrap max-w-[90vw] truncate"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
