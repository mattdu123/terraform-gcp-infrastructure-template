'use client';
import { Checkbox, Table } from 'flowbite-react';
import { useEffect, useState } from 'react';
import PaginationComponent from './pagination';
import { formatFileSize } from '@lib/utils/filesizeformatter';
import useFiles from '@lib/hooks/useFiles';

interface DataViewProps {
  refreshTrigger: number;
}

export default function DataView({ refreshTrigger }: DataViewProps) {
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const { files, pagination, isFetching, fetchFiles } = useFiles();

  useEffect(() => {
    const fetchData = async () => {
      setError(null);

      try {
        await fetchFiles(currentPage, itemsPerPage, 'createdAt', 'asc');
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'An error occurred while fetching files'
        );
      }
    };

    fetchData();
  }, [refreshTrigger, currentPage]);

  if (isFetching) {
    return <div className="px-8">Loading...</div>;
  }

  if (error) {
    return <div className="px-8 text-red-500">Error: {error}</div>;
  }

  return (
    <div className="flex flex-col px-8 pt-6 pb-48 max-h-[150px]">
      <Table hoverable className="table-fixed w-full">
        <Table.Head className=" top-0 bg-white dark:bg-gray-800 z-10">
          <Table.HeadCell className="p-4">
            <Checkbox />
          </Table.HeadCell>
          <Table.HeadCell>File Name</Table.HeadCell>
          <Table.HeadCell>Date & Time</Table.HeadCell>
          <Table.HeadCell>Type</Table.HeadCell>
          <Table.HeadCell>Size</Table.HeadCell>
        </Table.Head>
        <Table.Body>
          {files.map((file) => (
            <Table.Row
              key={file.id}
              className="bg-white dark:border-gray-700 dark:bg-gray-800"
            >
              <Table.Cell className="p-4">
                <Checkbox />
              </Table.Cell>
              <Table.Cell className="font-medium text-gray-900 dark:text-white">
                {file.originalName}
              </Table.Cell>
              <Table.Cell>
                {new Date(file.createdAt).toLocaleDateString()}
              </Table.Cell>
              <Table.Cell>{file.mimeType}</Table.Cell>
              <Table.Cell>{formatFileSize(file.size)}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      <PaginationComponent
        currentPage={currentPage}
        totalPages={pagination.totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
