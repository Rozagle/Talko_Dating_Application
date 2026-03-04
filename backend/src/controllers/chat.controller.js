import { generateStreamToken } from "../lib/stream.js";

export async function getStreamToken(req, res) {
    // generate a token for the Stream Chat API 
    try{
          if (!req.user) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const token = generateStreamToken(req.user._id.toString());
        res.status(200).json({ token });

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
}

