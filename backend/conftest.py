import django
import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import pytest
from django.test import TestCase

@pytest.fixture
def settings_override(settings):
    settings.DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': ':memory:',
        }
    }
    return settings
