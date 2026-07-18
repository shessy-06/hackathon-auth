from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Profile, Project, RequirementDocument, Feature, Bug, AIAnalysis, CodeFix, PullRequest

class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ['id', 'phone', 'role']

class UserSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer(read_only=True)
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'profile']

class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = '__all__'
        read_only_fields = ['created_by', 'created_at', 'updated_at']

class RequirementDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = RequirementDocument
        fields = '__all__'
        read_only_fields = ['uploaded_by', 'uploaded_at']

class FeatureSerializer(serializers.ModelSerializer):
    class Meta:
        model = Feature
        fields = '__all__'
        read_only_fields = ['created_by', 'created_at']

class AIAnalysisSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIAnalysis
        fields = '__all__'
        read_only_fields = ['created_at']

class CodeFixSerializer(serializers.ModelSerializer):
    class Meta:
        model = CodeFix
        fields = '__all__'
        read_only_fields = ['created_at']

class PullRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = PullRequest
        fields = '__all__'
        read_only_fields = ['created_at']

class BugSerializer(serializers.ModelSerializer):
    analysis = AIAnalysisSerializer(read_only=True)
    code_fix = CodeFixSerializer(read_only=True)
    pull_request = PullRequestSerializer(read_only=True)

    class Meta:
        model = Bug
        fields = '__all__'
        read_only_fields = ['reported_by', 'created_at', 'updated_at']
