import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

export function CollectionWorkspace({ search, onSearch, searchLabel, placeholder, filters, activeCount = 0, controls, children }: {
  search: string; onSearch: (value: string) => void; searchLabel: string; placeholder: string;
  filters?: ReactNode; activeCount?: number; controls?: ReactNode; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(() => typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 760px)').matches);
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
  const contents = <><div className="portal-filter-heading"><h2 id={`${id}-title`}>Filters</h2><button className="icon-button" type="button" aria-label="Close filters" onClick={() => {setOpen(false); toggle.current?.focus();}}><X size={16}/></button></div><div className="portal-filter-fields">{filters}</div></>;
  return <div className={`portal-collection${open && !mobile ? ' filters-open' : ''}`}>
    <div className="portal-collection-toolbar">{filters && <button ref={toggle} className="button button-outline" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((value) => !value)}><SlidersHorizontal size={14}/>{open ? 'Hide filters' : 'Show filters'}{activeCount > 0 && <span className="workspace-count">{activeCount}</span>}</button>}<label className="workspace-search"><Search size={14}/><input type="search" aria-label={searchLabel} placeholder={placeholder} value={search} onChange={(event) => onSearch(event.target.value)}/></label>{controls}</div>
    {filters && (mobile ? <dialog ref={dialog} id={id} aria-labelledby={`${id}-title`} className="portal-filter-dialog" onCancel={() => setOpen(false)} onClose={() => {setOpen(false);toggle.current?.focus();}}>{contents}<button className="button button-primary button-wide" onClick={() => setOpen(false)}>Show results</button></dialog> : <aside id={id} className="portal-filter-panel" hidden={!open} aria-label="Filters">{contents}</aside>)}
    <div className="portal-collection-results">{children}</div>
  </div>;
}
