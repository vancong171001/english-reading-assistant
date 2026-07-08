import React from "react";

export interface CardProps {
  title?: string;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ title, children }) => {
  // TODO: implement standard UI card
  return (
    <div>
      {title && <h3>{title}</h3>}
      {children}
    </div>
  );
};
