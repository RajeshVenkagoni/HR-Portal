from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Department, Employee, LeaveRequest, Announcement, OnboardingTask


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name']
    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class DepartmentSerializer(serializers.ModelSerializer):
    employee_count = serializers.SerializerMethodField()
    class Meta:
        model = Department
        fields = '__all__'
    def get_employee_count(self, obj):
        return obj.employees.filter(status='Active').count()


class EmployeeListSerializer(serializers.ModelSerializer):
    department_name = serializers.SerializerMethodField()
    manager_name = serializers.SerializerMethodField()
    class Meta:
        model = Employee
        fields = ['id', 'employee_id', 'first_name', 'last_name', 'email', 'phone',
                  'job_title', 'department', 'department_name', 'manager', 'manager_name',
                  'employment_type', 'status', 'hire_date', 'skills', 'profile_photo_url']
    def get_department_name(self, obj):
        return obj.department.name if obj.department else None
    def get_manager_name(self, obj):
        return obj.manager.full_name if obj.manager else None


class EmployeeSerializer(serializers.ModelSerializer):
    department_name = serializers.SerializerMethodField()
    manager_name = serializers.SerializerMethodField()
    direct_reports = serializers.SerializerMethodField()
    leave_balance = serializers.SerializerMethodField()

    class Meta:
        model = Employee
        fields = '__all__'

    def get_department_name(self, obj):
        return obj.department.name if obj.department else None
    def get_manager_name(self, obj):
        return obj.manager.full_name if obj.manager else None
    def get_direct_reports(self, obj):
        return [{'id': r.id, 'full_name': r.full_name, 'job_title': r.job_title} for r in obj.direct_reports.all()]
    def get_leave_balance(self, obj):
        used_annual = obj.leave_requests.filter(leave_type='Annual', status='Approved').aggregate(total=__import__('django.db.models', fromlist=['Sum']).Sum('days_count'))['total'] or 0
        used_sick = obj.leave_requests.filter(leave_type='Sick', status='Approved').aggregate(total=__import__('django.db.models', fromlist=['Sum']).Sum('days_count'))['total'] or 0
        return {'annual_total': 20, 'annual_used': used_annual, 'annual_remaining': max(0, 20 - used_annual),
                'sick_total': 10, 'sick_used': used_sick, 'sick_remaining': max(0, 10 - used_sick)}


class LeaveRequestSerializer(serializers.ModelSerializer):
    employee_name = serializers.SerializerMethodField()
    class Meta:
        model = LeaveRequest
        fields = '__all__'
    def get_employee_name(self, obj):
        return obj.employee.full_name


class AnnouncementSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    class Meta:
        model = Announcement
        fields = '__all__'
    def get_author_name(self, obj):
        return obj.author.full_name


class OnboardingTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = OnboardingTask
        fields = '__all__'
