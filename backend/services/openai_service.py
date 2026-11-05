import json
import re
from typing import Dict, Any, List
from openai import OpenAI
from fastapi import HTTPException
from config import OPENAI_API_KEY, LLM_MODEL, EMBEDDING_MODEL

_client = None


def get_openai_client() -> OpenAI:
    """Return the initialized OpenAI client, raising a clear HTTP 500 if the key is not set."""
    global _client
    if _client is not None:
        return _client

    if not OPENAI_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="OPENAI_API_KEY is missing. Please configure it in .env or your environment variables."
        )

    _client = OpenAI(api_key=OPENAI_API_KEY)
    return _client


def create_embedding(text: str) -> List[float]:
    """Generate embedding vector for input text."""
    client = get_openai_client()
    try:
        response = client.embeddings.create(
            model=EMBEDDING_MODEL,
            input=text
        )
        return response.data[0].embedding
    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"OpenAI embedding error: {str(e)}"
        )


def generate_llm_response(prompt: str, instructions: str = "") -> str:
    """
    Generate an answer using the configured LLM.
    Supports client.responses.create (as in original main.py) with fallback to client.chat.completions.create.
    """
    client = get_openai_client()
    try:
        if hasattr(client, "responses"):
            response = client.responses.create(
                model=LLM_MODEL,
                instructions=instructions,
                input=prompt,
                store=False
            )
            return response.output_text.strip()
    except Exception:
        # Fall back to standard chat completions if responses endpoint is unsupported
        pass

    try:
        messages = []
        if instructions:
            messages.append({"role": "system", "content": instructions})
        messages.append({"role": "user", "content": prompt})

        chat_response = client.chat.completions.create(
            model=LLM_MODEL,
            messages=messages,
            temperature=0.0
        )
        return chat_response.choices[0].message.content.strip()
    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"OpenAI generation error: {str(e)}"
        )


def evaluate_with_llm_judge(evaluation_prompt: str) -> Dict[str, Any]:
    """Execute LLM judge prompt and parse structured JSON score response."""
    client = get_openai_client()
    raw_text = ""

    try:
        if hasattr(client, "responses"):
            response = client.responses.create(
                model=LLM_MODEL,
                input=evaluation_prompt,
                store=False
            )
            raw_text = response.output_text.strip()
    except Exception:
        pass

    if not raw_text:
        try:
            chat_response = client.chat.completions.create(
                model=LLM_MODEL,
                messages=[{"role": "user", "content": evaluation_prompt}],
                temperature=0.0
            )
            raw_text = chat_response.choices[0].message.content.strip()
        except Exception as e:
            raise HTTPException(
                status_code=502,
                detail=f"OpenAI judge evaluation error: {str(e)}"
            )

    # Clean markdown code fences if model returns ```json ... ```
    cleaned_text = re.sub(r"^```json\s*", "", raw_text)
    cleaned_text = re.sub(r"^```\s*", "", cleaned_text)
    cleaned_text = re.sub(r"\s*```$", "", cleaned_text)

    try:
        result = json.loads(cleaned_text)
        return {
            "faithfulness": float(result.get("faithfulness", 0.0)),
            "relevance": float(result.get("relevance", 0.0)),
            "correctness": float(result.get("correctness", 0.0)),
            "reason": str(result.get("reason", ""))
        }
    except Exception:
        return {
            "faithfulness": 0.0,
            "relevance": 0.0,
            "correctness": 0.0,
            "reason": f"Evaluator returned invalid JSON output: {raw_text[:200]}"
        }

