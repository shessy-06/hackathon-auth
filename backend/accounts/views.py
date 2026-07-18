import subprocess
from pathlib import Path

from django.conf import settings
from django.contrib.auth.models import User
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

import git
from .models import AIAnalysis, Bug, CodeFix, Feature, Profile, Project, PullRequest, RequirementDocument
from .serializers import (BugSerializer, CodeFixSerializer, FeatureSerializer, ProjectSerializer,
                          RequirementDocumentSerializer, UserSerializer)
import fitz
import docx

def slug_path(value):
    return ''.join(char.lower() if char.isalnum() else '-' for char in value).strip('-') or 'project'

def is_admin(user):
    return Profile.objects.filter(user=user, role='ADMIN').exists()

def ensure_profile(user):
    if Profile.objects.filter(user=user).exists():
        return
    role = 'ADMIN' if not Profile.objects.exists() else 'QA'
    Profile.objects.create(user=user, phone='', role=role)


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')
        first_name = request.data.get('first_name', '')
        phone = request.data.get('phone', '')

        if User.objects.filter(username=email).exists():
            return Response({'error': 'User with this email already exists'}, status=status.HTTP_400_BAD_REQUEST)

        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=first_name
        )
        assigned_role = 'ADMIN' if not Profile.objects.count() > 1 else 'QA'
        Profile.objects.create(user=user, phone=phone, role=assigned_role)

        return Response({'message': 'User registered successfully'}, status=status.HTTP_201_CREATED)


class DashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        ensure_profile(request.user)
        projects = Project.objects.order_by('-updated_at')[:5]
        open_bugs = Bug.objects.exclude(status__in=['CLOSED', 'VERIFIED']).order_by('-updated_at')[:8]
        recent_bugs = Bug.objects.order_by('-updated_at')[:6]

        return Response({
            'projects': ProjectSerializer(projects, many=True).data,
            'open_bugs': BugSerializer(open_bugs, many=True).data,
            'recent_bugs': BugSerializer(recent_bugs, many=True).data,
        })


class UserViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    queryset = User.objects.all().order_by('first_name', 'email')
    serializer_class = UserSerializer

    def check_permissions(self, request):
        super().check_permissions(request)
        if not is_admin(request.user):
            self.permission_denied(request, message="Only Admin users can manage users.")


class ProjectViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    queryset = Project.objects.all().order_by('-updated_at')
    serializer_class = ProjectSerializer

    def perform_create(self, serializer):
        project = serializer.save(created_by=self.request.user)
        if not project.local_repository_path:
            project.local_repository_path = str(settings.REPOSITORIES_DIR / slug_path(project.name))
            project.save()

    @action(detail=True, methods=['post'])
    def repository_action(self, request, pk=None):
        project = self.get_object()
        action_type = request.data.get('action')
        
        # Build auth URL if token is provided
        url = project.repository_url
        if project.git_token and url.startswith('https://'):
            url = url.replace('https://', f'https://{project.git_token}@')
            
        try:
            if action_type == 'clone':
                repo_path = project.local_repository_path or str(settings.REPOSITORIES_DIR / slug_path(project.name))
                project.local_repository_path = repo_path
                project.save()
                
                if Path(repo_path).exists() and Path(repo_path).joinpath('.git').exists():
                    return Response({'error': 'Repository already cloned.'}, status=status.HTTP_400_BAD_REQUEST)
                    
                git.Repo.clone_from(url, repo_path)
                return Response({'message': 'Repository cloned successfully.'})
                
            elif action_type == 'pull':
                if not project.local_repository_path or not Path(project.local_repository_path).exists():
                    return Response({'error': 'Repository not cloned yet.'}, status=status.HTTP_400_BAD_REQUEST)
                
                repo = git.Repo(project.local_repository_path)
                origin = repo.remotes.origin
                origin.set_url(url) # Update url in case token changed
                origin.pull()
                return Response({'message': 'Pulled latest changes successfully.'})
            
            return Response({'error': 'Invalid action'}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': f'Git operation failed: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class RequirementDocumentViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    queryset = RequirementDocument.objects.all().order_by('-uploaded_at')
    serializer_class = RequirementDocumentSerializer

    def perform_create(self, serializer):
        serializer.save(uploaded_by=self.request.user)

class FeatureViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    queryset = Feature.objects.all().order_by('-created_at')
    serializer_class = FeatureSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

class BugViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    queryset = Bug.objects.all().order_by('-updated_at')
    serializer_class = BugSerializer

    def perform_create(self, serializer):
        serializer.save(reported_by=self.request.user)

    @action(detail=True, methods=['post'])
    def analyze(self, request, pk=None):
        bug = self.get_object()
        related_files = find_related_files(bug.project, bug)
        criteria = '\n'.join(feature.acceptance_criteria for feature in bug.project.features.all())
        root_cause = f"The behavior appears connected to '{bug.title}' and should be checked against the saved acceptance criteria."
        explanation = (
            f"Expected result: {bug.expected_result}\n\n"
            f"Actual result: {bug.actual_result}\n\n"
            f"Relevant acceptance criteria:\n{criteria or 'No acceptance criteria recorded yet.'}"
        )
        AIAnalysis.objects.update_or_create(
            bug=bug,
            defaults={
                'root_cause': root_cause,
                'files_involved': '\n'.join(related_files) or 'No matching files found.',
                'confidence': 70 if related_files else 45,
                'explanation': explanation,
            },
        )
        bug.status = 'ANALYZING'
        bug.save()
        return Response({'message': 'AI analysis generated.'})

    @action(detail=True, methods=['post'])
    def generate_fix(self, request, pk=None):
        bug = self.get_object()
        analysis = getattr(bug, 'analysis', None)
        changed_files = analysis.files_involved if analysis else 'Run analysis first.'
        diff = (
            f"Proposed change for bug #{bug.pk}: {bug.title}\n"
            "--- current\n+++ proposed\n@@ MVP generated fix @@\n"
            f"+ Add validation or handling so the actual result matches: {bug.expected_result}\n"
        )
        CodeFix.objects.update_or_create(
            bug=bug,
            defaults={
                'changed_files': changed_files,
                'diff': diff,
                'explanation': 'MVP fix proposal generated from bug details.',
                'approved': False,
                'rejected': False,
            },
        )
        bug.status = 'FIXED'
        bug.save()
        return Response({'message': 'Code fix proposal generated.'})

    @action(detail=True, methods=['post'])
    def review_fix(self, request, pk=None):
        bug = self.get_object()
        fix = getattr(bug, 'code_fix', None)
        if not fix:
            return Response({'error': 'No code fix found.'}, status=status.HTTP_404_NOT_FOUND)
        
        decision = request.data.get('decision')
        if decision == 'approve':
            fix.approved = True
            fix.rejected = False
        elif decision == 'reject':
            fix.approved = False
            fix.rejected = True
        fix.save()
        return Response({'message': f'Fix {decision}d.'})




def find_related_files(project, bug):
    repo_path = Path(project.local_repository_path or '')
    if not repo_path.exists():
        return []
    keywords = {word.lower().strip('.,:;()[]') for word in f'{bug.title} {bug.description}'.split() if len(word) > 3}
    matches = []
    for path in repo_path.rglob('*'):
        if path.is_file() and path.suffix.lower() in {'.py', '.js', '.jsx', '.ts', '.tsx', '.html', '.css', '.md'}:
            try:
                text = path.read_text(encoding='utf-8', errors='ignore').lower()
                if any(keyword in text or keyword in path.name.lower() for keyword in keywords):
                    matches.append(str(path.relative_to(repo_path)))
                if len(matches) >= 8:
                    break
            except Exception:
                continue
    return matches
