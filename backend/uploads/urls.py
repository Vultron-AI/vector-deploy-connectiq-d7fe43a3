from __future__ import annotations

from django.urls import path

from uploads.views import ChatView, FileDeleteView, FileListView, FileUploadView

urlpatterns = [
    path("files/", FileUploadView.as_view(), name="file-upload"),
    path("files/list/", FileListView.as_view(), name="file-list"),
    path("files/<uuid:file_id>/", FileDeleteView.as_view(), name="file-delete"),
    path("files/<uuid:file_id>/chat/", ChatView.as_view(), name="file-chat"),
]
