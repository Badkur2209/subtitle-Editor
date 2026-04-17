// // controllers/channelController.js (ES module syntax)
// import Channel from "../models/Channel.js";

// export async function createChannel(req, res) {
//   try {
//     const { channel_name, description } = req.body;
//     const channel = await Channel.create({
//       channel_name,
//       description,
//     });
//     res.status(201).json(channel);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// }
// controllers/channelController.js
import Channel from "../models/Channel.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Needed for ES modules to get __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function createChannel(req, res) {
  try {
    const { channel_name, description } = req.body;

    // Create channel in DB
    const channel = await Channel.create({
      channel_name,
      description,
    });

    // Create folder inside subtitle-backend/storage/channel_name
    const storagePath = path.join(
      __dirname,
      "..",
      "storage",
      channel_name
    );

    await fs.promises.mkdir(storagePath, { recursive: true });

    res.status(201).json(channel);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
