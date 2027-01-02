
import os
import re
import json
import socket
import ipaddress
import subprocess
import tempfile
import uuid
from pathlib import Path
from urllib.parse import urlparse

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, HttpUrl
from openai import OpenAI


# Configuration
BASE_DIR = Path(__file__).resolve().parent
CLIPS_DIR = BASE_DIR / "clips"
CLIPS_DIR.mkdir(exist_ok=True)

app = FastAPI(title="AI Clip Studio API")

origins = os.getenv("CORS_ORIGINS", "*").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[x.strip() for x in origins],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/clips", StaticFiles(directory=CLIPS_DIR), name="clips")


class AnalyzeRequest(BaseModel):
    url: HttpUrl
    language: str = "English"
    duration: int = 45
    caption_style: str = "viral"
    position: str = "bottom"
    fontSize: int = 24
    outline: bool = True
    shadow: bool = True


def check_public_url(url):
    parsed = urlparse(url)

    if parsed.scheme != "https":
        raise ValueError("Only HTTPS video URLs are accepted.")

    if not parsed.hostname:
        raise ValueError("Invalid video URL.")

    try:
        addresses = socket.getaddrinfo(
            parsed.hostname, 443, type=socket.SOCK_STREAM
        )
        for item in addresses:
            ip = ipaddress.ip_address(item[4][0])
            if not ip.is_global:
                raise ValueError("Private or restricted URLs are not allowed.")
    except socket.gaierror:
        raise ValueError("Could not resolve video host.")


def download_video(url, destination):
    check_public_url(url)

    total = 0
    limit = 500 * 1024 * 1024

    with httpx.stream(
        "GET",
        url,
        follow_redirects=False,
        timeout=60
    ) as response:
        response.raise_for_status()

        content_type = response.headers.get("content-type", "").lower()
        if "video/" not in content_type and "octet-stream" not in content_type:
            raise ValueError("The URL does not appear to point to a video.")

        with open(destination, "wb") as file:
            for chunk in response.iter_bytes():
                total += len(chunk)
                if total > limit:
                    raise ValueError("Video exceeds the 500 MB limit.")
                file.write(chunk)


def run_ffmpeg(command):
    result = subprocess.run(
        command,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True
    )

    if result.returncode != 0:
        raise RuntimeError("FFmpeg processing failed: " + result.stderr[-1500:])


def get_duration(video_path):
    result = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(video_path)
        ],
        capture_output=True,
        text=True,
        check=True
    )
    return float(result.stdout.strip())


def get_highlights(client, transcript, video_duration, clip_length):
    prompt = f"""
You are an expert short-form video editor.

Analyze this transcript and select up to 3 interesting,
self-contained moments suitable for short-form videos.

Video length: {video_duration} seconds.
Target clip length: approximately {clip_length} seconds.

Return JSON only in this format:
{{
  "clips": [
    {{
      "title": "Short engaging title",
      "start": 10,
      "end": 55
    }}
  ]
}}

Rules:
- Use timestamps within the video duration.
- Each clip should be approximately the target length.
- Prefer interesting, informative or engaging moments.
- Do not invent events that are not in the transcript.
- Start and end should be valid numbers.
- Return no more than 3 clips.

Transcript:
{transcript}
"""

    result = client.chat.completions.create(
        model="gpt-4o-mini",
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": "You select video highlights."},
            {"role": "user", "content": prompt}
        ]
    )

    data = json.loads(result.choices[0].message.content)
    return data.get("clips", [])


def make_caption_file(text, path):
    def timestamp(seconds):
        hours = int(seconds // 3600)
        minutes = int((seconds % 3600) // 60)
        secs = seconds % 60
        return f"{hours:02}:{minutes:02}:{secs:05.2f}".replace(".", ",")

    words = text.split()
    chunks = [" ".join(words[i:i + 8]) for i in range(0, len(words), 8)]

    with open(path, "w", encoding="utf-8") as file:
        for i, chunk in enumerate(chunks):
            start = i * 2.5
            end = start + 2.5
            file.write(
                f"{i + 1}\n"
                f"{timestamp(start)} --> {timestamp(end)}\n"
                f"{chunk}\n\n"
            )


@app.get("/")
def home():
    return {"message": "AI Clip Studio backend is running"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/api/analyze")
def analyze_video(request: AnalyzeRequest):
    api_key = os.getenv("OPENAI_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="OPENAI_API_KEY is not configured."
        )

    client = OpenAI(api_key=api_key)

    try:
        with tempfile.TemporaryDirectory() as temp:
            temp_dir = Path(temp)
            video_path = temp_dir / "source.mp4"
            audio_path = temp_dir / "audio.mp3"

            download_video(str(request.url), video_path)

            video_duration = get_duration(video_path)

            # Extract audio for transcription
            run_ffmpeg([
                "ffmpeg", "-y",
                "-i", str(video_path),
                "-vn", "-ac", "1",
                "-ar", "16000",
                "-b:a", "64k",
                str(audio_path)
            ])

            with open(audio_path, "rb") as audio:
                transcription = client.audio.transcriptions.create(
                    model="whisper-1",
                    file=audio,
                    language=None if request.language == "Auto" else None
                )

            transcript = transcription.text

            highlights = get_highlights(
                client,
                transcript,
                video_duration,
                request.duration
            )

            if not highlights:
                raise ValueError("No suitable highlights were found.")

            clips = []

            for highlight in highlights[:3]:
                start = max(0, float(highlight["start"]))
                end = min(video_duration, float(highlight["end"]))

                if end <= start:
                    continue

                clip_id = str(uuid.uuid4())
                filename = f"{clip_id}.mp4"
                output_path = CLIPS_DIR / filename

                # Vertical 9:16 output with blurred background
                filter_complex = (
                    "[0:v]split=2[bg][fg];"
                    "[bg]scale=1080:1920:force_original_aspect_ratio=increase,"
                    "crop=1080:1920,boxblur=20:10[background];"
                    "[fg]scale=1080:1920:force_original_aspect_ratio=decrease"
                    "[foreground];"
                    "[background][foreground]overlay=(W-w)/2:(H-h)/2,"
                    "setsar=1[out]"
                )

                run_ffmpeg([
                    "ffmpeg", "-y",
                    "-ss", str(start),
                    "-i", str(video_path),
                    "-t", str(end - start),
                    "-filter_complex", filter_complex,
                    "-map", "[out]",
                    "-map", "0:a?",
                    "-c:v", "libx264",
                    "-preset", "veryfast",
                    "-crf", "23",
                    "-c:a", "aac",
                    "-movflags", "+faststart",
                    str(output_path)
                ])

                public_url = os.getenv(
                    "PUBLIC_API_URL", ""
                ).rstrip("/")

                if not public_url:
                    public_url = "http://localhost:8000"

                clips.append({
                    "id": clip_id,
                    "title": highlight.get("title", "AI Highlight"),
                    "duration": round(end - start),
                    "download_url": f"{public_url}/clips/{filename}"
                })

            return {
                "message": "Video analysis completed successfully.",
                "clips": clips
            }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))
