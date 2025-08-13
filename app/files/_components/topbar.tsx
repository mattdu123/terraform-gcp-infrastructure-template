'use client';
import { TextInput, Dropdown, Button } from 'flowbite-react';
import { SearchIcon } from '@/components/common/icons';
import {
  UploadIcon,
  PlusIcon,
  RightArrowIcon,
  ListOutlineIcon,
  FileIcon,
  FolderIcon,
} from '@/components/common/icons';

interface TopBarProps {
  onFileUploadClick: () => void;
  onFolderUploadClick: () => void;
}

export default function TopBar({
  onFileUploadClick,
  onFolderUploadClick,
}: TopBarProps) {
  return (
    <div className="flex flex-row items-center justify-center gap-4 p-4 px-8">
      <TextInput
        id="search"
        type="text"
        icon={() => (
          <span className="w-[18px] h-[18px]">
            <SearchIcon />
          </span>
        )}
        placeholder="Quick Search"
        className="w-[457px] h-[42px]"
      />
      <Dropdown
        color="gray"
        outline
        label={
          <div className="flex items-center gap-2">
            <span className="w-[18px] h-[18px]">
              <UploadIcon />
            </span>
            <span>Upload</span>
          </div>
        }
        dismissOnClick={true}
        className="flex items-center justify-center text-sm"
        arrowIcon={false}
        placement="bottom-start"
      >
        <Dropdown.Item onClick={onFileUploadClick}>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 flex items-center justify-center">
              <FileIcon />
            </span>
            <span>Upload Files</span>
          </div>
        </Dropdown.Item>
        <Dropdown.Item onClick={onFolderUploadClick}>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 flex items-center justify-center">
              <FolderIcon />
            </span>
            <span>Upload Folder</span>
          </div>
        </Dropdown.Item>
      </Dropdown>
      <span className="ml-10 w-7 h-7">
        <ListOutlineIcon />
      </span>
      <Button
        color="gray"
        size="lg"
        className="w-[234px] h-[52px] border border-gray-800"
      >
        <span className="w-6 h-6">
          <PlusIcon />
        </span>
        <span className="ml-2 text-blue-600 text-base">Create New Dataset</span>
      </Button>
      <Button
        color="gray"
        size="lg"
        className="w-[188px] h-[52px] border border-gray-800"
      >
        <span className="text-blue-600 text-base">Go to Datasets</span>
        <span className="ml-2 w-6 h-6">
          <RightArrowIcon />
        </span>
      </Button>
    </div>
  );
}
