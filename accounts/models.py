from django.db import models
from django.contrib.auth.models import User


class Profile(models.Model):

    ROLE_CHOICES = [
        ('QA', 'QA'),
        ('DEV', 'Developer'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE)

    phone = models.CharField(max_length=15)

    role = models.CharField(
        max_length=10,
        choices=ROLE_CHOICES,
        default='QA'
    )

    def __str__(self):
        return self.user.username