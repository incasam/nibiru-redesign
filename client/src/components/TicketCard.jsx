import Poster from './Poster.jsx';
import { fmtDay } from '../lib/format.js';

// Model vizual derivat din cod (decorativ). În producție se înlocuiește cu QR-ul real emis de platforma de ticketing.
function CodePattern({ code }) {
  let h = 0;
  for (const ch of code) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const cells = [];
  for (let i = 0; i < 81; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    cells.push((h >>> 16) & 1);
  }
  return (
    <svg viewBox="0 0 9 9" className="code-pattern" aria-hidden="true" shapeRendering="crispEdges">
      {cells.map((on, i) => (on ? <rect key={i} x={i % 9} y={Math.floor(i / 9)} width="1" height="1" /> : null))}
      {[
        [0, 0],
        [6, 0],
        [0, 6],
      ].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <rect x={x} y={y} width="3" height="3" fill="currentColor" />
          <rect x={x + 0.6} y={y + 0.6} width="1.8" height="1.8" fill="#fff" />
          <rect x={x + 1.1} y={y + 1.1} width="0.8" height="0.8" fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

export default function TicketCard({ ticket, palette }) {
  return (
    <div className="ticket">
      <Poster palette={palette || ['#ff8a5b', '#ff3d77', '#5b2cff']} seed={ticket.title} className="ticket-art" horizon={false}>
        <strong className="ticket-title">{ticket.title}</strong>
      </Poster>
      <div className="ticket-body">
        <span className="muted small">{ticket.label}</span>
        {ticket.dates?.length > 0 && <span className="dim small">{ticket.dates.map(fmtDay).join(' · ')}</span>}
        <div className="ticket-code">
          <CodePattern code={ticket.code} />
          <span>
            <span className="dim small">Cod bilet</span>
            <strong>{ticket.code}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
