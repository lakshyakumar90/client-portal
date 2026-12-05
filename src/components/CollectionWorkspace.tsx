import { AnimatePresence, motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

export function CollectionWorkspace({
  search,
  onSearch,
  searchLabel,
  placeholder,
  filters,
  activeCount = 0,
  controls,
  children,
}: {
  search: string;
  onSearch: (value: string) => void;
  searchLabel: string;
  placeholder: string;
  filters?: ReactNode;
  activeCount?: number;
  controls?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(
    () => typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 760px)').matches,
  );
  const dialog = useRef<HTMLDialogElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(max-width: 760px)');
    const update = () => setMobile(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!mobile || !dialog.current) return;
    if (open && !dialog.current.open) dialog.current.showModal();
    if (!open && dialog.current.open) dialog.current.close();
  }, [mobile, open]);

  return (
    <div className="portal-collection-stack">
      <div className="portal-collection-toolbar">
        <label className="workspace-search">
          <Search size={14} />
          <input
            type="search"
            aria-label={searchLabel}
            placeholder={placeholder}
            value={search}
            onChange={(event) => onSearch(event.target.value)}
          />
        </label>
        {controls}
        {filters && (
          <button
            ref={toggle}
            className={`button button-outline portal-filter-trigger${open ? ' is-open' : ''}`}
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen((value) => !value)}
          >
            <SlidersHorizontal size={14} />
            {open ? 'Hide filters' : 'Show filters'}
            {activeCount > 0 && <span className="workspace-count">{activeCount}</span>}
          </button>
        )}
      </div>

      {filters &&
        (mobile ? (
          <dialog
            ref={dialog}
            id={id}
            aria-labelledby={`${id}-title`}
            className="portal-filter-dialog"
            onCancel={() => setOpen(false)}
            onClose={() => {
              setOpen(false);
              toggle.current?.focus();
            }}
          >
            <div className="portal-filter-heading">
              <h2 id={`${id}-title`}>Filters</h2>
              <button
                className="icon-button"
                type="button"
                aria-label="Close filters"
                onClick={() => {
                  setOpen(false);
                  toggle.current?.focus();
                }}
              >
                <X size={16} />
              </button>
            </div>
            <div className="portal-filter-fields">{filters}</div>
            <button className="button button-primary button-wide" onClick={() => setOpen(false)}>
              Show results
            </button>
          </dialog>
        ) : (
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id={id}
                role="region"
                aria-label="Filters"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="portal-filter-bar-wrap"
              >
                <div className="portal-filter-bar">
                  <div className="portal-filter-bar-fields">{filters}</div>
                  <button
                    className="icon-button"
                    type="button"
                    aria-label="Close filters"
                    onClick={() => {
                      setOpen(false);
                      toggle.current?.focus();
                    }}
                  >
                    <X size={15} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        ))}

      <div className="portal-collection-results">{children}</div>
    </div>
  );
}
