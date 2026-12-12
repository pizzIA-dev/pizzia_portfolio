from pathlib import Path
from django.db import migrations


def populate_re5_zip(apps, schema_editor):
    Download = apps.get_model('api', 'Download')
    asset_path = Path(__file__).resolve().parent.parent / 'assets' / 'RE5_SoloVersus_Mod_v2.0_By_PizzIA.zip'
    if not asset_path.exists():
        return

    raw = asset_path.read_bytes()
    Download.objects.filter(
        title='Resident Evil 5 (Steam) — Mod Solo Versus & Equipos'
    ).update(
        file_data=raw,
        file_name='RE5_SoloVersus_Mod_v2.0_By_PizzIA.zip',
        file_size_label='91.8 KB',
    )


def clear_re5_zip(apps, schema_editor):
    Download = apps.get_model('api', 'Download')
    Download.objects.filter(
        title='Resident Evil 5 (Steam) — Mod Solo Versus & Equipos'
    ).update(file_data=None)


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0009_download_file_data_download_file_name'),
    ]

    operations = [
        migrations.RunPython(populate_re5_zip, clear_re5_zip),
    ]
