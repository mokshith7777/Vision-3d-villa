import React from 'react';
import { VILLA_ROOMS, RoomSpec } from '../data/villaSchema';

interface Props {
  activeFloor: 0 | 1;
  onChangeFloor: (f: 0 | 1) => void;
  currentRoomId: string;
  playerPos: [number, number, number];
  playerYaw: number;
  onSelectRoomFreeRoam: (room: RoomSpec) => void;
  onSelectRoomPanorama: (room: RoomSpec) => void;
}

export const InteractiveFloorPlan: React.FC<Props> = ({
  activeFloor,
  onChangeFloor,
  currentRoomId,
  playerPos,
  playerYaw,
  onSelectRoomFreeRoam,
  onSelectRoomPanorama,
}) => {
  const visibleRooms = VILLA_ROOMS.filter(
    (r) => r.floor === activeFloor || (activeFloor === 0 && r.zone === 'Compound Leisure')
  );

  const toSvgX = (wx: number) => 24 + ((wx + 10.2) / 22.4) * 262;
  const toSvgY = (wz: number) => 20 + ((wz + 7.0) / 24.2) * 240;

  const px = toSvgX(playerPos[0]);
  const py = toSvgY(playerPos[2]);
  const deg = (-playerYaw * 180) / Math.PI;

  return (
    <div className="svg-plan-card">
      <div className="plan-header">
        <span className="plan-title">ARCHITECTURAL SVG PLAN</span>
        <div className="floor-switch">
          <button className={activeFloor === 0 ? 'active' : ''} onClick={() => onChangeFloor(0)}>
            Ground + Pool
          </button>
          <button className={activeFloor === 1 ? 'active' : ''} onClick={() => onChangeFloor(1)}>
            1st Floor
          </button>
        </div>
      </div>

      <svg viewBox="0 0 310 278" className="villa-svg">
        <defs>
          <pattern id="plan-grid" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M 16 0 L 0 0 0 16" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="310" height="278" rx="10" fill="#0d131c" />
        <rect x="0" y="0" width="310" height="278" fill="url(#plan-grid)" />

        <g transform="translate(36, 82)">
          <rect x="0" y="0" width="72" height="26" rx="4" fill="rgba(245, 158, 11, 0.14)" stroke="rgba(245, 158, 11, 0.5)" strokeDasharray="3 2" />
          <text x="36" y="16" textAnchor="middle" fill="#fbbf24" fontSize="7.5" fontWeight="600">
            FLOATING STAIRS
          </text>
        </g>

        {visibleRooms.map((room) => {
          const isCurrent = room.id === currentRoomId;
          const isPool = room.id === 'out_pool';
          const fill = isCurrent
            ? 'rgba(56, 189, 248, 0.30)'
            : isPool
            ? 'rgba(6, 182, 212, 0.22)'
            : 'rgba(255, 255, 255, 0.06)';
          const stroke = isCurrent ? '#38bdf8' : isPool ? '#22d3ee' : 'rgba(255, 255, 255, 0.24)';

          return (
            <g key={room.id} className="svg-room-node" onClick={() => onSelectRoomFreeRoam(room)}>
              <rect
                x={room.svgRect.x}
                y={room.svgRect.y}
                width={room.svgRect.w}
                height={room.svgRect.h}
                rx="6"
                fill={fill}
                stroke={stroke}
                strokeWidth={isCurrent ? 1.8 : 1}
              />
              <text
                x={room.svgRect.x + room.svgRect.w / 2}
                y={room.svgRect.y + room.svgRect.h / 2 - 3}
                textAnchor="middle"
                fill="#f1f5f9"
                fontSize="8"
                fontWeight="700"
              >
                {room.shortName}
              </text>
              <text
                x={room.svgRect.x + room.svgRect.w / 2}
                y={room.svgRect.y + room.svgRect.h / 2 + 8}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="7"
              >
                {room.dimensionsFt}
              </text>
              <g
                transform={`translate(${room.svgRect.x + room.svgRect.w - 26}, ${room.svgRect.y + 4})`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectRoomPanorama(room);
                }}
              >
                <rect x="0" y="0" width="22" height="12" rx="6" fill="#f59e0b" />
                <text x="11" y="8.5" textAnchor="middle" fill="#0b0f17" fontSize="6.5" fontWeight="800">
                  360°
                </text>
              </g>
            </g>
          );
        })}

        <g transform={`translate(${px}, ${py}) rotate(${deg})`}>
          <polygon points="0,0 -10,-22 10,-22" fill="rgba(34, 197, 94, 0.34)" />
          <circle cx="0" cy="0" r="4.5" fill="#22c55e" stroke="#ffffff" strokeWidth="1.2" />
        </g>
      </svg>

      <div className="plan-legend">
        <span>Tap room: Free-Roam Walk</span>
        <span>Tap <b>360°</b>: Live Twin</span>
      </div>
    </div>
  );
};
