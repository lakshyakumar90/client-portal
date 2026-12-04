import { ArrowUpRight, FileText, Globe2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { PortalDeliverable } from '../types';
import { Status } from './PortalUi';
import { date } from '../lib/presentation';

export function DeliveryTable({ items }: { items: PortalDeliverable[] }) {
  return <div className="portal-record-plane"><table className="portal-record-table" aria-label="Shared deliverables"><thead><tr><th>Deliverable</th><th>Version</th><th>Status</th><th className="portal-table-date">Shared</th><th><span className="sr-only">Open</span></th></tr></thead><tbody>{items.map((item) => <tr key={item.id}><td><div className="portal-record-identity"><span className="workspace-file-icon">{item.kind === 'link' ? <Globe2 size={16}/> : <FileText size={16}/>}</span><span><Link to={`/deliverables/${item.id}`} className="portal-record-name">{item.title}</Link><small>{item.project_name}<span className="portal-mobile-version"> · v{item.version}</span></small></span></div></td><td><span className="deliverable-row-version">v{item.version}</span></td><td><Status tone={item.status === 'approved' ? 'green' : item.status === 'client_changes_requested' ? 'yellow' : 'blue'}>{item.status === 'approved' ? 'Approved' : item.status === 'client_changes_requested' ? 'Changes requested' : 'Needs review'}</Status></td><td className="portal-table-date">{item.published_at ? date(item.published_at,{month:'short',day:'numeric'}) : 'Shared date unavailable'}</td><td><Link className="workspace-icon-link" to={`/deliverables/${item.id}`} aria-label={`Open ${item.title}`}><ArrowUpRight size={15}/></Link></td></tr>)}</tbody></table></div>;
}
