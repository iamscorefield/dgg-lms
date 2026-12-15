"use client";

/** Small centred dialog used by the family pages. */
export default function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-xl p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-xl font-bold text-[#512d7c]">{title}</h2>
          <button type="button" onClick={onClose} className="text-gray-500 hover:text-black text-xl" aria-label="Close">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
