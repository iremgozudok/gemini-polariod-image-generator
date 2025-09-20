import { useState, useRef } from "react";
import "./App.css";
import ImageUploader from "./components/ImageUploader";

const API_KEY = import.meta.env.VITE_GEMINI_AI_API_KEY;

function App() {
  const [image1, setImage1] = useState<File | null>(null);
  const [image2, setImage2] = useState<File | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInput1Ref = useRef<HTMLInputElement>(null);
  const fileInput2Ref = useRef<HTMLInputElement>(null);

  const handleImageUpload = (
    file: File,
    setter: (file: File | null) => void
  ) => {
    if (file.type.startsWith("image/")) {
      setter(file);
      setError(null);
    } else {
      setError("Please select a valid image file.");
    }
  };

  const convertFileToGenerativePart = (file: File) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(",")[1];
        resolve({ inlineData: { data: base64, mimeType: file.type } });
      };
      reader.onerror = () => reject(new Error("File read error"));
      reader.readAsDataURL(file);
    });

  const downloadImage = () => {
    if (!resultImage?.startsWith("data:image/")) {
      setError("No image found to download.");
      return;
    }
    const link = document.createElement("a");
    link.href = resultImage;
    link.download = `polaroid-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const generateImage = async () => {
    if (!image1 || !image2) {
      setError("Please upload both images.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setResultImage(null);

    try {
      const prompt =
        "Make this image of two people look like it was taken with a Polaroid camera. The woman should be sitting on the man's lap, and they should be hugging naturally. Both faces clearly visible without distortion. Background should be a white curtain. Slight motion blur and flash effect.";

      const imageParts = await Promise.all([
        convertFileToGenerativePart(image1),
        convertFileToGenerativePart(image2),
      ]);

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-preview-image-generation:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }, ...imageParts] }],
            generationConfig: {
              responseModalities: ["IMAGE", "TEXT"],
              temperature: 0.7,
              maxOutputTokens: 8192,
            },
            safetySettings: [
              {
                category: "HARM_CATEGORY_HARASSMENT",
                threshold: "BLOCK_MEDIUM_AND_ABOVE",
              },
              {
                category: "HARM_CATEGORY_HATE_SPEECH",
                threshold: "BLOCK_MEDIUM_AND_ABOVE",
              },
            ],
          }),
        }
      );

      if (!response.ok) throw new Error(await response.text());

      const data = await response.json();
      const candidate = data.candidates?.[0];
      const parts = candidate?.content?.parts;

      const imagePart = parts?.find(
        (p: any) =>
          p.inlineData?.mimeType?.startsWith("image/") && p.inlineData.data
      );
      if (imagePart) {
        setResultImage(
          `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`
        );
        return;
      }

      const textPart = parts?.find((p: any) => p.text);
      if (textPart) {
        setResultImage("data:text/plain;base64," + btoa(textPart.text));
        return;
      }

      setError("Unexpected API response format.");
    } catch (err) {
      console.error("Error:", err);
      setError("An error occurred while creating the image. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white w-full">
      <div className="w-full px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-4">Polaroid Image Maker</h1>
          <p className="text-gray-400 text-xl">
            Upload two images and create a Polaroid-style picture
          </p>
        </header>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <ImageUploader
            title="First Image"
            image={image1}
            setImage={setImage1}
            inputRef={fileInput1Ref}
            handleUpload={handleImageUpload}
          />
          <ImageUploader
            title="Second Image"
            image={image2}
            setImage={setImage2}
            inputRef={fileInput2Ref}
            handleUpload={handleImageUpload}
          />
        </div>

        <div className="text-center mb-8">
          <button
            onClick={generateImage}
            disabled={!image1 || !image2 || isLoading}
            className={`px-8 py-3 rounded-lg font-semibold text-lg transition-colors ${
              !image1 || !image2 || isLoading
                ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                : "bg-white text-black hover:bg-gray-200"
            }`}
          >
            {isLoading ? "Image is being generated" : "Create Image"}
          </button>
        </div>

        {error && (
          <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {resultImage && (
          <div className="w-full">
            <h3 className="text-3xl font-semibold mb-6 text-center">
              The created Polaroid image
            </h3>
            {resultImage.startsWith("data:image/") ? (
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <img
                    src={resultImage}
                    alt="The created Polaroid"
                    className="max-w-full h-auto rounded-lg shadow-2xl"
                    style={{ maxHeight: "80vh" }}
                  />
                </div>
                <button
                  onClick={downloadImage}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center mx-auto"
                >
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 10v6m0 0l-3-3m3 3l3-3
                         m2 8H7a2 2 0 01-2-2V5a2 2
                         0 012-2h5.586a1 1 0
                         01.707.293l5.414 5.414a1 1
                         0 01.293.707V19a2 2
                         0 01-2 2z"
                    />
                  </svg>
                  Download Image
                </button>
              </div>
            ) : (
              <div className="bg-white p-6 rounded-lg">
                <pre className="text-black text-sm whitespace-pre-wrap max-w-full overflow-auto">
                  {resultImage.startsWith("data:text/plain;base64,")
                    ? atob(resultImage.replace("data:text/plain;base64,", ""))
                    : "Image created"}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
