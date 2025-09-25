
import React from 'react';

const Loader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-brand-primary"></div>
      <p className="mt-4 text-brand-secondary text-lg">Đang tạo lịch, vui lòng chờ...</p>
      <p className="mt-2 text-sm text-gray-400">(Quá trình này có thể mất một vài phút)</p>
    </div>
  );
};

export default Loader;
