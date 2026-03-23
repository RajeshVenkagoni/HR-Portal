from django.db import models
from django.contrib.auth.models import User


class Department(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    head = models.ForeignKey('Employee', on_delete=models.SET_NULL, null=True, blank=True, related_name='headed_dept')
    parent_department = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='sub_departments')
    budget = models.DecimalField(max_digits=14, decimal_places=2, default=0)

    def __str__(self):
        return self.name


class Employee(models.Model):
    EMPLOYMENT_TYPES = [('Full-time', 'Full-time'), ('Part-time', 'Part-time'), ('Contract', 'Contract'), ('Intern', 'Intern')]
    STATUS_CHOICES = [('Active', 'Active'), ('On Leave', 'On Leave'), ('Terminated', 'Terminated')]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='employee_profile', null=True, blank=True)
    employee_id = models.CharField(max_length=20, unique=True, blank=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=30, blank=True)
    date_of_birth = models.DateField(null=True, blank=True)
    hire_date = models.DateField()
    job_title = models.CharField(max_length=200)
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, related_name='employees')
    manager = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='direct_reports')
    employment_type = models.CharField(max_length=20, choices=EMPLOYMENT_TYPES, default='Full-time')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    salary = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    profile_photo_url = models.URLField(blank=True)
    address = models.TextField(blank=True)
    emergency_contact_name = models.CharField(max_length=200, blank=True)
    emergency_contact_phone = models.CharField(max_length=30, blank=True)
    skills = models.JSONField(default=list, blank=True)

    def save(self, *args, **kwargs):
        if not self.employee_id:
            last = Employee.objects.order_by('-id').first()
            next_id = (last.id + 1) if last else 1
            self.employee_id = f'EMP-{next_id:04d}'
        super().save(*args, **kwargs)

    @property
    def full_name(self):
        return f'{self.first_name} {self.last_name}'

    def __str__(self):
        return f'{self.employee_id} - {self.full_name}'


class LeaveRequest(models.Model):
    LEAVE_TYPES = [('Annual', 'Annual'), ('Sick', 'Sick'), ('Personal', 'Personal'),
                   ('Maternity/Paternity', 'Maternity/Paternity'), ('Unpaid', 'Unpaid')]
    STATUS_CHOICES = [('Pending', 'Pending'), ('Approved', 'Approved'), ('Rejected', 'Rejected'), ('Cancelled', 'Cancelled')]

    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='leave_requests')
    leave_type = models.CharField(max_length=30, choices=LEAVE_TYPES)
    start_date = models.DateField()
    end_date = models.DateField()
    days_count = models.PositiveIntegerField()
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    approved_by = models.ForeignKey(Employee, on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_leaves')
    created_at = models.DateTimeField(auto_now_add=True)


class Announcement(models.Model):
    PRIORITY_CHOICES = [('Normal', 'Normal'), ('Important', 'Important'), ('Urgent', 'Urgent')]

    title = models.CharField(max_length=300)
    content = models.TextField()
    author = models.ForeignKey(Employee, on_delete=models.CASCADE)
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='Normal')
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, blank=True)
    published_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)


class OnboardingTask(models.Model):
    CATEGORY_CHOICES = [('IT Setup', 'IT Setup'), ('HR Paperwork', 'HR Paperwork'),
                        ('Training', 'Training'), ('Access', 'Access'), ('Equipment', 'Equipment')]
    STATUS_CHOICES = [('Pending', 'Pending'), ('In Progress', 'In Progress'), ('Completed', 'Completed')]

    title = models.CharField(max_length=300)
    description = models.TextField(blank=True)
    assigned_to = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='onboarding_tasks_assigned')
    new_employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='onboarding_tasks')
    due_date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES)
