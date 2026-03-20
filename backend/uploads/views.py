from __future__ import annotations

import logging

from rest_framework import status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from connectors.connector_llm import (
    ChatCompletionRequest,
    ChatMessage as LLMChatMessage,
    ChatRole,
    ConnectorAPIError,
    ConnectorVariant,
    LLMChatRequest,
    call_llm_chat,
)
from uploads.models import ChatMessage, UploadedFile
from uploads.serializers import ChatMessageSerializer, UploadedFileSerializer

logger = logging.getLogger(__name__)


class FileUploadView(APIView):
    """POST /api/uploads/files/ — upload a file."""

    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request: Request) -> Response:
        file_obj = request.FILES.get("file")
        if not file_obj:
            return Response(
                {"detail": "No file provided."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        uploaded = UploadedFile.objects.create(
            user=request.user,
            file=file_obj,
            original_filename=file_obj.name,
            content_type=getattr(file_obj, "content_type", ""),
            file_size=file_obj.size or 0,
        )
        return Response(
            UploadedFileSerializer(uploaded).data,
            status=status.HTTP_201_CREATED,
        )


class FileListView(APIView):
    """GET /api/uploads/files/ — list user's uploaded files."""

    permission_classes = [IsAuthenticated]

    def get(self, request: Request) -> Response:
        files = UploadedFile.objects.filter(user=request.user)
        return Response(UploadedFileSerializer(files, many=True).data)


class FileDeleteView(APIView):
    """DELETE /api/uploads/files/<id>/ — delete a file."""

    permission_classes = [IsAuthenticated]

    def delete(self, request: Request, file_id: str) -> Response:
        try:
            uploaded = UploadedFile.objects.get(id=file_id, user=request.user)
        except UploadedFile.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)
        uploaded.file.delete(save=False)
        uploaded.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ChatView(APIView):
    """POST /api/uploads/files/<id>/chat/ — send a message about an uploaded file."""

    permission_classes = [IsAuthenticated]

    def get(self, request: Request, file_id: str) -> Response:
        """Get chat history for a file."""
        try:
            uploaded = UploadedFile.objects.get(id=file_id, user=request.user)
        except UploadedFile.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)
        messages = ChatMessage.objects.filter(uploaded_file=uploaded)
        return Response(ChatMessageSerializer(messages, many=True).data)

    def post(self, request: Request, file_id: str) -> Response:
        """Send a user message and get an AI response."""
        try:
            uploaded = UploadedFile.objects.get(id=file_id, user=request.user)
        except UploadedFile.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

        user_content = request.data.get("message", "").strip()
        if not user_content:
            return Response(
                {"detail": "Message cannot be empty."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Save user message
        user_msg = ChatMessage.objects.create(
            user=request.user,
            uploaded_file=uploaded,
            role="user",
            content=user_content,
        )

        # Read file content for context (text files only; for binary, just use metadata)
        file_context = f"File: {uploaded.original_filename} ({uploaded.content_type}, {uploaded.file_size} bytes)"
        try:
            uploaded.file.open("r")
            raw = uploaded.file.read()
            if isinstance(raw, bytes):
                text_content = raw.decode("utf-8", errors="replace")
            else:
                text_content = raw
            # Truncate to avoid token limits
            if len(text_content) > 10000:
                text_content = text_content[:10000] + "\n... (truncated)"
            file_context += f"\n\nFile contents:\n{text_content}"
            uploaded.file.close()
        except Exception:
            file_context += "\n\n(Binary file — contents not readable as text)"

        # Build conversation history
        prior_messages = ChatMessage.objects.filter(uploaded_file=uploaded).order_by("created_at")
        llm_messages = [
            LLMChatMessage(
                role=ChatRole.SYSTEM,
                content=(
                    "You are a helpful assistant that analyzes uploaded files. "
                    "Describe and answer questions about the file the user uploaded.\n\n"
                    f"{file_context}"
                ),
            ),
        ]
        for msg in prior_messages:
            llm_messages.append(
                LLMChatMessage(
                    role=ChatRole.USER if msg.role == "user" else ChatRole.ASSISTANT,
                    content=msg.content,
                )
            )

        # Call LLM
        try:
            llm_request = LLMChatRequest(
                variant=ConnectorVariant.CLAUDE_HAIKU_4_5,
                arguments=ChatCompletionRequest(
                    messages=llm_messages,
                    max_tokens=1024,
                ),
            )
            llm_response = call_llm_chat(llm_request, user=request.user)
            ai_content = llm_response.result.content
        except ConnectorAPIError as e:
            logger.error("LLM connector error: %s", e)
            ai_content = f"Sorry, I couldn't process your request. Error: {e.error}"
        except Exception as e:
            logger.error("Unexpected LLM error: %s", e)
            ai_content = "Sorry, something went wrong while processing your request."

        # Save assistant message
        assistant_msg = ChatMessage.objects.create(
            user=request.user,
            uploaded_file=uploaded,
            role="assistant",
            content=ai_content,
        )

        return Response({
            "user_message": ChatMessageSerializer(user_msg).data,
            "assistant_message": ChatMessageSerializer(assistant_msg).data,
        })
