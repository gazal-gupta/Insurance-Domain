from app.config import ANTHROPIC_API_KEY, GEMINI_API_KEY, GEMINI_MODEL_CHAIN, LLM_PROVIDER, OLLAMA_HOST

_OLLAMA_CHAT_MODEL = "llama3.2:3b"
_ANTHROPIC_MODEL = "claude-sonnet-5"

_QUOTA_ERROR_MARKERS = ("429", "RESOURCE_EXHAUSTED", "quota", "503", "UNAVAILABLE")


def chat(system_prompt: str, user_prompt: str) -> str:
    if LLM_PROVIDER == "ollama":
        return _chat_ollama(system_prompt, user_prompt)
    if LLM_PROVIDER == "anthropic":
        return _chat_anthropic(system_prompt, user_prompt)
    if LLM_PROVIDER == "gemini":
        return _chat_gemini(system_prompt, user_prompt)
    raise ValueError(f"Unknown LLM_PROVIDER: {LLM_PROVIDER}")


def _chat_ollama(system_prompt: str, user_prompt: str) -> str:
    import ollama

    client = ollama.Client(host=OLLAMA_HOST)
    resp = client.chat(
        model=_OLLAMA_CHAT_MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    )
    return resp["message"]["content"]


def _chat_anthropic(system_prompt: str, user_prompt: str) -> str:
    import anthropic

    client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)
    resp = client.messages.create(
        model=_ANTHROPIC_MODEL,
        max_tokens=1024,
        system=system_prompt,
        messages=[{"role": "user", "content": user_prompt}],
    )
    return resp.content[0].text


def _chat_gemini(system_prompt: str, user_prompt: str) -> str:
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=GEMINI_API_KEY)
    last_error: Exception | None = None

    for model in GEMINI_MODEL_CHAIN:
        try:
            resp = client.models.generate_content(
                model=model,
                contents=user_prompt,
                config=types.GenerateContentConfig(system_instruction=system_prompt),
            )
            return resp.text
        except Exception as e:  # noqa: BLE001 -- fall through the model chain only on quota/availability errors
            last_error = e
            if any(marker in str(e) for marker in _QUOTA_ERROR_MARKERS):
                continue
            raise

    raise RuntimeError(f"All Gemini models in the fallback chain hit quota/availability errors: {last_error}")


def rewrite_standalone_query(question: str, history: list[tuple[str, str]]) -> str:
    if not history:
        return question
    history_text = "\n".join(f"{role}: {content}" for role, content in history[-6:])
    system = (
        "Rewrite the latest user question into a standalone question using the conversation "
        "history to resolve pronouns and implicit references. Output ONLY the rewritten "
        "question, nothing else -- no preamble, no quotes."
    )
    user = f"Conversation history:\n{history_text}\n\nLatest question: {question}\n\nStandalone question:"
    return chat(system, user).strip()
