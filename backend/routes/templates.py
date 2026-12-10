from fastapi import APIRouter

from schemas import Template
from templates import get_available_templates

router = APIRouter(prefix="/api", tags=["templates"])


@router.get("/templates", response_model=list[Template])
async def list_templates():
    """Return all available resume templates."""
    return get_available_templates()
