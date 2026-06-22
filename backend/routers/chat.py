from fastapi import APIRouter
from pydantic import BaseModel
from services.chat_service import chat

router = APIRouter()


class ChatMessage(BaseModel):
    role: str = "user"
    content: str


class ChatRequest(BaseModel):
    message: str
    history: list[ChatMessage] = []


@router.post("/")
def post_chat(req: ChatRequest):
    return chat(req.message, [m.model_dump() for m in req.history])
