from typing import Callable
from fastapi import Depends, Header
from app.core.database import get_supabase_client
from app.core.errors import AppError
from app.schemas.auth import UserProfile


def get_current_user(authorization: str = Header(default="")) -> UserProfile:
    if not authorization.startswith("Bearer "):
        raise AppError(
            message="Please sign in to continue.",
            status_code=401,
            code="UNAUTHORIZED",
        )

    token = authorization.removeprefix("Bearer ").strip()
    if not token:
        raise AppError(
            message="Please sign in to continue.",
            status_code=401,
            code="UNAUTHORIZED",
        )

    supabase = get_supabase_client()
    try:
        res = supabase.auth.get_user(token)
        if not res or not res.user:
            raise AppError(
                message="Your session has expired. Please sign in again.",
                status_code=401,
                code="INVALID_SESSION",
            )
        meta = res.user.user_metadata or {}
        return UserProfile(
            id=res.user.id,
            email=res.user.email or "",
            full_name=meta.get("full_name"),
            role=meta.get("role", "staff"),
        )
    except AppError:
        raise
    except Exception:
        raise AppError(
            message="Your session is invalid or expired. Please sign in again.",
            status_code=401,
            code="INVALID_SESSION",
        )


def require_role(allowed_roles: list[str]) -> Callable[[UserProfile], UserProfile]:
    def role_checker(current_user: UserProfile = Depends(get_current_user)) -> UserProfile:
        if current_user.role not in allowed_roles:
            raise AppError(
                message="You do not have permission to perform this action.",
                status_code=403,
                code="FORBIDDEN",
            )
        return current_user

    return role_checker
