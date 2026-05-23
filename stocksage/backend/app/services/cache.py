import time
from typing import Any

# Simple in-memory cache with TTL. Good enough for single-instance deployment.
# Would swap this for Redis if I ever need multiple workers.

_store: dict[str, tuple[Any, float]] = {}


def get(key: str) -> Any | None:
    if key in _store:
        val, expires = _store[key]
        if time.time() < expires:
            return val
        del _store[key]
    return None


def set(key: str, value: Any, ttl_seconds: int = 3600) -> None:
    _store[key] = (value, time.time() + ttl_seconds)


def invalidate(key: str) -> None:
    _store.pop(key, None)
