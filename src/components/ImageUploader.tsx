import React from "react";

type ImageUploaderProps = {
  title: string;
  image: File | null;
  setImage: (file: File | null) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  handleUpload: (file: File, setter: (file: File | null) => void) => void;
};

const ImageUploader: React.FC<ImageUploaderProps> = ({
  title,
  image,
  setImage,
  inputRef,
  handleUpload,
}) => {
  return (
    <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-700">
      <h3 className="text-xl font-semibold mb-4 text-white">{title}</h3>
      <div className="border-2 border-dashed border-zinc-600 rounded-lg p-8 text-center">
        {image ? (
          <div className="space-y-4">
            <img
              src={URL.createObjectURL(image)}
              alt={title}
              className="max-w-full h-48 object-cover mx-auto rounded"
            />
            <p className="text-gray-300">{image.name}</p>
            <button
              onClick={() => setImage(null)}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors"
            >
              Remove
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-gray-400">
              <svg
                className="w-12 h-12 mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2
                     l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01
                     M6 20h12a2 2 0 002-2V6a2 2 0
                     00-2-2H6a2 2 0 00-2 2v12a2 2
                     0 002 2z"
                />
              </svg>
              <p>Click to upload image</p>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={(e) =>
                e.target.files?.[0] && handleUpload(e.target.files[0], setImage)
              }
              className="hidden"
            />
            <button
              onClick={() => inputRef.current?.click()}
              className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded transition-colors"
            >
              Select
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageUploader;
