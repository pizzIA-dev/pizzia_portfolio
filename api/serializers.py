from rest_framework import serializers
from .models import About, Project, ProjectImage, Client, Download


class AboutSerializer(serializers.ModelSerializer):
    class Meta:
        model = About
        fields = '__all__'


class ProjectImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = ProjectImage
        fields = ['id', 'image_url', 'caption', 'order']

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        return None


class ProjectSerializer(serializers.ModelSerializer):
    main_image_url = serializers.SerializerMethodField()
    images = ProjectImageSerializer(many=True, read_only=True)

    class Meta:
        model = Project
        fields = ['id', 'title', 'category', 'status', 'client_name', 'summary', 'description', 'results', 'order', 'preview_link', 'main_image_url', 'images', 'created_at']

    def get_main_image_url(self, obj):
        request = self.context.get('request')
        if obj.main_image and request:
            return request.build_absolute_uri(obj.main_image.url)
        return None


class ClientSerializer(serializers.ModelSerializer):
    logo_url = serializers.SerializerMethodField()

    class Meta:
        model = Client
        fields = ['id', 'name', 'industry', 'description', 'logo_url']

    def get_logo_url(self, obj):
        request = self.context.get('request')
        if obj.logo and request:
            return request.build_absolute_uri(obj.logo.url)
        return None


class DownloadSerializer(serializers.ModelSerializer):
    thumbnail_url = serializers.SerializerMethodField()
    file_url = serializers.SerializerMethodField()
    file_name = serializers.SerializerMethodField()

    class Meta:
        model = Download
        fields = [
            'id',
            'title',
            'version',
            'category',
            'summary',
            'description',
            'requirements',
            'thumbnail_url',
            'file_url',
            'file_name',
            'external_url',
            'file_size_label',
            'download_count',
            'order',
            'created_at',
        ]

    def get_thumbnail_url(self, obj):
        if not obj.thumbnail:
            return None
        request = self.context.get('request')
        return request.build_absolute_uri(obj.thumbnail.url) if request else obj.thumbnail.url

    def get_file_url(self, obj):
        if obj.file_data:
            path = f'/api/downloads/{obj.id}/file/'
            request = self.context.get('request')
            return request.build_absolute_uri(path) if request else path
        if not obj.file:
            return None
        request = self.context.get('request')
        return request.build_absolute_uri(obj.file.url) if request else obj.file.url

    def get_file_name(self, obj):
        if obj.file_name:
            return obj.file_name
        if not obj.file:
            return None
        return obj.file.name.rsplit('/', 1)[-1]
