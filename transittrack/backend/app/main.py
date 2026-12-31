from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import get_settings
from app.core.errors import register_exception_handlers
from app.routers.auth import router as auth_router
from app.routers.dishes import router as dishes_router
from app.routers.health import router as health_router
from app.routers.restaurants import router as restaurants_router
from app.routers.waste import router as waste_router


def create_app() -> FastAPI:
    settings = get_settings()

    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="Backend API for TransitTrack",
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_exception_handlers(application)
    application.include_router(health_router)
    application.include_router(auth_router)
    application.include_router(dishes_router)
    application.include_router(restaurants_router)
    application.include_router(waste_router)

    return application


app = create_app()
