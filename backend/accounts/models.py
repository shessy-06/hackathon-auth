from django.db import models
from django.contrib.auth.models import User


class Profile(models.Model):

    ROLE_CHOICES = [
        ('ADMIN', 'Admin'),
        ('BA', 'Business Analyst'),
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


class Project(models.Model):
    name = models.CharField(max_length=140, unique=True)
    description = models.TextField(blank=True)
    repository_url = models.URLField(blank=True)
    local_repository_path = models.CharField(max_length=255, blank=True)
    default_branch = models.CharField(max_length=80, default='main')
    git_token = models.CharField(max_length=255, blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class RequirementDocument(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='requirement_documents')
    title = models.CharField(max_length=160)
    document = models.FileField(upload_to='requirements/')
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Feature(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='features')
    name = models.CharField(max_length=160)
    acceptance_criteria = models.TextField()
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Bug(models.Model):
    STATUS_CHOICES = [
        ('OPEN', 'Open'),
        ('ANALYZING', 'Analyzing'),
        ('FIXED', 'Fixed'),
        ('VERIFIED', 'Verified'),
        ('CLOSED', 'Closed'),
    ]

    SEVERITY_CHOICES = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
        ('CRITICAL', 'Critical'),
    ]

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='bugs')
    title = models.CharField(max_length=180)
    description = models.TextField()
    steps = models.TextField()
    expected_result = models.TextField()
    actual_result = models.TextField()
    severity = models.CharField(max_length=12, choices=SEVERITY_CHOICES, default='MEDIUM')
    status = models.CharField(max_length=12, choices=STATUS_CHOICES, default='OPEN')
    screenshot = models.ImageField(upload_to='bug_screenshots/', blank=True, null=True)
    log_file = models.FileField(upload_to='bug_logs/', blank=True, null=True)
    reported_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title


class AIAnalysis(models.Model):
    bug = models.OneToOneField(Bug, on_delete=models.CASCADE, related_name='analysis')
    root_cause = models.TextField()
    files_involved = models.TextField(blank=True)
    confidence = models.PositiveIntegerField(default=70)
    explanation = models.TextField()
    created_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'Analysis for {self.bug.title}'


class CodeFix(models.Model):
    bug = models.OneToOneField(Bug, on_delete=models.CASCADE, related_name='code_fix')
    changed_files = models.TextField()
    diff = models.TextField()
    explanation = models.TextField()
    approved = models.BooleanField(default=False)
    rejected = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'Fix for {self.bug.title}'


class PullRequest(models.Model):
    bug = models.OneToOneField(Bug, on_delete=models.CASCADE, related_name='pull_request')
    branch_name = models.CharField(max_length=160)
    pr_url = models.URLField(blank=True)
    merged = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.branch_name
