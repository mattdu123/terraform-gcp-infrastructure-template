'use client';
import { useState } from 'react';
import Actions from './actions';
import TopBar from './topbar';
import UploadFileModal from '@components/ui/modal/uploadfilemodal';
import DataView from './dataview';

export default function MainSection() {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isFolderUpload, setIsFolderUpload] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleUploadSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleFolderUploadClick = () => {
    setIsFolderUpload(true);
    setIsUploadModalOpen(true);
  };
  return (
    <div className="flex flex-col h-screen pt-24">
      <TopBar
        onFileUploadClick={() => {
          setIsUploadModalOpen(true);
          setIsFolderUpload(false);
        }}
        onFolderUploadClick={handleFolderUploadClick}
      />
      <div className="flex-1">
        <Actions />
      </div>
      <div className="flex flex-col pb-72">
        <DataView refreshTrigger={refreshTrigger} />
      </div>
      <UploadFileModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUploadSuccess={handleUploadSuccess}
        isFolderUpload={isFolderUpload}
      />
    </div>
  );
}
