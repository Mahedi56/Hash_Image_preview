import { useState } from "react";
import { thumbHashToDataURL } from "thumbhash";


const HashImage = () => {
  const [loading, setLoading] = useState(false);
  const [thumbHashImage, setThumbHashImage] = useState<string | null>(null);
  const baseURL = `http://${window.location.hostname}:3000/`;
  const handleImageSubmit = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);

    try {
      const response = await fetch(`${baseURL}hash`, {
        method: "POST",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      if (!response.ok) {
        throw new Error("Failed to generate thumbhash");
      }

      const data = await response.json();
      const thumbHashBytes = Uint8Array.from(atob(data.thumbHash), (c) =>
        c.charCodeAt(0)
      );
      const dataUrl = thumbHashToDataURL(thumbHashBytes);
      setThumbHashImage(dataUrl);
    } catch (err) {
      console.error("Error uploading image:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-4">
        <label
          htmlFor="image-upload"
          className="font-medium px-4 py-2 bg-blue-500 text-white cursor-pointer"
        >
          {loading ? "Processing..." : "Choose image from your local machine"}
        </label>
        <input
          id="image-upload"
          type="file"
          accept="image/*"
          onChange={handleImageSubmit}
          className="hidden"
          disabled={loading}
        />
      </div>
      {thumbHashImage && (
        <div>
          <h3 className="font-semibold mb-2">ThumbHash Image:</h3>
          <img
            src={thumbHashImage}
            alt="Thumbhash preview"
            className="border border-gray-300 rounded w-[250px] h-[250px]"
          />
        </div>
      )}
    </div>
  );
};

export default HashImage;
