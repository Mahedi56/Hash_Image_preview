import express from "express";
import { Readable } from "node:stream";
import { Response } from "express";
import cors from "cors";
import sharp from "sharp";
import { rgbaToThumbHash } from "thumbhash";
import "dotenv/config";

const app = express();
const port = process.env.PORT;

app.use(express.json());
app.use(cors());

app.post("/hash", async (req, res) => {
  try {
    const thumbHashData = await generateThumbHash(req, res);

    res.status(200).json({ thumbHash: thumbHashData });
  } catch (error) {
    console.error("Error Generating ThumbHash:", error);
    res.status(500).json({ error: "Failed to generate ThumbHash" });
  }
});
async function generateThumbHash(readableStream: Readable, res: Response) {
  const thumbHashProcessor = sharp()
    .resize(100, 100, { fit: "inside" })
    .ensureAlpha()
    .raw();
  thumbHashProcessor.on("error", (err) => {
    console.error("stream error", err);
    res.status(500).json({ error: `stream processing failed ${err}` });
  });
  readableStream.pipe(thumbHashProcessor);
  const { data, info } = await thumbHashProcessor.toBuffer({
    resolveWithObject: true,
  });
  const thumbHash = rgbaToThumbHash(info.width, info.height, data);
  console.log("width:", info.width);
  console.log("height:", info.height);
  console.log("thumbhash: ", thumbHash);
  const thumbHashBase64 = Buffer.from(thumbHash).toString("base64");
  console.log("thumbhashBase64", thumbHashBase64);
  return thumbHashBase64;
}
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
