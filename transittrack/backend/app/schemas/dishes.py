from typing import Optional
from pydantic import BaseModel, Field


class DishCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    category: str = Field(default="general", min_length=2, max_length=60)
    is_active: bool = True


class DishUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    category: Optional[str] = Field(default=None, min_length=2, max_length=60)
    is_active: Optional[bool] = None
