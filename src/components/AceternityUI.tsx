import React from 'react';
import { Car, Flame, Home, MessageCircle, Plus } from 'lucide-react';
import {
  GlassLens,
  PortalGlassButton,
  PortalGlassCard,
  PortalGlassTabs,
  PortalOpticalCard,
  usePortalGlassMode,
} from './PortalGlass';

/**
 * Legacy SVG filter mount retained as no-op because WebGL2 GlassStyles handles optical refraction.
 */
export const LiquidGlassSvgFilters: React.FC = () => null;

export interface SpotlightGlareCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  variant?: 'spotlight' | 'glare' | 'citizen-id' | 'vehicle';
  enableTilt?: boolean;
  maxTilt?: number;
  spotlightColor?: string;
}

/**
 * Uses genuine WebGL2 GlassCard on featured hero cards (`citizen-id`) and lightweight
 * pure-CSS PortalOpticalCard on repeatable list cards so scrolling stays fluid with <= 2 WebGL contexts.
 */
export const SpotlightGlareCard: React.FC<SpotlightGlareCardProps> = ({
  children,
  className = '',
  style,
  onClick,
  variant = 'spotlight',
  spotlightColor,
}) => {
  const { liteMode, androidM3E } = usePortalGlassMode();

  if (variant === 'citizen-id' && !liteMode && !androidM3E) {
    return (
      <PortalGlassCard
        blur={12}
        tint={0.58}
        onClick={onClick}
        className={`!rounded-[24px] !p-0 overflow-hidden border border-black/[0.08] dark:border-white/[0.16] ${className}`}
        style={style}
      >
        {children}
      </PortalGlassCard>
    );
  }

  return (
    <PortalOpticalCard
      interactive={Boolean(onClick) || variant !== 'spotlight'}
      spotlightColor={spotlightColor}
      className={className}
      style={style}
      onClick={onClick}
    >
      {children}
    </PortalOpticalCard>
  );
};

export interface AnimatedTabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: number | string;
  tone?: 'primary' | 'announcement' | 'success' | 'info';
}

export interface AnimatedTabsProps {
  tabs: AnimatedTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  variant?: 'pill' | 'segmented';
  fullWidth?: boolean;
  size?: 'sm' | 'md';
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Delegates tabs to official WebGL2 GlassTabs with sliding magnifying lens.
 */
export const AnimatedTabs: React.FC<AnimatedTabsProps> = ({
  tabs,
  activeId,
  onChange,
  fullWidth = false,
  size = 'md',
  className = '',
  style,
}) => {
  const activeTab = tabs.find((t) => t.id === activeId);
  const highlightClassName =
    activeTab?.tone === 'announcement'
      ? 'bg-gradient-to-r from-amber-500/90 to-orange-500/90 text-white'
      : 'bg-white dark:bg-white/15';

  return (
    <div style={style} className={fullWidth ? 'w-full' : 'inline-flex'}>
      <PortalGlassTabs
        aria-label="タブ切り替え"
        value={activeId}
        onValueChange={onChange}
        size={size === 'sm' ? 'sm' : 'md'}
        highlightClassName={highlightClassName}
        className={`${fullWidth ? 'w-full justify-between [&_button]:flex-1' : ''} ${className}`}
        options={tabs.map((tab) => ({
          value: tab.id,
          icon: tab.icon,
          label: (
            <span className="inline-flex items-center gap-1.5">
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge !== null && tab.badge !== '' && (
                <span className="inline-flex min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-white">
                  {tab.badge}
                </span>
              )}
            </span>
          ),
        }))}
      />
    </div>
  );
};

export interface FloatingDockProps {
  activeView: string;
  onSelectView: (view: 'home' | 'garage' | 'timeline' | 'messages') => void;
  onPlusClick: () => void;
  unreadDmCount: number;
  onHaptic?: () => void;
}

/**
 * Floating iOS 26 Liquid Glass mobile dock: sliding magnifying GlassLens over the active
 * navigation pill + progressive blur bottom scrim + detached Liquid Glass "+" trigger.
 */
export const FloatingDock: React.FC<FloatingDockProps> = ({
  activeView,
  onSelectView,
  onPlusClick,
  unreadDmCount,
  onHaptic,
}) => {
  const { liteMode, androidM3E } = usePortalGlassMode();
  const normalizedView = activeView === 'intro' ? 'home' : activeView;
  const dockKeys = ['home', 'garage', 'timeline', 'messages'] as const;
  const hasActiveDockTab = (dockKeys as readonly string[]).includes(normalizedView);

  const items: {
    key: 'home' | 'garage' | 'timeline' | 'messages';
    label: string;
    Icon: React.ComponentType<{ size?: number; strokeWidth?: number; fill?: string }>;
    badge?: number;
  }[] = [
    { key: 'home', label: 'ホーム', Icon: Home },
    { key: 'garage', label: 'ガレージ', Icon: Car },
    { key: 'timeline', label: 'TL', Icon: Flame },
    { key: 'messages', label: 'DM', Icon: MessageCircle, badge: unreadDmCount },
  ];

  const handleSelect = (target: 'home' | 'garage' | 'timeline' | 'messages') => {
    onHaptic?.();
    onSelectView(target);
  };

  if (androidM3E) {
    return (
      <nav className="mobile-bottom-nav" aria-label="モバイルナビゲーション">
        {items.slice(0, 2).map(({ key, label, Icon }) => {
          const isActive = normalizedView === key;
          return (
            <button
              key={key}
              type="button"
              className={`mobile-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => handleSelect(key)}
            >
              <Icon size={22} fill={isActive ? 'currentColor' : 'none'} strokeWidth={isActive ? 2.4 : 1.8} />
              <span>{label}</span>
            </button>
          );
        })}
        <button type="button" className="mobile-nav-plus-btn" onClick={onPlusClick} aria-label="新規アクション">
          <Plus size={24} strokeWidth={2.75} />
        </button>
        {items.slice(2).map(({ key, label, Icon, badge }) => {
          const isActive = normalizedView === key;
          return (
            <button
              key={key}
              type="button"
              className={`mobile-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => handleSelect(key)}
            >
              <span className="relative inline-flex">
                <Icon size={22} fill={isActive ? 'currentColor' : 'none'} strokeWidth={isActive ? 2.4 : 1.8} />
                {badge !== undefined && badge > 0 && (
                  <span className="ag-dock-badge">{badge > 9 ? '9+' : badge}</span>
                )}
              </span>
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="portal-floating-dock-wrap progressive-blur-bottom">
      <nav className="portal-floating-dock" aria-label="モバイルナビゲーション">
        <div
          role="radiogroup"
          aria-label="主要ビュー"
          data-glass-host=""
          className="relative isolate flex flex-1 items-center justify-between gap-1 rounded-full border border-white/75 bg-white/75 p-1 shadow-[0_14px_34px_rgba(15,23,42,0.14)] backdrop-blur-xl dark:border-white/15 dark:bg-neutral-900/75 dark:shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
        >
          {!liteMode && (
            <GlassLens value={hasActiveDockTab ? normalizedView : null} orientation="horizontal" />
          )}
          {items.map(({ key, label, Icon, badge }) => {
            const selected = normalizedView === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => handleSelect(key)}
                className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-1.5 px-2 text-[10px] font-bold transition-colors outline-none select-none [[data-glass-moving]_&]:transition-none ${
                  selected
                    ? 'text-[#007aff] dark:text-[#38bdf8] [[data-glass-traveling]_&]:text-neutral-500 dark:[[data-glass-traveling]_&]:text-neutral-400'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {selected && (
                  <span
                    aria-hidden
                    data-glass-highlight=""
                    className="absolute inset-0 rounded-full bg-white shadow-sm dark:bg-white/15 [[data-glass-moving]_&]:opacity-0"
                  />
                )}
                <span className="relative z-20 flex items-center justify-center">
                  <Icon
                    size={19}
                    fill={selected ? 'currentColor' : 'none'}
                    strokeWidth={selected ? 2.4 : 1.85}
                  />
                  {badge !== undefined && badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-extrabold text-white shadow">
                      {badge > 9 ? '9+' : badge}
                    </span>
                  )}
                </span>
                <span className="relative z-20 leading-none">{label}</span>
              </button>
            );
          })}
        </div>

        <PortalGlassButton
          variant="primary"
          size="lg"
          onClick={onPlusClick}
          aria-label="新規アクション"
          className="!h-12 !w-12 !px-0 !rounded-full shadow-[0_10px_28px_rgba(0,122,255,0.38)]"
        >
          <Plus size={22} strokeWidth={2.75} />
        </PortalGlassButton>
      </nav>
    </div>
  );
};
