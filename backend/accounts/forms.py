from django import forms
from django.contrib.auth.models import User
from .models import Bug, Feature, Profile, Project, RequirementDocument


class RegisterForm(forms.Form):
    first_name = forms.CharField(max_length=100)
    email = forms.EmailField()
    phone = forms.CharField(max_length=15)

    password = forms.CharField(widget=forms.PasswordInput())
    confirm_password = forms.CharField(widget=forms.PasswordInput())

    def clean(self):
        cleaned_data = super().clean()

        password = cleaned_data.get("password")
        confirm_password = cleaned_data.get("confirm_password")

        if password != confirm_password:
            raise forms.ValidationError("Passwords do not match.")

        email = cleaned_data.get("email")

        if User.objects.filter(email=email).exists():
            raise forms.ValidationError("Email already exists.")

        return cleaned_data


class UserRoleForm(forms.Form):
    first_name = forms.CharField(max_length=100)
    email = forms.EmailField()
    phone = forms.CharField(max_length=15)
    role = forms.ChoiceField(choices=Profile.ROLE_CHOICES)
    password = forms.CharField(widget=forms.PasswordInput(), required=False)

    def __init__(self, *args, user_instance=None, profile_instance=None, **kwargs):
        super().__init__(*args, **kwargs)
        self.user_instance = user_instance
        self.profile_instance = profile_instance
        for field in self.fields.values():
            css_class = 'form-select' if isinstance(field.widget, forms.Select) else 'form-control'
            field.widget.attrs.update({'class': css_class})
        if user_instance and profile_instance:
            self.fields['password'].help_text = 'Leave blank to keep the current password.'
            self.fields['first_name'].initial = user_instance.first_name
            self.fields['email'].initial = user_instance.email
            self.fields['phone'].initial = profile_instance.phone
            self.fields['role'].initial = profile_instance.role

    def clean_email(self):
        email = self.cleaned_data['email']
        users = User.objects.filter(email=email)
        if self.user_instance:
            users = users.exclude(pk=self.user_instance.pk)
        if users.exists():
            raise forms.ValidationError("Email already exists.")
        return email

    def clean_password(self):
        password = self.cleaned_data.get('password')
        if not self.user_instance and not password:
            raise forms.ValidationError("Password is required for new users.")
        return password


class BootstrapModelForm(forms.ModelForm):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for field in self.fields.values():
            css_class = 'form-select' if isinstance(field.widget, forms.Select) else 'form-control'
            field.widget.attrs.update({'class': css_class})


class ProjectForm(BootstrapModelForm):
    class Meta:
        model = Project
        fields = ['name', 'description', 'repository_url', 'local_repository_path', 'default_branch', 'git_token']
        widgets = {
            'description': forms.Textarea(attrs={'rows': 3}),
            'git_token': forms.PasswordInput(render_value=True),
        }


class RequirementDocumentForm(BootstrapModelForm):
    class Meta:
        model = RequirementDocument
        fields = ['title', 'document']


class FeatureForm(BootstrapModelForm):
    class Meta:
        model = Feature
        fields = ['name', 'acceptance_criteria']
        widgets = {
            'acceptance_criteria': forms.Textarea(attrs={'rows': 5}),
        }


class BugForm(BootstrapModelForm):
    class Meta:
        model = Bug
        fields = [
            'title',
            'description',
            'steps',
            'expected_result',
            'actual_result',
            'severity',
            'screenshot',
            'log_file',
        ]
        widgets = {
            'description': forms.Textarea(attrs={'rows': 4}),
            'steps': forms.Textarea(attrs={'rows': 4}),
            'expected_result': forms.Textarea(attrs={'rows': 3}),
            'actual_result': forms.Textarea(attrs={'rows': 3}),
        }
