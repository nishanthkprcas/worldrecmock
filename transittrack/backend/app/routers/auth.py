from fastapi import APIRouter, Depends, Header
from app.core.database import get_supabase_client
from app.core.errors import AppError
from app.core.security import get_current_user
from app.schemas.auth import (
    AuthSessionResponse,
    LoginRequest,
    RegisterRequest,
    UserProfile,
)
from app.utils.responses import success_response

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


@router.post("/register")
def register(payload: RegisterRequest):
    supabase = get_supabase_client()
    try:
        res = supabase.auth.sign_up(
            {
                "email": payload.email,
                "password": payload.password,
                "options": {
                    "data": {
                        "full_name": payload.full_name.strip(),
                        "role": payload.role,
                    }
                },
            }
        )
    except Exception as exc:
        msg = str(exc).lower()
        if "already registered" in msg or "already exists" in msg:
            raise AppError("An account with this email already exists.", 409, "EMAIL_EXISTS")
        raise AppError("Unable to create account. Please check your details.", 400, "REGISTER_FAILED")

    if not res.user:
        raise AppError("Unable to create account. Please try again.", 400, "REGISTER_FAILED")

    user_profile = UserProfile(
        id=res.user.id,
        email=res.user.email or payload.email,
        full_name=payload.full_name.strip(),
        role=payload.role,
    )

    if res.session:
        return success_response(
            AuthSessionResponse(
                access_token=res.session.access_token,
                refresh_token=res.session.refresh_token,
                user=user_profile,
            ).model_dump(),
            message="Account created successfully.",
        )

    return success_response(
        {"user": user_profile.model_dump(), "requires_email_confirmation": True},
        message="Account created. Please check your email to confirm your account.",
    )


@router.post("/login")
def login(payload: LoginRequest):
    supabase = get_supabase_client()
    try:
        res = supabase.auth.sign_in_with_password(
            {"email": payload.email, "password": payload.password}
        )
    except Exception:
        raise AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS")

    if not res.user or not res.session:
        raise AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS")

    meta = res.user.user_metadata or {}
    user_profile = UserProfile(
        id=res.user.id,
        email=res.user.email or payload.email,
        full_name=meta.get("full_name"),
        role=meta.get("role", "staff"),
    )

    return success_response(
        AuthSessionResponse(
            access_token=res.session.access_token,
            refresh_token=res.session.refresh_token,
            user=user_profile,
        ).model_dump(),
        message="Signed in successfully.",
    )


@router.post("/logout")
def logout(authorization: str = Header(default="")):
    supabase = get_supabase_client()
    if authorization.startswith("Bearer "):
        try:
            supabase.auth.sign_out()
        except Exception:
            pass
    return success_response(message="Signed out successfully.")


@router.get("/me")
def me(current_user: UserProfile = Depends(get_current_user)):
    return success_response(current_user.model_dump())
