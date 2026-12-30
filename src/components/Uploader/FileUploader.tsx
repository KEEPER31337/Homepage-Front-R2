import React from 'react';

import { FileRejection, useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { Typography } from '@mui/material';
import { VscNewFile } from 'react-icons/vsc';
import { FileInfo } from '@api/dto';
import { FILE, MAX_FILE_SIZE } from '@constants/apiResponseMessage';
import FileUploadListTable, { FileUploadListItem } from './FileUploadList';

let nextUploadFileKey = 0;
const uploadFileKeyMap = new WeakMap<File, number>();

const getUploadFileKey = (file: File) => {
  const existingKey = uploadFileKeyMap.get(file);
  if (existingKey !== undefined) return existingKey;

  nextUploadFileKey += 1;
  uploadFileKeyMap.set(file, nextUploadFileKey);
  return nextUploadFileKey;
};

interface FileUploaderProps {
  existingFiles?: FileInfo[];
  files: File[];
  setFiles: React.Dispatch<React.SetStateAction<File[]>>;
  setFileIdsToDelete?: React.Dispatch<React.SetStateAction<number[]>>;
}

const FileUploader = ({
  existingFiles = [],
  files: filesToAdd,
  setFiles: setFilesToAdd,
  setFileIdsToDelete,
}: FileUploaderProps) => {
  const onDrop = (acceptedFiles: File[]) => {
    acceptedFiles.forEach((file) => {
      getUploadFileKey(file);
    });
    setFilesToAdd((prevFiles) => [...prevFiles, ...acceptedFiles]);
  };

  const onDropRejected = (rejectedFiles: FileRejection[]) => {
    rejectedFiles.forEach(({ errors }) => {
      errors.forEach((error) => {
        if (error.code === 'file-too-large') {
          toast.error(FILE.error.exceedFileSize, {
            style: {
              maxWidth: 1500,
            },
          });
        } else if (error.code === 'file-invalid-type') {
          toast.error(FILE.error.disallowedFileExtension, {
            style: {
              maxWidth: 1500,
            },
          });
        }
      });
    });
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected,
    maxSize: MAX_FILE_SIZE,
    accept: {
      'image/jpg': ['.jpg', '.jpeg', '.png', '.gif', '.svg', '.bmp', '.ico'],
      'video/mp4': ['.mp4'],
      'audio/mp3': ['.mp3'],
      'audio/wav': ['.wav'],
      'text/plain': ['.txt'],
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.doc', '.docx'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xls', '.xlsx'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.ppt', '.pptx'],
      'application/zip': ['.zip'],
      'application/x-7z-compressed': ['.7z'],
      'application/vnd.hancom.hwpx': ['.hwp', '.hwpx'],
    },
  });

  const handleDeleteUploadFileClick = ({ fileId, file: targetUploadFile }: FileUploadListItem) => {
    if (fileId !== undefined && setFileIdsToDelete) {
      setFileIdsToDelete((prevFileIds) => [...prevFileIds, fileId]);
      return;
    }

    setFilesToAdd((prevFiles) => prevFiles.filter((file) => file !== targetUploadFile));
  };

  const uploadFileList: FileUploadListItem[] = [
    ...existingFiles.map((file) => ({
      key: `existing-${file.fileId}`,
      name: file.name,
      size: file.size,
      fileId: file.fileId,
    })),
    ...filesToAdd.map((file) => ({
      key: `new-${getUploadFileKey(file)}`,
      name: file.name,
      size: file.size,
      file,
    })),
  ];

  return (
    <div className="space-y-4">
      {uploadFileList.length > 0 && (
        <FileUploadListTable files={uploadFileList} onDeleteButtonClick={handleDeleteUploadFileClick} />
      )}
      <div
        {...getRootProps()}
        className={`flex h-28 w-full items-center justify-center border border-dashed border-pointBlue text-pointBlue ${
          isDragActive ? 'bg-pointBlue/10' : ''
        }`}
      >
        <input {...getInputProps()} />
        <span className="text-center">
          <VscNewFile size={30} className="mr-2 inline" />
          <Typography className="inline">
            클릭 또는 드래그하여 파일을 첨부하세요
            <Typography className="block" variant="caption">
              지원하는 파일: .jpg, .jpeg, .png, .gif, .svg, .mp4, .mp3, .txt, .pdf, .docx, .xlsx, .pptx, .zip, .7z,
              .hwpx, etc.
            </Typography>
          </Typography>
        </span>
      </div>
    </div>
  );
};
export default FileUploader;
