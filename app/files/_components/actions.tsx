'use client';
import { Button } from 'flowbite-react';
import { useState } from 'react';
import { Dropdown } from 'flowbite-react';
import { FolderPlusIcon, TrashIcon } from '../../../components/common/icons';

export default function Actions() {
  const [selectedButton, setSelectedButton] = useState<string | null>(null);

  const buttons = ['All Files', 'Images', 'Audio', 'Texts'];
  return (
    <div>
      <div className="flex flex-row gap-4 justify-center pt-16">
        {buttons.map((buttonText) => (
          <Button
            key={buttonText}
            color="gray"
            pill
            size="lg"
            className={`w-[90px] h-[48px] ${
              selectedButton === buttonText
                ? 'border border-blue-600 bg-transparent hover:bg-transparent'
                : 'border-none hover:bg-transparent'
            }`}
            onClick={() => setSelectedButton(buttonText)}
          >
            <span
              className={`whitespace-nowrap text-base ${
                selectedButton === buttonText
                  ? 'text-blue-600'
                  : 'text-gray-900'
              }`}
            >
              {buttonText}
            </span>
          </Button>
        ))}
      </div>
      <div className="flex flex-row justify-between pl-20 pr-20">
        <div className="flex gap-6">
          <Button
            color="gray"
            className="w-[120px] h-[34px] flex items-center justify-center border border-gray-800 hover:bg-transparent"
          >
            <span className="text-sm whitespace-nowrap">Clear Selection</span>
          </Button>
          <Button
            color="gray"
            className="w-[65px] h-[34px] flex items-center justify-center border border-gray-800 hover:bg-transparent"
          >
            <span className="text-sm whitespace-nowrap">Add All</span>
          </Button>
        </div>
        <div>
          <Dropdown
            color="gray"
            outline
            label="Other Actions"
            dismissOnClick={true}
            className="flex items-center justify-center text-sm"
          >
            <Dropdown.Item>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 flex items-center justify-center">
                  <FolderPlusIcon />
                </span>
                <span>Add to Dataset</span>
              </div>
            </Dropdown.Item>
            <Dropdown.Item>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 flex items-center justify-center">
                  <TrashIcon />
                </span>
                <span>Delete Files</span>
              </div>
            </Dropdown.Item>
          </Dropdown>
        </div>
      </div>
    </div>
  );
}
