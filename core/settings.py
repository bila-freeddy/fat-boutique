"""Django settings for the 19 Khari Baoli storefront.

Development values come from .env; production values come from Railway's
service variables. See .env.example for the development set.
"""
import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured
from dotenv import find_dotenv, load_dotenv

load_dotenv(find_dotenv(), override=False)

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = os.getenv("SECRET_KEY")

ENVIRONMENTS = ("development", "production")
ENVIRONMENT = os.getenv("ENVIRONMENT", "production")
if ENVIRONMENT not in ENVIRONMENTS:
    raise ImproperlyConfigured(
        f"ENVIRONMENT={ENVIRONMENT!r} is not one of {ENVIRONMENTS}"
    )

DEBUG = ENVIRONMENT == "development"

CANONICAL_HOST = os.getenv("CANONICAL_HOST", "localhost")

ALLOWED_HOSTS = [
    "localhost",
    "127.0.0.1",
    ".up.railway.app",
    "horace-sensory-jung.ngrok-free.dev",
]

CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
]

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "django.contrib.sites",                     # required by allauth
    "rest_framework",
    "store.apps.StoreConfig",
    "corsheaders",
    "cloudinary",
    "cloudinary_storage",
    "allauth",
    "allauth.account",
    "allauth.socialaccount",
    "allauth.socialaccount.providers.google",
]

SITE_ID = 1

AUTHENTICATION_BACKENDS = [
    "django.contrib.auth.backends.ModelBackend",
    "allauth.account.auth_backends.AuthenticationBackend",
]

ACCOUNT_LOGIN_METHODS = {"email"}
ACCOUNT_SIGNUP_FIELDS = ["email*"]
ACCOUNT_EMAIL_VERIFICATION = "none"
SOCIALACCOUNT_AUTO_SIGNUP = True
SOCIALACCOUNT_LOGIN_ON_GET = True
ACCOUNT_LOGOUT_ON_GET = True
LOGIN_REDIRECT_URL = "/checkout"
ACCOUNT_LOGOUT_REDIRECT_URL = "/checkout"

# No mail is sent in normal use, but allauth emails on some paths (enumeration
# prevention, login-by-code). Django's unset default is SMTP on localhost:25,
# which doesn't exist and turns those into 500s. Override with a real backend
# if outbound mail is ever wanted.
EMAIL_BACKEND = os.getenv(
    "EMAIL_BACKEND", "django.core.mail.backends.console.EmailBackend"
)

ITEM_LIST_PDF_FILE_ID = os.getenv("ITEM_LIST_PDF_FILE_ID", "")
GOOGLE_SERVICE_ACCOUNT_JSON = os.getenv("GOOGLE_SERVICE_ACCOUNT_JSON", "")

SOCIALACCOUNT_PROVIDERS = {
    "google": {
        "APP": {
            "client_id": os.getenv("GOOGLE_OAUTH_CLIENT_ID", ""),
            "secret": os.getenv("GOOGLE_OAUTH_CLIENT_SECRET", ""),
            "key": "",
        },
        "SCOPE": ["profile", "email"],
        "AUTH_PARAMS": {"access_type": "online", "prompt": "select_account"},
    },
}
REST_FRAMEWORK = {
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.AllowAny",
    ],
    # Empty: SessionAuthentication would CSRF-check storefront POSTs whenever an
    # admin session cookie is present, 403ing /store/order/.
    "DEFAULT_AUTHENTICATION_CLASSES": [],
}

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "core.middleware.RedirectWWWMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "allauth.account.middleware.AccountMiddleware",
]

ROOT_URLCONF = "core.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [os.path.join(BASE_DIR, "templates")],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

CSRF_TRUSTED_ORIGINS = [
    "http://localhost:3000",
    "https://*.up.railway.app",
]

# Railway terminates SSL and forwards HTTP; without this Django builds the
# OAuth redirect_uri as http:// and Google rejects it.
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")

WSGI_APPLICATION = "core.wsgi.application"

_database_url = os.getenv("DATABASE_URL")
if _database_url:
    from urllib.parse import urlparse, unquote

    _db = urlparse(_database_url)
    _is_render = bool(os.getenv("RENDER")) or (_db.hostname or "").endswith(".render.com")
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": unquote(_db.path.lstrip("/")),
            "USER": unquote(_db.username or "postgres"),
            "PASSWORD": unquote(_db.password or ""),
            "HOST": _db.hostname or "",
            "PORT": str(_db.port or 5432),
            "CONN_MAX_AGE": 600,
            **({"OPTIONS": {"sslmode": "require"}} if _is_render else {}),
        }
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": os.getenv("DB_NAME"),
            "USER": os.getenv("DB_USER", "postgres"),
            "PASSWORD": os.getenv("DB_PASSWORD"),
            "HOST": os.getenv("DB_HOST"),
            "PORT": os.getenv("DB_PORT"),
        }
    }

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
    },
]

LANGUAGE_CODE = "fr-fr"
TIME_ZONE = "Africa/Ouagadougou"
USE_I18N = True
USE_TZ = True

STORAGES = {
    "default": {
        "BACKEND": (
            "cloudinary_storage.storage.MediaCloudinaryStorage"
            if os.getenv("CLOUDINARY_URL")
            else "django.core.files.storage.FileSystemStorage"
        )
    },
    "staticfiles": {
        "BACKEND": (
            "django.contrib.staticfiles.storage.StaticFilesStorage"
            if DEBUG
            else "whitenoise.storage.CompressedManifestStaticFilesStorage"
        )
    },
}

STATIC_ROOT = os.path.join(BASE_DIR, "staticfiles")
STATIC_URL = "static/"

# collectstatic pulls the Vite build here; Whitenoise then serves it at the
# site root, with core.urls' catch-all handling client-side routes.
STATICFILES_DIRS = [os.path.join(BASE_DIR, "web", "dist")]
WHITENOISE_ROOT = os.path.join(BASE_DIR, "staticfiles")
WHITENOISE_INDEX_FILE = True

MEDIA_ROOT = os.path.join(BASE_DIR, "media/")
MEDIA_URL = "/media/"

CLOUDINARY_STORAGE = {
    "CLOUDINARY_URL": os.getenv("CLOUDINARY_URL"),
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# Django's default routes request errors to mail_admins only, so with
# DEBUG=False a 500's traceback never reaches the logs.
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {
        "console": {"class": "logging.StreamHandler"},
    },
    "root": {"handlers": ["console"], "level": "INFO"},
    "loggers": {
        "django.request": {
            "handlers": ["console"],
            "level": "ERROR",
            "propagate": False,
        },
    },
}

DOMAIN = os.getenv("DOMAIN")
if DOMAIN:
    ALLOWED_HOSTS.append(DOMAIN)
    CSRF_TRUSTED_ORIGINS.append(f"https://{DOMAIN}")

if not DEBUG:
    SECURE_SSL_REDIRECT = True
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_HSTS_SECONDS = 3600  # à augmenter une fois le HTTPS validé

import sys
REST_FRAMEWORK["NUM_PROXIES"] = 1
REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"] = {"order": None if "test" in sys.argv else "10/hour"}

# --- Render Hardened Host & Security ---
_is_prod = os.getenv("ENVIRONMENT") == "production" or bool(os.getenv("RENDER"))
_allowed_hosts = [
    h.strip().lower()
    for h in os.getenv("ALLOWED_HOSTS", "").split(",")
    if h.strip()
]
for _host in (os.getenv("RENDER_EXTERNAL_HOSTNAME", ""), "fat-boutique.onrender.com"):
    _host = _host.strip().lower()
    if _host and _host not in _allowed_hosts:
        _allowed_hosts.append(_host)
if not _is_prod:
    for _dev_host in ("localhost", "127.0.0.1"):
        if _dev_host not in _allowed_hosts:
            _allowed_hosts.append(_dev_host)
ALLOWED_HOSTS = _allowed_hosts

_csrf_origins = [
    o.strip()
    for o in os.getenv("CSRF_TRUSTED_ORIGINS", "").split(",")
    if o.strip()
]
for _host in _allowed_hosts:
    if _host in ("localhost", "127.0.0.1"):
        continue
    _origin = f"https://{_host}"
    if _origin not in _csrf_origins:
        _csrf_origins.append(_origin)
CSRF_TRUSTED_ORIGINS = _csrf_origins

if _is_prod:
    DEBUG = False
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SECURE_SSL_REDIRECT = os.getenv("SECURE_SSL_REDIRECT", "true").lower() == "true"
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SESSION_COOKIE_HTTPONLY = True
    CSRF_COOKIE_HTTPONLY = True
    SECURE_CONTENT_TYPE_NOSNIFF = True
    SECURE_REFERRER_POLICY = "strict-origin-when-cross-origin"
