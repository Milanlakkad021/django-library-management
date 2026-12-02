from django.apps import AppConfig


class Library1Config(AppConfig):
        name = "library1"

        def ready(self):
            from . import signals