

from django.contrib import admin
from django.urls import path, include


# Redirect "" to dashboard.urls
urlpatterns = [
    path("admin/", admin.site.urls),
    path("", include("dashboard.urls"))
]
