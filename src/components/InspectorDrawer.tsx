import React from 'react';
import { RoomSpec } from '../data/villaSchema';

interface Props {
  room: RoomSpec;
  openStates: Record<string, boolean>;
  onToggleInteractive: (key: string) => void;
  onOpenPanorama: (room: RoomSpec) => void;
  onClose: () => void;
}

export const InspectorDrawer: React.FC<Props> = ({
  room,
  openStates,
  onToggleInteractive,
  onOpenPanorama,
  onClose,
}) => {
  return (
    <aside className="inspector-drawer">
      <div className="drawer-top">
        <div>
          <span className="eyebrow">{room.zone} • Floor {room.floor}</span>
          <h3>{room.name}</h3>
        </div>
        <button className="close-btn" onClick={onClose}>✕</button>
      </div>

      <div className="spec-metrics">
        <div className="metric"><span>Dimensions</span><strong>{room.dimensionsFt}</strong></div>
        <div className="metric"><span>Area</span><strong>{room.areaSqFt} sq ft</strong></div>
        <div className="metric"><span>Ceiling</span><strong>{room.ceilingFt > 0 ? `${room.ceilingFt} ft` : 'Open Sky'}</strong></div>
      </div>

      <p className="room-desc">{room.description}</p>

      <button className="pano-launch-btn" onClick={() => onOpenPanorama(room)}>
        🌐 Open Live 360° Photographic View
      </button>

      <div className="finishes-box">
        <h4>Architectural Materials</h4>
        <ul>
          <li><b>Floor:</b> {room.finishes.floor}</li>
          <li><b>Walls:</b> {room.finishes.walls}</li>
          <li><b>Ceiling:</b> {room.finishes.ceiling}</li>
        </ul>
      </div>

      <div className="furniture-list">
        <h4>Furniture & Placement Specs ({room.furniture.length})</h4>
        {room.furniture.length === 0 && (
          <p className="empty-note">Open architectural terrace / circulation space.</p>
        )}
        {room.furniture.map((item) => {
          const isOpen = item.interactiveKey ? !!openStates[item.interactiveKey] : false;
          return (
            <div key={item.id} className="furn-card">
              <div className="furn-head">
                <strong>{item.name}</strong>
                <span className="tag">{item.category}</span>
              </div>
              <div className="furn-meta">
                <span>📐 {item.dimensions}</span>
                <span>🪵 {item.material}</span>
                <span>📍 {item.placement}</span>
              </div>
              {item.interactiveKey && (
                <button
                  className={`interact-pill ${isOpen ? 'active' : ''}`}
                  onClick={() => onToggleInteractive(item.interactiveKey!)}
                >
                  {isOpen ? '✓ Opened / Active (Tap to Close)' : '⚡ Interact in 3D'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
};
