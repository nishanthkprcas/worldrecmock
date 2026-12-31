from typing import Optional
from supabase import Client, create_client
from app.core.config import get_settings
from app.core.errors import AppError

_supabase_client: Optional[Client] = None


def get_supabase_client() -> Client:
    """Return a cached Supabase client, or raise AppError if not configured."""
    global _supabase_client
    if _supabase_client is not None:
        return _supabase_client

    settings = get_settings()
    key = settings.supabase_service_role_key or settings.supabase_anon_key
    if not settings.supabase_url or not key:
        raise AppError(
            message="Supabase is not configured. Set SUPABASE_URL and key in .env.",
            status_code=503,
            code="DATABASE_NOT_CONFIGURED",
        )

    _supabase_client = create_client(settings.supabase_url, key)
    return _supabase_client
