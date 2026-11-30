import React, { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
// store
import type { ToolState } from "../../src/store";
import { handleUpload } from "../../src/handlers/handleUpload";
import { handleChange } from "../../src/handlers/handleChange";
import { useFileStore } from "../../src/file-store";
// types
import type { tools } from "../../src/content";
import { preloadPdfjs } from "../../src/utils";
import type { Paths } from "../../src/content/content";
type AcceptedFileTypes = {
  [key in ".pdf" | ".pptx" | ".docx" | ".xlsx" | ".jpg" | ".html"]: string;
};
interface FileInputFormProps {
  data: {
    type: string;
    to: string;
  };
  acceptedFileTypes: AcceptedFileTypes;
  errors: any;
  lang: string;
  tools: tools;
}
export const FileInputForm: React.FC<FileInputFormProps> = ({
  data,
  acceptedFileTypes,
  errors,
  lang,
  tools,
}) => {
  const path = data.to.replace("/", "") as Paths;
  const errorMessage = useSelector(
    (state: { tool: ToolState }) => state.tool.errorMessage,
  );
  const fileName = useSelector(
    (state: { tool: ToolState }) => state.tool.fileName,
  );
  const passwords = useSelector(
    (state: { tool: ToolState }) => state.tool.passwords,
  );
  const converter = useSelector(
    (state: { tool: ToolState }) => state.tool.converter,
  );
  const selectedLanguages = useSelector(
    (state: { tool: ToolState }) => state.tool.selectedLanguages,
  );
  const dispatch = useDispatch();
  // file store
  const { files, setFiles, setFileInput, setDownloadBlob, setSubmitBtn } =
    useFileStore();

  // refs
  const fileInput = useRef<HTMLInputElement>(null);
  const submitBtn = useRef<HTMLButtonElement>(null);
  const downloadBtn = useRef<HTMLAnchorElement>(null);
  // The button and its file input are server-rendered and work before the
  // JS has loaded. A file picked or dropped before then is recorded by
  // EarlyDrop.astro (which also shows the overlay/spinner) and processed
  // here once React is ready, so nothing is lost.
  const handledChange = useRef(false);
  useEffect(() => {
    setFileInput(fileInput);
    setSubmitBtn(submitBtn);
    const w = window as Window & {
      __toolReady?: boolean;
      __earlyFiles?: FileList | null;
      __hideEarlyDrop?: () => void;
    };
    w.__toolReady = true;
    const early = w.__earlyFiles;
    w.__earlyFiles = null;
    if (!handledChange.current && early && early.length) {
      handleChange(
        { target: { files: early } } as unknown as React.ChangeEvent<HTMLInputElement>,
        dispatch, setFiles, errors, files, path,
      );
    }
    // hide the early spinner once the file view has had a frame to render
    requestAnimationFrame(() => w.__hideEarlyDrop?.());
    // PDF tools: warm up pdf.js while the user is still choosing a file
    if (data.type === ".pdf") preloadPdfjs();
  }, [setFileInput, setSubmitBtn]);
  return (
    <form
      onClick={(e) => {
        e.stopPropagation();
      }}
      onSubmit={(e) =>
        handleUpload(
          e,
          dispatch,
          {
            path,
            errorMessage,
            fileName,
            passwords,
            converter,
            selectedLanguages,
          },
          files,
          errors,
          setDownloadBlob,
        )
      }
      method="POST"
      encType="multipart/form-data"
    >
      <div
        className={`upload-btn ${path}`}
        onClick={(e) => {
          e.stopPropagation();
        }}
        role="button"
      >
        {lang == "ar" ? (
          <bdi>
            {tools.select} {tools.files}
            <span className="text-uppercase">
              {data.type.replace(".", "")}
            </span>{" "}
          </bdi>
        ) : (
          <bdi>
            {tools.select}{" "}
            <span className="text-uppercase">{data.type.replace(".", "")}</span>{" "}
            {tools.files}
          </bdi>
        )}
        <input
          type="file"
          name="files"
          accept={
            acceptedFileTypes[data.type as keyof typeof acceptedFileTypes]
          }
          multiple
          autoComplete="off"
          aria-label={`${tools.select} ${data.type.replace(".", "").toUpperCase()} ${tools.files}`}
          ref={fileInput}
          className="position-absolute file-input"
          onClick={(e) => {
            e.stopPropagation();
          }}
          onChange={(e) => {
            handledChange.current = true;
            handleChange(e, dispatch, setFiles, errors, files, path);
          }}
        />
      </div>
      <a
        href=""
        className="d-none"
        ref={downloadBtn}
        download="__output.pdf"
      ></a>
      <button type="submit" ref={submitBtn} className="d-none">
        submit
      </button>
    </form>
  );
};
