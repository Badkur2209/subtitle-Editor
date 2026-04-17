import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "../utils/config.ts";

interface Channel {
  id: number;
  channel_name: string;
}

interface Video {
  id: number;
  video_title: string;
  link: string;
}

interface Segment {
  start: string;
  end: string;
  text: string;
}

const LANG_KEYS = [
  "english",
  "hindi",
  "marathi",
  "bengali",
  "gujarati",
  "telugu",
];

const Translate: React.FC = () => {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [sourceLangKey, setSourceLangKey] = useState<string>("english");
  const [targetLangKey, setTargetLangKey] = useState<string>("hindi");
  const [segments, setSegments] = useState<Segment[]>([]);
  const [translatedSegments, setTranslatedSegments] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);

  // Prevent selecting same language
  useEffect(() => {
    if (sourceLangKey === targetLangKey) {
      const alternative =
        LANG_KEYS.find((lang) => lang !== sourceLangKey) || "english";
      setTargetLangKey(alternative);
    }
  }, [sourceLangKey, targetLangKey]);

  // Load channels on mount
  useEffect(() => {
    const fetchChannels = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/channels`);
        setChannels(res.data);
      } catch (err) {
        setError("Failed to load channels");
      }
    };
    fetchChannels();
  }, []);

  // Load videos when channel changes
  useEffect(() => {
    if (!selectedChannel) return;
    const fetchVideos = async () => {
      try {
        //  `${API_BASE_URL}/textbased/save`,
        const res = await axios.get(
          `${API_BASE_URL}/videos/${selectedChannel.id}`
        );
        setVideos(res.data);
      } catch (err) {
        setError("Failed to load videos");
      }
    };
    fetchVideos();
  }, [selectedChannel]);

  // Auto-save every 30 sec
  useEffect(() => {
    if (!selectedVideo) return;
    const interval = setInterval(() => {
      // handleSave();
    }, 30000);
    return () => clearInterval(interval);
  }, [selectedVideo, translatedSegments]);

  // Utility: Parse .vtt into segments
  const parseVTT = (content: string): Segment[] => {
    const lines = content.split("\n");
    let segments: Segment[] = [];
    let i = 0;
    while (i < lines.length) {
      if (lines[i].includes("-->")) {
        const [start, end] = lines[i].split(" --> ").map((s) => s.trim());
        let textLines: string[] = [];
        i++;
        while (i < lines.length && lines[i].trim() !== "") {
          textLines.push(lines[i]);
          i++;
        }
        segments.push({
          start,
          end,
          text: textLines.join(" "),
        });
      }
      i++;
    }
    return segments;
  };

  // Utility: Build VTT back
  const buildVTT = (segments: Segment[], translations: string[]): string => {
    return (
      "WEBVTT\n\n" +
      segments
        .map(
          (seg, idx) =>
            `${seg.start} --> ${seg.end}\n${translations[idx] || ""}\n`
        )
        .join("\n")
    );
  };

  // Utility: Extract YouTube ID
  const extractYouTubeId = (url: string): string | null => {
    const match = url.match(/(?:v=|\.be\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : null;
  };

  // Handler: Load VTT
  // const handleLoadVTT = async () => {
  //   if (!selectedChannel || !selectedVideo) return;
  //   setLoading(true);
  //   setError(null);
  //   try {
  //     const res = await axios.get(`${API_BASE_URL}/vtt`, {
  //       params: {
  //         channel: selectedChannel.channel_name,
  //         video: selectedVideo.video_title,
  //       },
  //     });
  //     const parsed = parseVTT(res.data);
  //     setSegments(parsed);
  //     setTranslatedSegments(Array(parsed.length).fill(""));
  //   } catch (err) {
  //     setError("Failed to load VTT file");
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const handleLoadVTT = async () => {
    if (!selectedVideo) return;
    setLoading(true);
    setError(null);
    try {
      // Now call backend with videoId (not channel + videoTitle)
      const res = await axios.get(
        `${API_BASE_URL}/vtt/${selectedVideo.id}/${sourceLangKey}`
      );

      const parsed = parseVTT(res.data.content);
      setSegments(parsed);
      setTranslatedSegments(Array(parsed.length).fill(""));

      // You also get the YouTube link back if you want:
      // res.data.link
    } catch (err) {
      setError("Failed to load VTT file");
    } finally {
      setLoading(false);
    }
  };

  // Handler: Save VTT
  // const handleSave = async () => {
  //   if (!selectedVideo) return;
  //   setSaving(true);
  //   try {
  //     const content = buildVTT(segments, translatedSegments);
  //     await axios.post(`${API_BASE_URL}/vtt/${selectedVideo.id}/translate`, {
  //       language: targetLangKey,
  //       content,
  //       userId: 1,
  //       status: "in-progress",
  //     });
  //   } catch (err) {
  //     setError("Failed to save translation");
  //   } finally {
  //     setSaving(false);
  //   }
  // };
  
  const handleSave = async () => {
    if (!selectedVideo) return;
    setSaving(true);
    try {
      const content = buildVTT(segments, translatedSegments);
      await axios.post(`${API_BASE_URL}/vtt/${selectedVideo.id}/translate`, {
        language: targetLangKey,
        content, // full WEBVTT string
      });
    } catch (err) {
      setError("Failed to save translation");
    } finally {
      setSaving(false);
    }
  };
  // Utility to sanitize filenames by removing unsupported characters
  const sanitizeFilename = (name: string): string => {
    return name.replace(/[<>:"/\\|?*\x00-\x1F]/g, "_").trim();
  };
  // Handler: Export to .vtt
  const handleExport = () => {
    if (!selectedVideo) return;
    const content = buildVTT(segments, translatedSegments);
    const blob = new Blob([content], { type: "text/vtt;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    // sanitize the file title
    const safeTitle = sanitizeFilename(selectedVideo.video_title);
    const filename = `${safeTitle}_${targetLangKey}.vtt`;

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const videoId = selectedVideo ? extractYouTubeId(selectedVideo.link) : null;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold mb-4">VTT Translator</h1>

      {error && <p className="text-red-500">{error}</p>}
      {loading && <p className="text-blue-500">Loading...</p>}
      {saving && <p className="text-green-500">Saving...</p>}

      {/* Channel selector */}
      <select
        className="border p-2 mr-4"
        onChange={(e) =>
          setSelectedChannel(
            channels.find((ch) => ch.id === Number(e.target.value)) || null
          )
        }
      >
        <option value="">Select Channel</option>
        {channels.map((ch) => (
          <option key={ch.id} value={ch.id}>
            {ch.channel_name}
          </option>
        ))}
      </select>

      {/* Video selector */}
      <select
        className="border p-2 mr-4"
        onChange={(e) =>
          setSelectedVideo(
            videos.find((v) => v.id === Number(e.target.value)) || null
          )
        }
      >
        <option value="">Select Video</option>
        {videos.map((v) => (
          <option key={v.id} value={v.id}>
            {v.video_title}
          </option>
        ))}
      </select>

      {/* Language selectors */}
      <div className="flex space-x-4">
        <select
          value={sourceLangKey}
          onChange={(e) => setSourceLangKey(e.target.value)}
          className="border p-2"
        >
          {LANG_KEYS.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
        <select
          value={targetLangKey}
          onChange={(e) => setTargetLangKey(e.target.value)}
          className="border p-2"
        >
          {LANG_KEYS.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
      </div>

      {/* YouTube embed */}
      {videoId && (
        <iframe
          className="w-full h-64"
          src={`https://www.youtube.com/embed/${videoId}`}
          title="YouTube player"
          allowFullScreen
        />
      )}

      {/* Load button */}
      <button
        onClick={handleLoadVTT}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Load VTT
      </button>

      {/* Grid for subtitles */}
      {/*<div className="grid grid-cols-2 gap-4">
        {segments.map((seg, idx) => (
          <React.Fragment key={idx}>
            <textarea
              readOnly
              value={seg.text}
              className="w-full border p-2 bg-gray-100"
            />
            <textarea
              value={translatedSegments[idx]}
              onChange={(e) => {
                const copy = [...translatedSegments];
                copy[idx] = e.target.value;
                setTranslatedSegments(copy);
              }}
              className="w-full border p-2"
              placeholder="Type translation..."
            />
          </React.Fragment>
        ))}
      </div>*/}
      <table className="table-auto w-full border-collapse border border-gray-400">
        <thead className="bg-gray-200">
          <tr>
            <th className="border p-2">#</th>
            <th className="border p-2">Start</th>
            <th className="border p-2">End</th>
            <th className="border p-2">Original</th>
            <th className="border p-2">Translation</th>
          </tr>
        </thead>
        <tbody>
          {segments.map((seg, idx) => (
            <tr key={idx}>
              <td className="border p-2 text-center">{idx + 1}</td>
              <td className="border p-2">{seg.start}</td>
              <td className="border p-2">{seg.end}</td>
              <td className="border p-2 bg-gray-100">{seg.text}</td>
              <td className="border p-2">
                <textarea
                  value={translatedSegments[idx]}
                  onChange={(e) => {
                    const copy = [...translatedSegments];
                    copy[idx] = e.target.value;
                    setTranslatedSegments(copy);
                  }}
                  className="w-full border p-1"
                  placeholder="Type translation..."
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* Save and Export */}
      <div className="flex space-x-4">
        <button
          onClick={handleSave}
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          Save Now
        </button>
        <button
          onClick={handleExport}
          className="bg-purple-500 text-white px-4 py-2 rounded"
        >
          Export .vtt
        </button>
      </div>
    </div>
  );
};

export default Translate;
