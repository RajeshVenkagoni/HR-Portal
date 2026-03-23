from django.contrib import admin
from .models import Department, Employee, LeaveRequest, Announcement, OnboardingTask

@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ['name', 'head', 'budget']

@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = ['employee_id', 'first_name', 'last_name', 'job_title', 'department', 'status']
    search_fields = ['first_name', 'last_name', 'employee_id', 'email']

@admin.register(LeaveRequest)
class LeaveAdmin(admin.ModelAdmin):
    list_display = ['employee', 'leave_type', 'start_date', 'end_date', 'status']

@admin.register(Announcement)
class AnnouncementAdmin(admin.ModelAdmin):
    list_display = ['title', 'author', 'priority', 'published_at']

@admin.register(OnboardingTask)
class OnboardingAdmin(admin.ModelAdmin):
    list_display = ['title', 'new_employee', 'status', 'due_date']
