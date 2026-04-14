import { useRef, useEffect, useState } from 'react';
import './FloatingMenu.css';

interface Position {
  x: number;
  y: number;
}

interface FloatingMenuProps {
  title: string;
  icon: string;
  children: React.ReactNode;
  initialPosition?: Position;
  onPositionChange?: (position: Position) => void;
  minified: boolean;
  onToggleMinified: (minified: boolean) => void;
  collapsible?: boolean;
}

export function FloatingMenu({
  title,
  icon,
  children,
  initialPosition = { x: 20, y: 300 },
  onPositionChange,
  minified,
  onToggleMinified,
  collapsible = true,
}: FloatingMenuProps) {
  const [position, setPosition] = useState<Position>(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState<Position>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const isMobile = window.innerWidth < 768;
  const isAutoPositioningRef = useRef(false);

  // Handle position changes when minified state changes (mobile only)
  useEffect(() => {
    if (isMobile) {
      isAutoPositioningRef.current = true;
      if (!minified) {
        // When expanding on MOBILE, move to center of screen
        const centerX = window.innerWidth / 2 - 140; // 280/2 = 140px offset
        const centerY = window.innerHeight / 2 - 200; // Approximate center with offset for header
        setPosition({
          x: Math.max(0, Math.min(centerX, window.innerWidth - 280)),
          y: Math.max(0, Math.min(centerY, window.innerHeight - 200)),
        });
      } else {
        // When minimizing on MOBILE, return to initial position (bottom corner)
        setPosition(initialPosition);
      }
    }
  }, [minified, initialPosition, isMobile]);

  // Report position changes to parent, but skip automatic positioning updates
  useEffect(() => {
    if (!isAutoPositioningRef.current) {
      onPositionChange?.(position);
    }
    isAutoPositioningRef.current = false;
  }, [position, onPositionChange]);

  // Handle drag start (Mouse & Touch)
  const handleDragStart = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    // Don't drag if clicking the toggle button
    if ((e.target as HTMLElement).closest('.floating-menu-btn')) {
      e.stopPropagation();
      return;
    }
    
    // Stop propagation to prevent interference with canvas
    e.stopPropagation();
    
    setIsDragging(true);
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
      setDragOffset({
        x: clientX - rect.left,
        y: clientY - rect.top,
      });
    }
  };

  // Handle drag move (Mouse & Touch)
  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;
      
      const newX = clientX - dragOffset.x;
      const newY = clientY - dragOffset.y;

      const maxX = window.innerWidth - (containerRef.current?.offsetWidth || 300);
      const maxY = window.innerHeight - (containerRef.current?.offsetHeight || 200);

      // This is manual dragging, so we should notify parent
      isAutoPositioningRef.current = false;
      setPosition({
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY)),
      });
    };

    const handleEnd = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchend', handleEnd);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging, dragOffset]);

  return (
    <div
      ref={containerRef}
      className={`floating-menu ${minified ? 'minified' : 'expanded'} ${isDragging ? 'dragging' : ''}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        pointerEvents: minified ? 'auto' : 'auto',
      }}
    >
      {/* Header */}
      <div 
        className="floating-menu-header"
        onClick={() => minified && collapsible && onToggleMinified(false)}
        onMouseDown={handleDragStart}
        onTouchStart={handleDragStart}
        style={{ cursor: minified ? 'pointer' : 'grab' }}
      >
        <div className="floating-menu-title">
          <span className="floating-menu-icon">{icon}</span>
          {!minified && <span className="floating-menu-name">{title}</span>}
        </div>
        {collapsible && !minified && (
          <button
            className="floating-menu-btn floating-menu-toggle"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMinified(true);
            }}
            title="Minimizar"
            type="button"
          >
            ◀
          </button>
        )}
      </div>

      {/* Content */}
      {!minified && (
        <div className="floating-menu-content">
          {children}
        </div>
      )}
    </div>
  );
}
