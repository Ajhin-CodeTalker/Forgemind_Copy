"""
Voice transcription for ForgeMind AI
Supports English and Taglish with fallback to baseline
"""

import os
import json
from typing import Dict, Optional
from dispatch_policy import assert_cloud_dispatch_allowed

# Check for openai library
try:
    import openai
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False


class VoiceTranscriber:
    """Transcribe audio to text with English/Taglish support"""
    
    def __init__(self, config_path: str = "ai_config.json"):
        self.config = self._load_config(config_path)
        self.api_key = os.environ.get("OPENAI_API_KEY")
        self.vendor = self.config.get("transcription", {}).get("vendor", "openai")
        self.model = self.config.get("transcription", {}).get("model", "whisper-1")
        self.fallback_enabled = self.config.get("transcription", {}).get("fallback_to_baseline", True)
        
        if self.api_key and OPENAI_AVAILABLE:
            openai.api_key = self.api_key
            self.mode = "ai_transcription"
        else:
            self.mode = "baseline"
            if not self.fallback_enabled:
                raise ValueError("No transcription API key and fallback disabled")
    
    def _load_config(self, config_path: str) -> dict:
        """Load AI config"""
        try:
            with open(config_path, 'r') as f:
                return json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            return {}
    
    def transcribe_audio(self, audio_file_path: str, language: str = "en") -> Dict:
        """
        Transcribe audio file to text
        
        Args:
            audio_file_path: Path to audio file (wav, mp3, m4a)
            language: Language code - 'en' (English) or 'tl' (Tagalog/Taglish)
        
        Returns:
            Dict with transcript, confidence, source
        """
        if self.mode == "ai_transcription":
            return self._transcribe_with_api(audio_file_path, language)
        else:
            return self._baseline_response()
    
    def _transcribe_with_api(self, audio_file_path: str, language: str) -> Dict:
        """Transcribe using OpenAI Whisper API"""
        try:
            with open(audio_file_path, "rb") as audio_file:
                # Whisper automatically detects language, but we can provide a hint
                lang_param = "en" if language == "en" else "tl"
                
                assert_cloud_dispatch_allowed()
                response = openai.Audio.transcribe(
                    model=self.model,
                    file=audio_file,
                    language=lang_param
                )
                
                return {
                    "transcript": response.get("text", ""),
                    "confidence": 0.9,  # Whisper doesn't return confidence, assume high
                    "source": "ai_transcription",
                    "language": language
                }
        except Exception as e:
            print(f"Transcription API error: {e}")
            if self.fallback_enabled:
                return self._baseline_response()
            else:
                return {
                    "error": str(e),
                    "transcript": "",
                    "source": "error",
                    "message": "Transcription failed and fallback disabled"
                }
    
    def _baseline_response(self) -> Dict:
        """Baseline fallback: return empty transcript with prompt to type"""
        return {
            "transcript": "",
            "confidence": 0.0,
            "source": "baseline",
            "message": "Audio transcription not available. Please type your description.",
            "language": "en"
        }


if __name__ == "__main__":
    # Test transcriber
    transcriber = VoiceTranscriber()
    print(f"Transcriber mode: {transcriber.mode}")
    
    # Test with baseline (no audio file needed for baseline)
    result = transcriber.transcribe_audio("test.wav", language="en")
    print(f"Result: {json.dumps(result, indent=2)}")
