import React from "react";
import { useState } from "react";
import {
  Sparkles,
  Scissors,
  Captions,
  Settings2,
  Play,
  Zap,
  Video,
  Download,
  WandSparkles,
  Youtube,
  Clock3,
  Languages,
  MonitorPlay,
  CheckCircle2
} from "lucide-react";

const styles = [
  { id: "viral", name: "Viral Bold", description: "Bold, attention-grabbing captions", className: "viral" },
  { id: "minimal", name: "Minimal", description: "Clean and professional", className: "minimal" },
  { id: "karaoke", name: "Karaoke", description: "Word-by-word highlighting", className: "karaoke" },
  { id: "neon", name: "Neon", description: "Glowing modern captions", className: "neon" },
  { id: "cinematic", name: "Cinematic", description: "Elegant movie-style subtitles", className: "cinematic" },
  { id: "creator", name: "Creator", description: "Social-media creator style", className: "creator" }
];

export default function App() {
  const [url, setUrl] = useState("");
  const [language, setLanguage] = useState("auto");
  const [duration, setDuration] = useState("30-60");
  const [captionStyle, setCaptionStyle] = useState("viral");
  const [position, setPosition] = useState("bottom");
  const [fontSize, setFontSize] = useState(32);
  const [outline, setOutline] = useState(true);
  const [shadow, setShadow] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [clips, setClips] = useState([]);

  const API_BASE = import.meta.env.VITE_API_URL || "";

  async function generateClips() {
    setMessage("");
    setClips([]);

    if (!url.trim()) {
      setMessage("Please enter a video URL.");
      return;
    }

    if (!/^https?:\/\/.+/i.test(url.trim())) {
      setMessage("Please enter a valid video URL.");
      return;
    }

    if (!API_BASE) {
      setMessage("Backend API is not configured. Set VITE_API_URL and redeploy.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          url: url.trim(),
          language,
          duration,
          captionStyle,
          position,
          fontSize,
          outline,
          shadow
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.message || "Video processing failed.");
      }

      setClips(data.clips || []);
      setMessage(data.message || "Processing request completed.");
    } catch (error) {
      setMessage(error.message || "Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Scissors size={23} />
          </div>
          <div>
            <h2>Clip Studio</h2>
            <span>AI VIDEO WORKSPACE</span>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>

        <div className="nav-item active">
          <MonitorPlay size={18} /> Dashboard
        </div>
        <div className="nav-item">
          <Video size={18} /> My Projects
        </div>
        <div className="nav-item">
          <Captions size={18} /> Caption Studio
        </div>
        <div className="nav-item">
          <Settings2 size={18} /> Settings
        </div>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <Sparkles size={20} />
            <h3>Creative mode</h3>
            <p>Turn your ideas into engaging short videos.</p>
          </div>
          <p className="version">AI CLIP STUDIO · v1.0</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Dashboard</span>
            <h1>AI Clip Studio</h1>
          </div>

          <div className="top-status">
            <span className="status-dot"></span>
            AI WORKSPACE
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <div className="eyebrow">
              <Sparkles size={15} /> INTELLIGENT VIDEO CREATION
            </div>
            <h2>
              Your long videos.
              <br />
              <span>Short-form magic.</span>
            </h2>
            <p>
              Transform authorised videos into engaging short clips
              with AI-assisted highlights and automatic captions.
            </p>
          </div>

          <div className="hero-graphic">
            <div className="hero-circle circle-one"></div>
            <div className="hero-circle circle-two"></div>
            <div className="hero-center">
              <WandSparkles size={44} />
            </div>
            <div className="floating-icon icon-one"><Scissors /></div>
            <div className="floating-icon icon-two"><Captions /></div>
            <div className="floating-icon icon-three"><Play /></div>
          </div>
        </section>

        <section className="workspace-grid">
          <div className="panel input-panel">
            <div className="panel-heading">
              <div className="heading-icon"><Youtube size={20} /></div>
              <div>
                <h3>Import your video</h3>
                <p>Paste a video link you are authorised to process.</p>
              </div>
            </div>

            <label className="field-label">VIDEO URL</label>
            <div className="url-input">
              <Youtube size={19} />
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste your YouTube or supported video URL..."
              />
            </div>

            <div className="settings-grid">
              <div>
                <label className="field-label">
                  <Languages size={14} /> SPOKEN LANGUAGE
                </label>
                <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                  <option value="auto">Auto detect</option>
                  <option value="en">English</option>
                  <option value="te">Telugu</option>
                  <option value="hi">Hindi</option>
                  <option value="ta">Tamil</option>
                  <option value="kn">Kannada</option>
                </select>
              </div>

              <div>
                <label className="field-label">
                  <Clock3 size={14} /> CLIP DURATION
                </label>
                <select value={duration} onChange={(e) => setDuration(e.target.value)}>
                  <option value="15-30">15–30 seconds</option>
                  <option value="30-60">30–60 seconds</option>
                  <option value="60-90">60–90 seconds</option>
                </select>
              </div>
            </div>

            <div className="divider"></div>

            <div className="section-heading">
              <div>
                <h3>Caption appearance</h3>
                <p>Choose how your captions should look.</p>
              </div>
              <Captions size={21} />
            </div>

            <div className="style-grid">
              {styles.map((style) => (
                <button
                  key={style.id}
                  className={`style-option ${captionStyle === style.id ? "selected" : ""}`}
                  onClick={() => setCaptionStyle(style.id)}
                >
                  <div className={`style-preview ${style.className}`}>
                    Aa
                  </div>
                  <div className="style-info">
                    <strong>{style.name}</strong>
                    <span>{style.description}</span>
                  </div>
                  {captionStyle === style.id && (
                    <CheckCircle2 className="selected-icon" size={17} />
                  )}
                </button>
              ))}
            </div>

            <div className="divider"></div>

            <div className="section-heading">
              <div>
                <h3>Advanced customization</h3>
                <p>Fine-tune your subtitle appearance.</p>
              </div>
              <Settings2 size={21} />
            </div>

            <div className="custom-grid">
              <div>
                <label className="field-label">CAPTION POSITION</label>
                <select value={position} onChange={(e) => setPosition(e.target.value)}>
                  <option value="top">Top</option>
                  <option value="center">Center</option>
                  <option value="bottom">Bottom</option>
                </select>
              </div>

              <div>
                <label className="field-label">FONT SIZE: {fontSize}px</label>
                <input
                  className="range-input"
                  type="range"
                  min="18"
                  max="52"
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="toggle-row">
              <label>
                <input type="checkbox" checked={outline} onChange={(e) => setOutline(e.target.checked)} />
                Text outline
              </label>

              <label>
                <input type="checkbox" checked={shadow} onChange={(e) => setShadow(e.target.checked)} />
                Text shadow
              </label>
            </div>

            <button className="generate-btn" onClick={generateClips} disabled={loading}>
              {loading ? (
                <>Processing request...</>
              ) : (
                <>
                  <Sparkles size={19} /> Find highlights & generate clips
                </>
              )}
            </button>

            {message && <div className="message-box">{message}</div>}
          </div>

          <div className="right-column">
            <div className="panel preview-panel">
              <div className="section-heading">
                <div>
                  <h3>Caption preview</h3>
                  <p>Live style preview</p>
                </div>
                <span className="preview-tag">9:16</span>
              </div>

              <div className="phone-preview">
                <div className="preview-top">
                  <span>● PREVIEW</span>
                  <span>HD</span>
                </div>

                <div className="preview-play">
                  <Play size={30} fill="white" />
                </div>

                <div
                  className={`preview-caption ${captionStyle}`}
                  style={{
                    fontSize: `${fontSize}px`,
                    top: position === "top" ? "18%" : position === "center" ? "48%" : "auto",
                    bottom: position === "bottom" ? "17%" : "auto",
                    WebkitTextStroke: outline ? "1px #000" : "0",
                    textShadow: shadow ? "2px 3px 8px #000" : "none"
                  }}
                >
                  CREATE
                  <br />
                  SOMETHING
                  <br />
                  AMAZING.
                </div>

                <div className="preview-footer">
                  <span>@yourchannel</span>
                  <span>♥ 24.8K</span>
                </div>
              </div>

              <div className="preview-note">
                <Sparkles size={15} />
                Your selected caption settings appear in this preview.
              </div>
            </div>

            <div className="panel process-panel">
              <h3>How it works</h3>

              <div className="process-step">
                <div className="step-number">01</div>
                <div>
                  <strong>Import video</strong>
                  <p>Add a supported video source.</p>
                </div>
              </div>

              <div className="process-step">
                <div className="step-number">02</div>
                <div>
                  <strong>AI analysis</strong>
                  <p>Identify engaging moments and speech.</p>
                </div>
              </div>

              <div className="process-step">
                <div className="step-number">03</div>
                <div>
                  <strong>Generate clips</strong>
                  <p>Apply captions and export short videos.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="panel results-panel">
          <div className="section-heading">
            <div>
              <h3>Generated clips</h3>
              <p>Your processed short videos will appear here.</p>
            </div>
            <span className="results-count">{clips.length} CLIPS</span>
          </div>

          {clips.length === 0 ? (
            <div className="empty-results">
              <div className="empty-icon"><Video size={28} /></div>
              <h3>No clips generated yet</h3>
              <p>Import a supported video and start creating.</p>
            </div>
          ) : (
            <div className="clips-grid">
              {clips.map((clip, index) => (
                <div className="clip-card" key={clip.id || index}>
                  <div className="clip-thumbnail">
                    <Play size={28} />
                  </div>
                  <h4>{clip.title || `Generated clip ${index + 1}`}</h4>
                  <p>{clip.duration || "Short video"}</p>
                  {clip.download_url && (
                    <a href={clip.download_url} target="_blank" rel="noreferrer">
                      <Download size={16} /> Download
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <footer>
          <span>AI CLIP STUDIO</span>
          <span>CREATE · EDIT · SHARE</span>
        </footer>
      </main>
    </div>
  );
}
