import React from "react";

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="py-3 text-center text-xs border-t border-[var(--border)] bg-[var(--surface)] text-[var(--text3)]">
      <span>
        &copy; {currentYear} Hỏi Dân IT ·{" "}
        <a
          href="https://hoidanit.vn"
          target="_blank"
          rel="noreferrer"
          className="font-medium hover:text-[var(--accent)] transition duration-200"
        >
          @hoidanit
        </a>
      </span>
    </footer>
  );
};
