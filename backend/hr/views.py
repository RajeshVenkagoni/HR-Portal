import csv
from datetime import date
from django.http import HttpResponse
from django.db.models import Count, Q, Sum
from django.contrib.auth.models import User
from rest_framework import viewsets, generics, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from .models import Department, Employee, LeaveRequest, Announcement, OnboardingTask
from .serializers import (
    DepartmentSerializer, EmployeeSerializer, EmployeeListSerializer,
    LeaveRequestSerializer, AnnouncementSerializer, OnboardingTaskSerializer, RegisterSerializer
)


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [IsAuthenticated]
    search_fields = ['name']

    @action(detail=True, methods=['get'])
    def team(self, request, pk=None):
        dept = self.get_object()
        employees = Employee.objects.filter(department=dept, status='Active')
        return Response(EmployeeListSerializer(employees, many=True).data)


class EmployeeViewSet(viewsets.ModelViewSet):
    queryset = Employee.objects.select_related('department', 'manager').prefetch_related('direct_reports')
    permission_classes = [IsAuthenticated]
    filterset_fields = ['department', 'status', 'employment_type']
    search_fields = ['first_name', 'last_name', 'email', 'job_title', 'employee_id']
    ordering = ['last_name', 'first_name']

    def get_serializer_class(self):
        if self.action == 'list':
            return EmployeeListSerializer
        return EmployeeSerializer

    @action(detail=True, methods=['get'])
    def org_chart(self, request, pk=None):
        emp = self.get_object()
        chain = []
        current = emp
        while current:
            chain.append({'id': current.id, 'full_name': current.full_name,
                         'job_title': current.job_title, 'department': current.department.name if current.department else None})
            current = current.manager
        return Response({'chain': chain})

    @action(detail=False, methods=['get'])
    def export_csv(self, request):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="employees.csv"'
        writer = csv.writer(response)
        writer.writerow(['Employee ID', 'First Name', 'Last Name', 'Email', 'Job Title', 'Department', 'Status', 'Hire Date'])
        for emp in Employee.objects.select_related('department'):
            writer.writerow([emp.employee_id, emp.first_name, emp.last_name, emp.email,
                            emp.job_title, emp.department.name if emp.department else '', emp.status, emp.hire_date])
        return response


class LeaveRequestViewSet(viewsets.ModelViewSet):
    queryset = LeaveRequest.objects.select_related('employee')
    serializer_class = LeaveRequestSerializer
    permission_classes = [IsAuthenticated]
    filterset_fields = ['employee', 'status', 'leave_type']
    ordering = ['-created_at']

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        leave = self.get_object()
        leave.status = 'Approved'
        leave.save()
        return Response({'status': 'Approved'})

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        leave = self.get_object()
        leave.status = 'Rejected'
        leave.save()
        return Response({'status': 'Rejected'})


class AnnouncementViewSet(viewsets.ModelViewSet):
    queryset = Announcement.objects.select_related('author', 'department').order_by('-published_at')
    serializer_class = AnnouncementSerializer
    permission_classes = [IsAuthenticated]
    filterset_fields = ['priority', 'department']


class OnboardingTaskViewSet(viewsets.ModelViewSet):
    queryset = OnboardingTask.objects.select_related('assigned_to', 'new_employee')
    serializer_class = OnboardingTaskSerializer
    permission_classes = [IsAuthenticated]
    filterset_fields = ['status', 'new_employee', 'assigned_to']


class DashboardView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = date.today()
        first_of_month = today.replace(day=1)
        total_employees = Employee.objects.filter(status='Active').count()
        new_this_month = Employee.objects.filter(hire_date__gte=first_of_month).count()
        on_leave = LeaveRequest.objects.filter(status='Approved', start_date__lte=today, end_date__gte=today).count()
        pending_leaves = LeaveRequest.objects.filter(status='Pending').count()
        dept_distribution = list(Employee.objects.filter(status='Active').values('department__name').annotate(count=Count('id')))
        type_distribution = list(Employee.objects.values('employment_type').annotate(count=Count('id')))

        return Response({
            'total_employees': total_employees,
            'new_this_month': new_this_month,
            'on_leave_today': on_leave,
            'pending_leaves': pending_leaves,
            'department_distribution': dept_distribution,
            'employment_type_distribution': type_distribution,
        })
