"use client";

import { Attachment01Icon, Image01Icon, Upload04Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadList,
  type FileUploadRejectReason,
  FileUploadTrigger,
} from "@/components/ui/file-upload";

import type { DemoMap } from "./types";

function FileUploadDemo() {
  return (
    <FileUpload multiple maxFiles={5} className="max-w-md">
      <FileUploadDropzone>
        <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <HugeiconsIcon icon={Upload04Icon} strokeWidth={2} aria-hidden="true" />
        </span>
        <span className="font-medium">Drop files here or click to browse</span>
        <span className="text-muted-foreground text-xs">Up to 5 files of any type</span>
      </FileUploadDropzone>
      <FileUploadList />
    </FileUpload>
  );
}

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

const reasons: Record<FileUploadRejectReason, string> = {
  type: "is not an image",
  size: "is larger than 2 MB",
  count: "is over the limit of 4 images",
};

function FileUploadImagesDemo() {
  const [files, setFiles] = React.useState<File[]>([]);
  const [rejections, setRejections] = React.useState<string[]>([]);
  // Each attempt starts with a clean slate; this pick's rejections follow.
  const clearRejections = () => setRejections([]);

  return (
    <FileUpload
      value={files}
      onValueChange={setFiles}
      accept="image/*"
      multiple
      maxFiles={4}
      maxSize={MAX_IMAGE_SIZE}
      onFileReject={(file, reason) =>
        setRejections((current) => [...current, `${file.name} ${reasons[reason]}.`])
      }
      className="max-w-md"
    >
      <FileUploadDropzone
        aria-describedby="file-upload-demo-errors"
        onClick={clearRejections}
        onDrop={clearRejections}
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <HugeiconsIcon icon={Image01Icon} strokeWidth={2} aria-hidden="true" />
        </span>
        <span className="font-medium">Add product photos</span>
        <span className="text-muted-foreground text-xs">Up to 4 images, 2 MB each</span>
      </FileUploadDropzone>
      <div
        id="file-upload-demo-errors"
        role="alert"
        className="grid gap-1 text-destructive text-sm empty:hidden"
      >
        {rejections.map((message) => (
          <p key={message}>{message}</p>
        ))}
      </div>
      <FileUploadList className="@lg:grid-cols-2">
        {files.map((file) => (
          <FileUploadItem key={`${file.name}-${file.size}-${file.lastModified}`} file={file}>
            <FileUploadItemDelete />
          </FileUploadItem>
        ))}
      </FileUploadList>
    </FileUpload>
  );
}

function FileUploadTriggerDemo() {
  return (
    <FileUpload
      multiple
      accept=".pdf,.doc,.docx,text/plain"
      maxSize={10 * 1024 * 1024}
      name="attachments"
      className="max-w-sm"
    >
      <div className="flex flex-wrap items-center gap-3">
        <FileUploadTrigger asChild>
          <Button variant="outline">
            <HugeiconsIcon icon={Attachment01Icon} strokeWidth={2} aria-hidden="true" />
            Attach files
          </Button>
        </FileUploadTrigger>
        <span className="text-muted-foreground text-xs">PDF, Word, or text up to 10 MB</span>
      </div>
      <FileUploadList />
    </FileUpload>
  );
}

const demos: DemoMap = {
  "file-upload": FileUploadDemo,
  "file-upload-images": FileUploadImagesDemo,
  "file-upload-trigger": FileUploadTriggerDemo,
};

export default demos;
