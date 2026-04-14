/* Responsive Layout Components */

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const MobileDrawer = ({ isOpen, onClose, title, children }: DrawerProps) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'rgba(0,0,0,0.5)',
        zIndex: 41,
        height: 'calc(100% - 80px)',
        animation: 'slideUp 0.3s ease-out'
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'white',
          borderRadius: '16px 16px 0 0',
          padding: '20px',
          maxHeight: '80vh',
          overflowY: 'auto',
          boxShadow: '0 -4px 12px rgba(0,0,0,0.15)',
          animation: 'slideUp 0.3s ease-out'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}
        >
          <h2 style={{ margin: 0, fontSize: '18px' }}>{title}</h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              padding: 0
            }}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

interface FABProps {
  onClick: () => void;
  icon: string;
  color: string;
  position: 'left' | 'right';
  label?: string;
}

export const FloatingActionButton = ({
  onClick,
  icon,
  color,
  position,
  label
}: FABProps) => {
  return (
    <button
      onClick={onClick}
      title={label}
      style={{
        position: 'fixed',
        bottom: '80px',
        [position]: '20px',
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        background: color,
        color: 'white',
        border: 'none',
        fontSize: '28px',
        cursor: 'pointer',
        boxShadow: `0 4px 12px ${color}66`,
        zIndex: 40,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.3s'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
      }}
    >
      {icon}
    </button>
  );
};
