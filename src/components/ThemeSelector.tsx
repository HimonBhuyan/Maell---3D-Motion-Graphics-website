import { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import { THEME_LIST } from '../hooks/useTheme';
import type { ThemeController, ThemeId } from '../hooks/useTheme';

interface ThemeSelectorProps {
  controller: ThemeController;
  onSelect?: () => void;
}

/**
 * Luxury theme swatch popover mounted in the Navbar.
 * Switches both UI glass surfaces and the live 3D WebGL atmosphere & lighting in real time.
 */
export function ThemeSelector({ controller, onSelect }: ThemeSelectorProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleChoose = (id: ThemeId) => {
    controller.setTheme(id);
    onSelect?.();
    setOpen(false);
  };

  const { preset } = controller;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Select theme (current: ${preset.label})`}
        title={`Theme: ${preset.label}`}
        data-cursor="EXPLORE"
        className="maello-theme-trigger inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-2.5 text-xs font-medium text-[#cfd6cf] transition-all hover:border-[#ddb653] hover:text-[#ddb653] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ddb653]"
      >
        <span
          aria-hidden="true"
          className="relative flex h-4 w-4 items-center justify-center rounded-full border border-white/25 shadow-sm"
          style={{
            background: `linear-gradient(135deg, ${preset.swatchBg} 45%, ${preset.swatchPrimary} 45%, ${preset.swatchPrimary} 72%, ${preset.swatchSecondary} 72%)`,
          }}
        />
        <Palette className="hidden h-3.5 w-3.5 sm:block" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Website & 3D scene theme"
          className="maello-theme-popover absolute top-full right-0 z-50 mt-3 w-64 origin-top-right rounded-2xl border border-[#ddb653]/30 bg-[#090e0b]/95 p-2 shadow-[0_24px_70px_rgba(0,0,0,0.78)] backdrop-blur-2xl"
        >
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-[10px] font-bold tracking-[0.22em] text-[#ddb653] uppercase">
              Atmosphere Theme
            </span>
            <span className="text-[10px] font-medium text-[#8a948a]">UI + 3D</span>
          </div>

          <div className="space-y-1">
            {THEME_LIST.map((item) => {
              const isSelected = controller.theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => handleChoose(item.id)}
                  data-cursor="EXPLORE"
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                    isSelected
                      ? 'bg-[#ddb653]/15 text-[#f5f5f0] ring-1 ring-[#ddb653]/45'
                      : 'text-[#cfd6cf] hover:bg-white/[0.06] hover:text-[#f5f5f0]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/20 shadow-inner"
                    style={{
                      background: `linear-gradient(135deg, ${item.swatchBg} 42%, ${item.swatchPrimary} 42%, ${item.swatchPrimary} 72%, ${item.swatchSecondary} 72%)`,
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold">{item.label}</p>
                    <p className="truncate text-[10px] text-[#9ca39c]">{item.subtitle}</p>
                  </div>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#ddb653]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
