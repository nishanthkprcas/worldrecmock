from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, Field

WasteReason = Literal[
    "overproduction",
    "customer_leftovers",
    "spoilage",
    "expired_food",
    "preparation_error",
    "order_cancellation",
    "other",
]

WasteUnit = Literal["kg", "g", "l", "ml", "pcs", "portions"]


class WasteCreate(BaseModel):
    dish_id: str = Field(min_length=1)
    quantity: float = Field(gt=0)
    unit: WasteUnit = "kg"
    reason: WasteReason
    logged_at: Optional[datetime] = None
    notes: Optional[str] = Field(default=None, max_length=500)


class WasteUpdate(BaseModel):
    quantity: Optional[float] = Field(default=None, gt=0)
    reason: Optional[WasteReason] = None
    notes: Optional[str] = Field(default=None, max_length=500)


class WasteSyncItem(WasteCreate):
    id: str = Field(min_length=1, max_length=128)


class WasteSyncRequest(BaseModel):
    records: list[WasteSyncItem] = Field(default_factory=list)
