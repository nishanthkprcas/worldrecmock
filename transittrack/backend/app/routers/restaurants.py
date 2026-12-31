from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from app.core.database import get_supabase_client
from app.core.errors import AppError
from app.core.security import require_restaurant_access, require_role
from app.schemas.auth import UserProfile
from app.utils.responses import success_response

router = APIRouter(prefix="/api/v1/restaurants", tags=["restaurants"])

ROLE_ID_MAP = {"owner": 1, "manager": 2, "staff": 3}


class CreateRestaurantRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    location: str = Field(default="", max_length=200)
    timezone: str = Field(default="UTC", max_length=64)
    currency: str = Field(default="USD", min_length=3, max_length=3)


class AssignMemberRequest(BaseModel):
    user_id: str = Field(min_length=1)
    role: str = Field(pattern="^(manager|staff)$")


@router.post("")
def create_restaurant(
    payload: CreateRestaurantRequest,
    current_user: UserProfile = Depends(require_role(["owner"])),
):
    supabase = get_supabase_client()
    res = (
        supabase.table("restaurants")
        .insert(
            {
                "name": payload.name.strip(),
                "location": payload.location.strip() or None,
                "timezone": payload.timezone,
                "currency": payload.currency.upper(),
            }
        )
        .execute()
    )
    if not res.data:
        raise AppError("Unable to create restaurant.", 400, "RESTAURANT_CREATE_FAILED")

    restaurant = res.data[0]
    supabase.table("users").update(
        {"restaurant_id": restaurant["id"], "role_id": ROLE_ID_MAP["owner"]}
    ).eq("id", current_user.id).execute()

    return success_response(restaurant, message="Restaurant created.")


@router.post("/{restaurant_id}/members")
def assign_member(
    restaurant_id: str,
    payload: AssignMemberRequest,
    current_user: UserProfile = Depends(require_role(["owner", "manager"])),
):
    if current_user.restaurant_id and current_user.restaurant_id != restaurant_id:
        raise AppError(
            "You can only manage members in your own restaurant.",
            403,
            "FORBIDDEN",
        )
    if current_user.role == "manager" and payload.role != "staff":
        raise AppError(
            "Managers can only assign the staff role.",
            403,
            "FORBIDDEN",
        )

    supabase = get_supabase_client()
    res = (
        supabase.table("users")
        .update(
            {
                "restaurant_id": restaurant_id,
                "role_id": ROLE_ID_MAP[payload.role],
            }
        )
        .eq("id", payload.user_id)
        .execute()
    )
    if not res.data:
        raise AppError("User not found.", 404, "USER_NOT_FOUND")

    return success_response(res.data[0], message="Member role updated.")


@router.get("/me")
def get_my_restaurant(
    current_user: UserProfile = Depends(require_restaurant_access),
):
    supabase = get_supabase_client()
    res = (
        supabase.table("restaurants")
        .select("*")
        .eq("id", current_user.restaurant_id)
        .limit(1)
        .execute()
    )
    if not res.data:
        raise AppError("Restaurant not found.", 404, "RESTAURANT_NOT_FOUND")
    return success_response(res.data[0])
