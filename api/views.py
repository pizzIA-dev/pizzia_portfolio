import mimetypes
from django.db.models import F
from django.http import HttpResponse
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from .models import About, Project, Client, Download
from .serializers import AboutSerializer, ProjectSerializer, ClientSerializer, DownloadSerializer


class AboutViewSet(viewsets.ModelViewSet):
    queryset = About.objects.all()
    serializer_class = AboutSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]


class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.prefetch_related('images').all()
    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_serializer_context(self):
        """Pass request to serializer so image URLs are absolute."""
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all()
    serializer_class = ClientSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]


class DownloadViewSet(viewsets.ModelViewSet):
    queryset = Download.objects.filter(is_published=True)
    serializer_class = DownloadSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    @action(detail=True, methods=['get'], permission_classes=[AllowAny])
    def file(self, request, pk=None):
        """Serve stored binary file as an attachment without third-party CDN blocks."""
        obj = Download.objects.filter(pk=pk, is_published=True).first()
        if not obj or not obj.file_data:
            return Response({'detail': 'File not found.'}, status=404)

        filename = obj.file_name or 'download.zip'
        content_type, _ = mimetypes.guess_type(filename)
        data = bytes(obj.file_data)
        response = HttpResponse(data, content_type=content_type or 'application/octet-stream')
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        response['Content-Length'] = str(len(data))
        return response

    @action(detail=True, methods=['post'], permission_classes=[AllowAny])
    def track(self, request, pk=None):
        """Increment public download counter and return updated count."""
        Download.objects.filter(pk=pk, is_published=True).update(
            download_count=F('download_count') + 1
        )
        obj = Download.objects.filter(pk=pk, is_published=True).values('download_count').first()
        if not obj:
            return Response({'detail': 'Not found.'}, status=404)
        return Response({'download_count': obj['download_count']})
