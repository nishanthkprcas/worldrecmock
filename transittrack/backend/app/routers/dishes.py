from fastapi import APIRouter, Depends
from app.core.database import get_supabase_client
from app.core.errors import AppError
from app.core.security import require_restaurant_access, require_role
from app.schemas.auth import UserProfile
from app.schemas.dishes import DishCreate, DishUpdate
from app.utils.responses import success_response

router = APIRouter(prefix="/api/v1/dishes", tags=["dishes"])


def _require_manager_with_restaurant(
    current_user: UserProfile = Depends(require_role(["owner", "manager"])),
) -> UserProfile:
    if not current_user.restaurant_id:
        raise AppError(
            "No restaurant is associated with your account.",
            403,
            "RESTAURANT_REQUIRED",
        )
    return current_user


@router.get("")
def list_dishes(
    current_user: UserProfile = Depends(require_restaurant_access),
):
    supabase = get_supabase_client()
    res = (
        supabase.table("dishes")
        .select("id, restaurant_id, name, category, is_active, created_at, updated_at")
        .eq("restaurant_id", current_user.restaurant_id)
        .order("name")
        .execute()
    )
    return success_response(res.data or [])


@router.post("")
def create_dish(
    payload: DishCreate,
    current_user: UserProfile = Depends(_require_manager_with_restaurant),
):
    supabase = get_supabase_client()
    try:
        res = (
            supabase.table("dishes")
            .insert(
                {
                    "restaurant_id": current_user.restaurant_id,
                    "name": payload.name.strip(),
                    "category": payload.category.strip().lower(),
                    "is_active": payload.is_active,
                }
            )
            .execute()
        )
    except Exception:
        raise AppError(
            "A dish with this name already exists.",
            409,
            "DISH_EXISTS",
        )

    if not res.data:
        raise AppError("Unable to create dish.", 400, "DISH_CREATE_FAILED")
    return success_response(res.data[0], message="Dish added.")


@router.patch("/{dish_id}")
def update_dish(
    dish_id: str,
    payload: DishUpdate,
    current_user: UserProfile = Depends(_require_manager_with_restaurant),
):
    updates = {}
    if payload.name is not None:
        updates["name"] = payload.name.strip()
    if payload.category is not None:
        updates["category"] = payload.category.strip().lower()
    if payload.is_active is not None:
        updates["is_active"] = payload.is_active

    if not updates:
        raise AppError("No fields provided to update.", 400, "EMPTY_UPDATE")

    supabase = get_supabase_client()
    res = (
        supabase.table("dishes")
        .update(updates)
        .eq("id", dish_id)
        .eq("restaurant_id", current_user.restaurant_id)
        .execute()
    )
    if not res.data:
        raise AppError("Dish not found.", 404, "DISH_NOT_FOUND")
    return success_response(res.data[0], message="Dish updated.")


@router.delete("/{dish_id}")
def delete_dish(
    dish_id: str,
    current_user: UserProfile = Depends(_require_manager_with_restaurant),
):
    supabase = get_supabase_client()
    res = (
        supabase.table("dishes")
        .delete()
        .eq("id", dish_id)
        .eq("restaurant_id", current_user.restaurant_id)
        .execute()
    )
    if not res.data:
        raise AppError("Dish not found.", 404, "DISH_NOT_FOUND")
    return success_response(message="Dish deleted.")
