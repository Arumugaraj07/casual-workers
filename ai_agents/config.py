import os
from dataclasses import dataclass


@dataclass(frozen=True)
class AIConfig:
    """Configuration for LLM-based multi-agent execution, loaded from environment variables."""

    provider: str = os.getenv("AI_PROVIDER", "local")  # "openai", "gemini", or "local"
    openai_api_key: str = os.getenv("OPENAI_API_KEY", "")
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "")
    model_name: str = os.getenv("AI_MODEL_NAME", "gpt-4o-mini")

    @property
    def has_live_llm(self) -> bool:
        if self.provider == "openai" and bool(self.openai_api_key):
            return True
        if self.provider == "gemini" and bool(self.gemini_api_key):
            return True
        return False


def get_ai_config() -> AIConfig:
    return AIConfig()
