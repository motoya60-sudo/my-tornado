export default function Modal({
  isOpen,
  onClose,
  className = '',
  children
}: {
  isOpen: boolean
  onClose: () => void
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={`fixed top-0 left-0 z-50 w-full h-full flex justify-center items-center bg-black/50 transition-opacity duration-500 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
    >
      <div
        className={`overflow-auto transform transition-all duration-500 ease-[cubic-bezier(0.25,1.25,0.5,1)] ${isOpen ? 'opacity-100 scale-105' : 'opacity-0 scale-90'} ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}