import React from "react";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
}) => {
  // TODO: implement standard UI modal
  if (!isOpen) return null;
  return (
    <div>
      <div>
        {title && <h2>{title}</h2>}
        <button onClick={onClose}>Close</button>
      </div>
      <div>{children}</div>
    </div>
  );
};
