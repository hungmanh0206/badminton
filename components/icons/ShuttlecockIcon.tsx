
import React from 'react';

export const ShuttlecockIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M7 13l-3 3 3 3" />
    <path d="M10 16H4" />
    <path d="m14 4 3 3-3 3" />
    <path d="M17 7H8" />
    <path d="m14 20 3-3-3-3" />
    <path d="M17 17H8" />
    <path d="M10 4l-3 3 3 3" />
    <path d="M7 7H20" />
  </svg>
);
