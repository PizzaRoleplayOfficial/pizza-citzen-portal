import React, { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  GlassActionButton,
  type GlassActionButtonProps,
  GlassBadge,
  type GlassBadgeProps,
  GlassButton,
  type GlassButtonProps,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  type GlassButtonGroupProps,
  type GlassButtonGroupItemProps,
  GlassCard,
  type GlassCardProps,
  GlassLens,
  GlassStyles,
  GlassTabs,
  type GlassTabOption,
  type GlassTabsProps,
} from './liquid-glass';
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogIcon,
  GlassDialogTitle,
  GlassDialogTrigger,
} from './liquid-glass/glass-dialog';
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from './liquid-glass/glass-dropdown-menu';
import { GlassInput, type GlassInputProps } from './liquid-glass/glass-input';
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from './liquid-glass/glass-popover';
import { GlassSelect, type GlassSelectOption, type GlassSelectProps } from './liquid-glass/glass-select';
import { GlassToaster, toast } from './liquid-glass/glass-toast';
import { Switch as LiquidSwitch, type SwitchProps } from './liquid-glass/controls/Switch';
import { Checkbox as LiquidCheckbox, type CheckboxProps } from './liquid-glass/controls/Checkbox';

export {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogIcon,
  GlassDialogTitle,
  GlassDialogTrigger,
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
  GlassLens,
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
  toast,
};

export interface PortalGlassMode {
  theme: 'light' | 'dark';
  liteMode: boolean;
  androidM3E: boolean;
}

/**
 * Observes document theme, lite-mode, and android-m3e flags so Liquid Glass
 * controls stay synchronized with app settings without prop drilling everywhere.
 */
export function usePortalGlassMode(): PortalGlassMode {
  const readMode = (): PortalGlassMode => {
    if (typeof document === 'undefined') {
      return { theme: 'dark', liteMode: false, androidM3E: false };
    }
    const theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const liteMode = document.body?.classList.contains('lite-mode') ?? false;
    const androidM3E =
      document.documentElement.getAttribute('data-ui-mode') === 'android-m3e' ||
      (document.body?.classList.contains('android-m3e') ?? false);
    return { theme, liteMode, androidM3E };
  };

  const [mode, setMode] = useState<PortalGlassMode>(readMode);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    const update = () => {
      const next = readMode();
      setMode((prev) =>
        prev.theme === next.theme && prev.liteMode === next.liteMode && prev.androidM3E === next.androidM3E
          ? prev
          : next
      );
    };
    const obs = new MutationObserver(update);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-ui-mode'] });
    if (document.body) {
      obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
    return () => obs.disconnect();
  }, []);

  return mode;
}

/**
 * Mounts Liquid Glass shared styles + GlassToaster once at root and forwards
 * existing `gv-toast` custom events to GlassToaster.
 */
export const PortalGlassToasterBridge: React.FC = () => {
  const { liteMode } = usePortalGlassMode();

  useEffect(() => {
    const handleToast = (e: Event) => {
      const custom = e as CustomEvent<{
        title?: string;
        desc?: string;
        type?: 'success' | 'warning' | 'error' | 'info';
        action?: () => void;
        actionLabel?: string;
      }>;
      const detail = custom.detail;
      if (!detail) return;
      const title = detail.title || detail.desc || '通知';
      const description = detail.title && detail.desc ? detail.desc : undefined;
      const options: Record<string, unknown> = {
        description,
        duration: 5000,
      };
      if (detail.action) {
        options.action = {
          label: detail.actionLabel || '確認',
          onClick: detail.action,
        };
      }
      if (detail.type === 'success') {
        toast.success(title, options);
      } else if (detail.type === 'error') {
        toast.error(title, options);
      } else if (detail.type === 'warning') {
        toast.warning(title, options);
      } else {
        toast.info(title, options);
      }
    };

    window.addEventListener('gv-toast', handleToast);
    return () => window.removeEventListener('gv-toast', handleToast);
  }, []);

  if (liteMode) return null;

  return (
    <>
      <GlassStyles />
      <GlassToaster
        side="top"
        align="end"
        labels={{ less: '折りたたむ', clear: '消去' }}
        className="z-[100000]"
      />
    </>
  );
};

export interface PortalGlassButtonProps extends Omit<GlassButtonProps, 'variant'> {
  variant?: 'glass' | 'primary' | 'danger' | 'quiet';
}

export const PortalGlassButton: React.FC<PortalGlassButtonProps> = ({
  variant = 'glass',
  material,
  className = '',
  children,
  size = 'md',
  ...rest
}) => {
  const { liteMode, androidM3E } = usePortalGlassMode();

  const variantClasses =
    variant === 'primary'
      ? 'bg-[#007aff] dark:bg-[#0a84ff] text-white shadow-md'
      : variant === 'danger'
      ? 'bg-red-600/85 text-white shadow-sm'
      : variant === 'quiet'
      ? 'bg-black/[0.04] dark:bg-white/[0.08] text-[var(--text-main)]'
      : 'text-[var(--text-main)]';

  const resolvedMaterial = material ?? (variant === 'primary' || variant === 'danger' ? 'tinted' : 'clear');

  if (liteMode || androidM3E) {
    return (
      <button
        type={(rest.type as 'button' | 'submit' | 'reset') || 'button'}
        data-lg-control="fallback"
        onClick={(e) => (rest.onClick as ((ev: React.MouseEvent<HTMLButtonElement>) => void) | undefined)?.(e)}
        disabled={rest.disabled}
        title={rest.title}
        aria-label={rest['aria-label']}
        className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold transition-transform active:scale-[0.97] disabled:opacity-40 ${
          size === 'sm' ? 'h-8 px-3.5 text-xs' : size === 'lg' ? 'h-12 px-6 text-[15px]' : 'h-10 px-5 text-sm'
        } ${
          variant === 'primary'
            ? 'btn-primary text-white'
            : variant === 'danger'
            ? 'bg-red-600 text-white'
            : 'border border-[var(--border)] bg-[var(--btn-secondary-bg)] text-[var(--text-main)]'
        } ${className}`}
        style={typeof rest.style === 'function' ? undefined : rest.style}
      >
        {rest.icon && rest.iconPosition === 'start' && rest.icon}
        {children}
        {rest.icon && rest.iconPosition !== 'start' && rest.icon}
      </button>
    );
  }

  return (
    <GlassButton
      data-lg-control=""
      material={resolvedMaterial}
      size={size}
      className={`${variantClasses} ${className}`}
      {...rest}
    >
      {children}
    </GlassButton>
  );
};

export interface PortalGlassActionButtonProps extends Omit<GlassActionButtonProps, 'onAction'> {
  onAction: () => unknown;
  variant?: 'primary' | 'glass';
}

export const PortalGlassActionButton: React.FC<PortalGlassActionButtonProps> = ({
  variant = 'primary',
  material,
  className = '',
  children,
  onAction,
  ...rest
}) => {
  const { liteMode, androidM3E } = usePortalGlassMode();

  if (liteMode || androidM3E) {
    return (
      <button
        type="button"
        data-lg-control="fallback"
        onClick={() => {
          void onAction();
        }}
        disabled={rest.disabled}
        className={`inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-bold transition-transform active:scale-[0.97] disabled:opacity-40 ${
          variant === 'primary'
            ? 'btn-primary text-white'
            : 'border border-[var(--border)] bg-[var(--btn-secondary-bg)] text-[var(--text-main)]'
        } ${className}`}
        style={rest.style}
      >
        {children}
      </button>
    );
  }

  return (
    <GlassActionButton
      data-lg-control=""
      material={material ?? (variant === 'primary' ? 'tinted' : 'clear')}
      className={`${variant === 'primary' ? 'bg-[#007aff] dark:bg-[#0a84ff] text-white' : 'text-[var(--text-main)]'} ${className}`}
      onAction={onAction}
      {...rest}
    >
      {children}
    </GlassActionButton>
  );
};

export const PortalGlassButtonGroup: React.FC<GlassButtonGroupProps> = ({ className = '', ...rest }) => (
  <GlassButtonGroup data-lg-control="" className={className} {...rest} />
);

export const PortalGlassButtonGroupItem: React.FC<GlassButtonGroupItemProps> = ({ className = '', ...rest }) => (
  <GlassButtonGroupItem className={className} {...rest} />
);

export { GlassButtonGroupSeparator as PortalGlassButtonGroupSeparator };

export function PortalGlassTabs<T extends string>({
  options,
  value,
  onValueChange,
  size = 'md',
  className = '',
  highlightClassName = 'bg-white dark:bg-white/15',
  ...rest
}: GlassTabsProps<T>) {
  const { liteMode, androidM3E } = usePortalGlassMode();

  if (liteMode || androidM3E) {
    return (
      <div
        role="tablist"
        aria-label={rest['aria-label']}
        data-lg-control="fallback"
        className={`inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--btn-secondary-bg)] p-1 ${className}`}
      >
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onValueChange(opt.value)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                active
                  ? 'bg-[var(--primary)] text-white shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <GlassTabs
      options={options as readonly GlassTabOption<T>[]}
      value={value}
      onValueChange={onValueChange}
      size={size}
      highlightClassName={highlightClassName}
      className={className}
      {...rest}
    />
  );
}

/**
 * Hero WebGL2 Liquid Glass card for featured surfaces (Citizen ID, Hero cards).
 * Never use inside long scrolling lists of 20+ items — use PortalOpticalCard there.
 */
export const PortalGlassCard: React.FC<GlassCardProps> = ({ className = '', children, ...rest }) => {
  const { liteMode, androidM3E } = usePortalGlassMode();
  if (liteMode || androidM3E) {
    return (
      <div
        className={`portal-optical-card ${className}`}
        style={rest.style}
        onClick={rest.onClick}
      >
        {children}
      </div>
    );
  }
  return (
    <GlassCard className={className} {...rest}>
      {children}
    </GlassCard>
  );
};

export interface PortalOpticalCardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  spotlightColor?: string;
}

/**
 * Zero-WebGL lightweight optical glass surface for dynamic lists (Timeline posts,
 * Garage vehicles, DM bubbles, Admin tables). Keeps scrolling at 60/120fps without
 * exhausting mobile WebGL contexts.
 */
export const PortalOpticalCard: React.FC<PortalOpticalCardProps> = ({
  interactive = false,
  spotlightColor,
  className = '',
  style,
  children,
  onMouseMove,
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (interactive && cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      cardRef.current.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      cardRef.current.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    }
    onMouseMove?.(e);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`portal-optical-card ${interactive ? 'is-interactive' : ''} ${className}`}
      style={
        spotlightColor
          ? ({ '--spotlight-color': spotlightColor, ...style } as CSSProperties)
          : style
      }
      {...rest}
    >
      {children}
    </div>
  );
};

export const PortalGlassInput: React.FC<GlassInputProps> = ({
  size = 'md',
  className = '',
  inputClassName = '',
  ...rest
}) => {
  const { liteMode, androidM3E } = usePortalGlassMode();
  if (liteMode || androidM3E) {
    return (
      <div
        data-lg-control="fallback"
        className={`flex items-center gap-2 rounded-full border border-[var(--input-border)] bg-[var(--input-bg)] px-4 ${
          size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-10'
        } ${className}`}
      >
        {rest.start && <span className="text-[var(--text-muted)] shrink-0">{rest.start}</span>}
        <input
          type={rest.type || 'text'}
          value={rest.value}
          defaultValue={rest.defaultValue}
          onChange={rest.onChange}
          placeholder={rest.placeholder}
          disabled={rest.disabled}
          aria-label={rest['aria-label']}
          required={rest.required}
          maxLength={rest.maxLength}
          className={`w-full bg-transparent text-[var(--input-text)] outline-none ${inputClassName}`}
        />
        {rest.end && <span className="text-[var(--text-muted)] shrink-0">{rest.end}</span>}
      </div>
    );
  }

  return (
    <GlassInput
      data-lg-control=""
      size={size}
      className={className}
      inputClassName={inputClassName}
      {...rest}
    />
  );
};

export interface PortalGlassSelectProps extends Omit<GlassSelectProps, 'label'> {
  label?: ReactNode;
  ariaLabel?: string;
}

export const PortalGlassSelect: React.FC<PortalGlassSelectProps> = ({
  label,
  ariaLabel,
  className = '',
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  disabled,
  name,
  tempo,
}) => {
  const { liteMode, androidM3E } = usePortalGlassMode();

  if (liteMode || androidM3E) {
    return (
      <div className={`flex flex-col gap-1.5 ${className}`}>
        {label && <span className="text-xs font-bold text-[var(--text-muted)]">{label}</span>}
        <select
          value={(value ?? defaultValue ?? '') as string}
          onChange={(e) => onValueChange?.(e.target.value)}
          disabled={disabled}
          name={name}
          aria-label={ariaLabel || (typeof label === 'string' ? label : placeholder || '選択')}
          className="h-11 rounded-full border border-[var(--input-border)] bg-[var(--input-bg)] px-4 text-sm font-semibold text-[var(--input-text)]"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {typeof opt.label === 'string' ? opt.label : opt.value}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <GlassSelect
      label={label ?? <span className="sr-only">{ariaLabel || placeholder || '選択'}</span>}
      options={options as GlassSelectOption[]}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      placeholder={placeholder}
      disabled={disabled}
      name={name}
      tempo={tempo}
      className={`${!label ? '[&>span:first-child]:sr-only gap-0' : ''} ${className}`}
    />
  );
};

export interface PortalGlassSwitchProps extends Omit<SwitchProps, 'theme' | 'label'> {
  label?: string;
}

export const PortalGlassSwitch: React.FC<PortalGlassSwitchProps> = ({
  label = '',
  checked = false,
  onChange,
  disabled = false,
  size = 'md',
  ...rest
}) => {
  const { theme, liteMode, androidM3E } = usePortalGlassMode();

  if (liteMode || androidM3E) {
    return (
      <label className="relative inline-flex items-center gap-2.5 cursor-pointer shrink-0">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked)}
          className="sr-only peer"
        />
        <span
          className={`relative inline-block w-[50px] h-[28px] rounded-full transition-colors ${
            checked ? 'bg-[var(--primary)]' : 'bg-neutral-600/60'
          }`}
        >
          <span
            className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              checked ? 'translate-x-[22px]' : 'translate-x-0'
            }`}
          />
        </span>
        {label && <span className="text-sm font-medium text-[var(--text-main)]">{label}</span>}
      </label>
    );
  }

  return (
    <LiquidSwitch
      checked={checked}
      onChange={onChange}
      label={label}
      theme={theme}
      size={size}
      disabled={disabled}
      {...rest}
    />
  );
};

export interface PortalGlassCheckboxProps extends Omit<CheckboxProps, 'theme' | 'label'> {
  label?: string;
}

export const PortalGlassCheckbox: React.FC<PortalGlassCheckboxProps> = ({
  label = '',
  checked = false,
  onChange,
  disabled = false,
  size = 'md',
  ...rest
}) => {
  const { theme, liteMode, androidM3E } = usePortalGlassMode();

  if (liteMode || androidM3E) {
    return (
      <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked)}
          className="h-5 w-5 rounded accent-[var(--primary)] cursor-pointer"
        />
        {label && <span className="text-sm font-medium text-[var(--text-main)]">{label}</span>}
      </label>
    );
  }

  return (
    <LiquidCheckbox
      checked={checked}
      onChange={onChange}
      label={label}
      theme={theme}
      size={size}
      disabled={disabled}
      {...rest}
    />
  );
};

export const PortalGlassBadge: React.FC<GlassBadgeProps> = ({ className = '', children, ...rest }) => {
  const { liteMode, androidM3E } = usePortalGlassMode();
  if (liteMode || androidM3E) {
    return (
      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider ${className}`}>
        {children}
      </span>
    );
  }
  return (
    <GlassBadge className={className} {...rest}>
      {children}
    </GlassBadge>
  );
};

export interface PortalGlassModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
  alert?: boolean;
  className?: string;
  bodyClassName?: string;
}

/**
 * Controlled GlassDialog wrapper adapted for rich portal forms, mobile safe padding,
 * and independent scrollable bodies while preserving Liquid Glass WebGL refraction.
 */
export const PortalGlassModal: React.FC<PortalGlassModalProps> = ({
  open,
  onOpenChange,
  title,
  description,
  icon,
  children,
  footer,
  maxWidthClass = '!w-[min(36rem,calc(100%-1.5rem))]',
  alert = false,
  className = '',
  bodyClassName = '',
}) => {
  const { liteMode, androidM3E } = usePortalGlassMode();

  if (liteMode || androidM3E) {
    if (!open) return null;
    return (
      <div
        role="dialog"
        aria-modal="true"
        onClick={() => !alert && onOpenChange(false)}
        className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/55 p-3"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`flex max-h-[88dvh] w-full flex-col gap-4 rounded-[28px] border border-[var(--border)] bg-[var(--bg-card)] p-5 text-[var(--text-main)] shadow-2xl ${maxWidthClass} ${className}`}
        >
          {(icon || title || description) && (
            <div className="flex flex-col gap-1.5">
              {icon}
              {title && <h2 className="text-[17px] font-bold leading-snug">{title}</h2>}
              {description && <p className="text-sm text-[var(--text-muted)]">{description}</p>}
            </div>
          )}
          <div className={`min-h-0 flex-1 overflow-y-auto pr-1 ${bodyClassName}`}>{children}</div>
          {footer && <div className="flex flex-wrap justify-end gap-2.5 pt-1">{footer}</div>}
        </div>
      </div>
    );
  }

  return (
    <GlassDialog open={open} onOpenChange={onOpenChange} alert={alert}>
      <GlassDialogContent className={`${maxWidthClass} !p-5 sm:!p-6 ${className}`}>
        {(icon || title || description) && (
          <div className="flex flex-col gap-2 text-left">
            {icon && <GlassDialogIcon>{icon}</GlassDialogIcon>}
            {title && <GlassDialogTitle>{title}</GlassDialogTitle>}
            {description && <GlassDialogDescription className="!mt-0">{description}</GlassDialogDescription>}
          </div>
        )}
        <div className={`min-h-0 max-h-[68dvh] overflow-y-auto pr-0.5 ${bodyClassName}`}>
          {children}
        </div>
        {footer && <GlassDialogFooter className="!mt-1">{footer}</GlassDialogFooter>}
      </GlassDialogContent>
    </GlassDialog>
  );
};
