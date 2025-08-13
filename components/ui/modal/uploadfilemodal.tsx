import { Label, Modal, Button } from 'flowbite-react';
import { UploadWizardIcon } from '@components/common/icons';
import { useState } from 'react';
import useFiles from '@lib/hooks/useFiles';

interface UploadProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: () => void;
  isFolderUpload: boolean;
}

export default function UploadFileModal({
  isOpen,
  onClose,
  onUploadSuccess,
  isFolderUpload,
}: UploadProps) {
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { uploadProgress, isUploading, uploadSingleFile, uploadMultipleFiles } =
    useFiles();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      setSelectedFiles(files);
      setError(null);
    }
  };

  const handleFolderSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      setSelectedFiles(files);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFiles) return;

    setError(null);

    try {
      let response;
      if (selectedFiles.length === 1) {
        response = await uploadSingleFile(selectedFiles[0]);
        console.log('Single file upload response:', response);
      } else {
        // Multiple files upload
        response = await uploadMultipleFiles(selectedFiles);
        console.log('Multiple files upload response:', response);
      }

      onUploadSuccess();
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    }
  };

  const handleClose = () => {
    setSelectedFiles(null);
    setError(null);
    onClose();
  };

  return (
    <Modal show={isOpen} onClose={handleClose} size="4xl" popup>
      <Modal.Header />
      <Modal.Body>
        <div className="w-[640px] h-[290px] flex items-center justify-center mx-auto">
          <Label
            htmlFor="dropzone-file"
            className="flex h-64 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:hover:border-gray-500 dark:hover:bg-gray-600"
          >
            <div className="flex flex-col items-center justify-center pb-6 pt-5">
              <div className="pb-2">
                <UploadWizardIcon />
              </div>
              <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                <span className="font-semibold">Click to upload</span> or drag
                and drop files
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Max Single file size: 100MB
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Max Multiple files size: 5MB/per file - 50 files per upload
              </p>
              {selectedFiles && (
                <div className="mt-4 text-sm text-gray-600">
                  Selected {selectedFiles.length} file(s)
                </div>
              )}
              {isUploading && (
                <div className="mt-4 w-full max-w-xs">
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                      className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    Uploading... {Math.round(uploadProgress)}%
                  </p>
                </div>
              )}
              {error && (
                <div className="mt-4 text-sm text-red-600">{error}</div>
              )}
            </div>
            <input
              type="file"
              id="dropzone-file"
              className="hidden"
              multiple={true}
              onChange={isFolderUpload ? handleFolderSelect : handleFileSelect}
              {...(isFolderUpload ? { webkitdirectory: 'true' } : {})}
            />
          </Label>
        </div>
      </Modal.Body>
      <Modal.Footer className="flex justify-end">
        <Button color="gray" onClick={handleClose} disabled={isUploading}>
          Cancel
        </Button>
        <Button
          color="blue"
          onClick={handleUpload}
          disabled={!selectedFiles || isUploading}
        >
          {isUploading ? 'Uploading...' : 'Upload'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
