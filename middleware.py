"""
Shared middleware module for all HackHazards projects.
Provides request timing, structured logging, and API versioning.
"""

import time
import logging
import uuid
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

logger = logging.getLogger("api")


class RequestTimingMiddleware(BaseHTTPMiddleware):
    """Logs every request with duration, status code, and unique request ID."""
    
    async def dispatch(self, request: Request, call_next):
        request_id = str(uuid.uuid4())[:8]
        start_time = time.time()
        
        # Attach request ID to state
        request.state.request_id = request_id
        
        response = await call_next(request)
        
        duration_ms = round((time.time() - start_time) * 1000, 2)
        
        logger.info(
            f"[{request_id}] {request.method} {request.url.path} "
            f"→ {response.status_code} ({duration_ms}ms)"
        )
        
        # Add timing headers
        response.headers["X-Request-ID"] = request_id
        response.headers["X-Response-Time"] = f"{duration_ms}ms"
        
        return response


class APIVersionMiddleware(BaseHTTPMiddleware):
    """Injects API version header into every response."""
    
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["X-API-Version"] = "1.0.0"
        response.headers["X-Powered-By"] = "HackHazards-26-God-Mode"
        return response
