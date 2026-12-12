from django.contrib import admin
from django.utils.html import format_html
from .models import About, Project, ProjectImage, Client, Download


class ProjectImageInline(admin.TabularInline):
    model = ProjectImage
    extra = 1
    fields = ('image', 'image_preview', 'caption', 'order')
    readonly_fields = ('image_preview',)

    def image_preview(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" style="height:80px;border-radius:4px;" />',
                obj.image.url
            )
        return "—"
    image_preview.short_description = "Vista previa"


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'status', 'client_name', 'order', 'main_image_preview', 'has_link', 'created_at')
    list_editable = ('order', 'category', 'status')
    list_filter = ('category', 'status', 'client_name')
    search_fields = ('title', 'description', 'client_name')
    inlines = [ProjectImageInline]
    ordering = ('order', '-created_at')
    readonly_fields = ('created_at',)
    fieldsets = (
        ('Información Principal', {
            'fields': (
                'title', 'category', 'status', 'client_name', 
                'summary', 'description', 'results', 'order'
            )
        }),
        ("Multimedia", {
            "fields": ("main_image", "preview_link"),
        }),
    )

    def main_image_preview(self, obj):
        if obj.main_image:
            return format_html(
                '<img src="{}" style="height:50px;border-radius:4px;" />',
                obj.main_image.url
            )
        return "—"
    main_image_preview.short_description = "Imagen"

    def has_link(self, obj):
        if obj.preview_link:
            return format_html('<a href="{}" target="_blank">🔗 Ver</a>', obj.preview_link)
        return "—"
    has_link.short_description = "Link"


@admin.register(Client)
class ClientAdmin(admin.ModelAdmin):
    list_display = ('name', 'industry', 'logo_preview')
    search_fields = ('name',)

    def logo_preview(self, obj):
        if obj.logo:
            return format_html('<img src="{}" style="height:40px;border-radius:20px;" />', obj.logo.url)
        return "—"
    logo_preview.short_description = "Logo"


@admin.register(About)
class AboutAdmin(admin.ModelAdmin):
    list_display = ('title',)


@admin.register(Download)
class DownloadAdmin(admin.ModelAdmin):
    list_display = ('title', 'version', 'category', 'file_size_label', 'download_count', 'is_published', 'order', 'thumbnail_preview')
    list_editable = ('order', 'is_published')
    list_filter = ('category', 'is_published')
    search_fields = ('title', 'summary', 'description')
    ordering = ('order', '-created_at')
    readonly_fields = ('download_count', 'created_at')
    fieldsets = (
        ('Información de la Descarga', {
            'fields': ('title', 'version', 'category', 'summary', 'description', 'requirements', 'is_published', 'order'),
        }),
        ('Archivos y Enlaces', {
            'fields': ('thumbnail', 'file', 'external_url', 'file_size_label', 'download_count', 'created_at'),
        }),
    )

    def save_model(self, request, obj, form, change):
        uploaded = form.cleaned_data.get('file')
        if uploaded and 'file' in form.changed_data:
            uploaded.seek(0)
            raw = uploaded.read()
            obj.file_data = raw
            obj.file_name = uploaded.name.rsplit('/', 1)[-1]
            if not obj.file_size_label:
                size_kb = len(raw) / 1024
                obj.file_size_label = (
                    f"{size_kb / 1024:.1f} MB" if size_kb >= 1024 else f"{size_kb:.1f} KB"
                )
            obj.file = None
        super().save_model(request, obj, form, change)

    def thumbnail_preview(self, obj):
        if obj.thumbnail:
            return format_html(
                '<img src="{}" style="height:45px;border-radius:4px;" />',
                obj.thumbnail.url,
            )
        return "—"
    thumbnail_preview.short_description = "Miniatura"
