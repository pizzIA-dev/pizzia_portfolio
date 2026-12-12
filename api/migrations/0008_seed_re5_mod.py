from django.db import migrations


def seed_re5_mod(apps, schema_editor):
    Download = apps.get_model('api', 'Download')
    title = 'Resident Evil 5 (Steam) — Mod Solo Versus & Equipos'
    if Download.objects.filter(title=title).exists():
        return

    Download.objects.create(
        title=title,
        version='v2.0',
        category='Mods & Videojuegos',
        summary=(
            'Permite iniciar y completar partidas de Versus y Equipos en solitario con bots IA '
            'para desbloquear los 9 logros multijugador en Steam, con seguimiento en tiempo real.'
        ),
        description=(
            'Mod desarrollado por PizzIA para Resident Evil 5 (Steam) que habilita partidas en solitario '
            'en los modos Asesinos, Supervivientes, Asesinos-Equipo y Supervivientes-Equipo añadiendo '
            'automáticamente 3 bots IA al cargar el mapa.\n\n'
            'INCLUYE EN EL ZIP:\n'
            '• RE5_SoloVersus_Mod_v2.0.exe (instalador/desinstalador automático)\n'
            '• LEEME.txt (guía completa de uso y atajos)\n\n'
            'INSTALACIÓN Y USO RÁPIDO:\n'
            '1. Cierra Resident Evil 5 si está abierto.\n'
            '2. Ejecuta RE5_SoloVersus_Mod_v2.0.exe (detecta la carpeta del juego automáticamente).\n'
            '3. Pulsa "ACTIVAR MOD SOLO VERSUS".\n'
            '4. Entra al juego: Contenido adicional → VERSUS → INICIAR → EN LÍNEA → PARTIDA DE JUGADOR → CREAR PARTIDA.\n'
            '5. Elige el modo y pulsa "Iniciar partida → Sí" estando solo.\n\n'
            'ATAJOS DENTRO DE LA PARTIDA:\n'
            '• F1: Fijar 30 victorias en los 4 modos Versus (termina 1 partida de cada modo con F11).\n'
            '• F2: Fijar 100 bajas cuerpo a cuerpo (logro "Veo dolor... mucho dolor").\n'
            '• F3 / F4: Combo x20 (Asesinos) / Combo x40 (Asesinos-Equipo).\n'
            '• F9: Activar/desactivar IA de los bots.\n'
            '• F10: Contraer u ocultar el panel dentro del juego.\n'
            '• F11: Terminar la partida inmediatamente.\n'
            '• F12: Sumar +40,000 puntos.\n\n'
            'DESINSTALACIÓN LIMPIA:\n'
            'Pulsa "DESACTIVAR MOD" en RE5_SoloVersus_Mod_v2.0.exe para dejar la carpeta del juego intacta.'
        ),
        requirements='Resident Evil 5 (Steam, re5dx9.exe v1.0.0.129) · Windows 7 / 8 / 10 / 11',
        thumbnail='downloads/thumbnails/re5_soloversus_v2.jpg',
        file='downloads/files/RE5_SoloVersus_Mod_v2.0_By_PizzIA.zip',
        file_size_label='91.8 KB',
        is_published=True,
        order=0,
    )


def unseed_re5_mod(apps, schema_editor):
    Download = apps.get_model('api', 'Download')
    Download.objects.filter(
        title='Resident Evil 5 (Steam) — Mod Solo Versus & Equipos'
    ).delete()


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0007_download'),
    ]

    operations = [
        migrations.RunPython(seed_re5_mod, unseed_re5_mod),
    ]
