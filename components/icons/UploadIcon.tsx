import React from 'react';

export const UploadIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 20 20" 
    fill="currentColor" 
    className={className}
  >
    <path d="M9.25 11.5v-6.75a.75.75 0 011.5 0v6.75h-1.5z" />
    <path fillRule="evenodd" d="M6.25 7.633a.75.75 0 011.06 0l2.44 2.44a.75.75 0 01-1.06 1.06l-1.91-1.91-1.91 1.91a.75.75 0 11-1.06-1.06l2.44-2.44z" clipRule="evenodd" transform="rotate(180 8.16 9.543)"/>
    <path fillRule="evenodd" d="M1.75 11a.75.75 0 01.75.75v2c0 .966.784 1.75 1.75 1.75h10.5a1.75 1.75 0 001.75-1.75v-2a.75.75 0 011.5 0v2A3.25 3.25 0 0114.75 17H4.25A3.25 3.25 0 011 13.75v-2a.75.75 0 01.75-.75z" clipRule="evenodd" />
  </svg>
);
