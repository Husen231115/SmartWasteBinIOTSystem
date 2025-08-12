// src/components/ui/button.jsx
export function Button({ children, onClick, className = "", ...props }) {
  return (
    <button
      onClick={onClick}
      className={`bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded-xl ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
