from fastapi import APIRouter, UploadFile, File, HTTPException
from services.ingest_service import ingest
from typing import Literal

router = APIRouter()

@router.post("/{source}")
async def ingest_csv(source: str, file: UploadFile = File(...)):
    if source not in ("groww", "indmoney"):
        raise HTTPException(400, "source must be groww or indmoney")
    content = await file.read()
    return ingest(source, content)  # type: ignore[arg-type]
