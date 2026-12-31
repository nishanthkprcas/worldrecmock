from typing import Any, Optional


def success_response(data: Any = None, message: Optional[str] = None) -> dict[str, Any]:
    payload: dict[str, Any] = {"success": True, "data": data}
    if message is not None:
        payload["message"] = message
    return payload


def error_response(code: str, message: str, details: Any = None) -> dict[str, Any]:
    error: dict[str, Any] = {"code": code, "message": message}
    if details is not None:
        error["details"] = details
    return {"success": False, "error": error}
