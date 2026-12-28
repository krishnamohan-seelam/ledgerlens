# api/problems.py
from http import HTTPStatus

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException


async def problem_details(request: Request, exc: HTTPException) -> JSONResponse:
    return JSONResponse(
        {
            "type": "about:blank",
            "title": HTTPStatus(exc.status_code).phrase,
            "status": exc.status_code,
            "detail": exc.detail,
            "instance": request.url.path,
        },
        status_code=exc.status_code,
        headers=exc.headers,
        media_type="application/problem+json",
    )