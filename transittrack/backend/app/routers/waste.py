from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from app.core.database import get_supabase_client
from app.core.errors import AppError
from app.core.security import require_restaurant_access
from app.schemas.auth import UserProfile
from app.schemas.waste import WasteCreate, WasteSyncRequest, WasteUpdate
from app.utils.responses import success_response

router = APIRouter(prefix="/api/v1/waste", tags=["waste"])


@router.get("")
def list_waste_records(
    current_user: UserProfile = Depends(require_restaurant_access),
):
    supabase = get_supabase_client()
    res = (
        supabase.table("waste_records")
        .select("id, restaurant_id, dish_id, logged_by, quantity, reason, notes, logged_at, created_at")
        .eq("restaurant_id", current_user.restaurant_id)
        .order("logged_at", desc=True)
        .limit(100)
        .execute()
    )
    return success_response(res.data or [])


@router.post("")
def create_waste_record(
    payload: WasteCreate,
    current_user: UserProfile = Depends(require_restaurant_access),
):
    supabase = get_supabase_client()
    logged_at = (payload.logged_at or datetime.now(timezone.utc)).isoformat()
    res = (
        supabase.table("waste_records")
        .insert(
            {
                "restaurant_id": current_user.restaurant_id,
                "dish_id": payload.dish_id,
                "logged_by": current_user.id,
                "quantity": payload.quantity,
                "reason": payload.reason,
                "notes": payload.notes.strip() if payload.notes else None,
                "logged_at": logged_at,
                "synced_at": datetime.now(timezone.utc).isoformat(),
            }
        )
        .execute()
    )
    if not res.data:
        raise AppError("Unable to save waste record.", 400, "WASTE_CREATE_FAILED")
    return success_response(res.data[0], message="Waste record saved.")


def _authorize_record_mutation(supabase, record_id: str, current_user: UserProfile) -> None:
    existing = (
        supabase.table("waste_records")
        .select("id, restaurant_id, logged_by")
        .eq("id", record_id)
        .eq("restaurant_id", current_user.restaurant_id)
        .limit(1)
        .execute()
    )
    if not existing.data:
        raise AppError("Waste record not found.", 404, "WASTE_NOT_FOUND")
    if current_user.role == "staff" and existing.data[0]["logged_by"] != current_user.id:
        raise AppError(
            "You can only modify your own waste records.",
            403,
            "FORBIDDEN",
        )


@router.patch("/{record_id}")
def update_waste_record(
    record_id: str,
    payload: WasteUpdate,
    current_user: UserProfile = Depends(require_restaurant_access),
):
    updates = {}
    if payload.quantity is not None:
        updates["quantity"] = payload.quantity
    if payload.reason is not None:
        updates["reason"] = payload.reason
    if payload.notes is not None:
        updates["notes"] = payload.notes.strip() or None

    if not updates:
        raise AppError("No fields provided to update.", 400, "EMPTY_UPDATE")

    supabase = get_supabase_client()
    _authorize_record_mutation(supabase, record_id, current_user)

    res = (
        supabase.table("waste_records")
        .update(updates)
        .eq("id", record_id)
        .eq("restaurant_id", current_user.restaurant_id)
        .execute()
    )
    if not res.data:
        raise AppError("Waste record not found.", 404, "WASTE_NOT_FOUND")
    return success_response(res.data[0], message="Waste record updated.")


@router.delete("/{record_id}")
def delete_waste_record(
    record_id: str,
    current_user: UserProfile = Depends(require_restaurant_access),
):
    supabase = get_supabase_client()
    _authorize_record_mutation(supabase, record_id, current_user)

    res = (
        supabase.table("waste_records")
        .delete()
        .eq("id", record_id)
        .eq("restaurant_id", current_user.restaurant_id)
        .execute()
    )
    if not res.data:
        raise AppError("Waste record not found.", 404, "WASTE_NOT_FOUND")
    return success_response(message="Waste record deleted.")


@router.post("/sync")
def sync_waste_records(
    payload: WasteSyncRequest,
    current_user: UserProfile = Depends(require_restaurant_access),
):
    if not payload.records:
        return success_response({"synced_ids": [], "failed": []})

    supabase = get_supabase_client()
    now_iso = datetime.now(timezone.utc).isoformat()
    synced_ids: list[str] = []
    failed: list[dict[str, str]] = []

    for item in payload.records:
        try:
            logged_at = (item.logged_at or datetime.now(timezone.utc)).isoformat()
            supabase.table("waste_records").upsert(
                {
                    "id": item.id,
                    "restaurant_id": current_user.restaurant_id,
                    "dish_id": item.dish_id,
                    "logged_by": current_user.id,
                    "quantity": item.quantity,
                    "reason": item.reason,
                    "notes": item.notes.strip() if item.notes else None,
                    "logged_at": logged_at,
                    "synced_at": now_iso,
                },
                on_conflict="id",
            ).execute()
            synced_ids.append(item.id)
        except Exception as exc:
            failed.append({"id": item.id, "error": str(exc)})

    return success_response({"synced_ids": synced_ids, "failed": failed})
