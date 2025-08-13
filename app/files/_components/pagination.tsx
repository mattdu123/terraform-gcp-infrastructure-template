'use client';
import { Pagination } from 'flowbite-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function PaginationComponent({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  return (
    <div className="flex flex-row justify-between items-center mt-4">
      <span className="text-sm text-gray-500">
        Showing Page {currentPage} of {totalPages}
      </span>
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(page) => onPageChange(page)}
        showIcons
      />
    </div>
  );
}
