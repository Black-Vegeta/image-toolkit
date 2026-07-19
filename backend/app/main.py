from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.health import router as health_router
from app.api.v1.compress import router as compress_router

app = FastAPI(
    title="Image Toolkit API",
    description="High-performance backend for image compression and processing.",
    version="1.0.0"
)

# Configure CORS to allow the React frontend to make requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production for specific domains
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=[
        "x-original-size", "x-compressed-size", "x-compression-ratio",
        "X-Original-Size", "X-Compressed-Size", "X-Compression-Ratio"
    ]
)

# Include routers
app.include_router(health_router, prefix="/api/v1", tags=["Health"])
app.include_router(compress_router, prefix="/api/v1", tags=["Compression"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
