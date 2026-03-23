import random
from datetime import date, timedelta
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from hr.models import Department, Employee, LeaveRequest, Announcement


DEPARTMENTS = ['Engineering', 'Marketing', 'Human Resources', 'Finance', 'Operations', 'Sales', 'Legal', 'Product']
TITLES = {
    'Engineering': ['Software Engineer', 'Senior Engineer', 'Tech Lead', 'CTO'],
    'Marketing': ['Marketing Specialist', 'Marketing Manager', 'CMO'],
    'Human Resources': ['HR Specialist', 'HR Manager', 'CHRO'],
    'Finance': ['Financial Analyst', 'Finance Manager', 'CFO'],
    'Operations': ['Operations Analyst', 'Ops Manager', 'COO'],
    'Sales': ['Sales Rep', 'Account Manager', 'VP Sales'],
    'Legal': ['Legal Counsel', 'Senior Counsel', 'CLO'],
    'Product': ['Product Manager', 'Senior PM', 'VP Product'],
}
FIRST_NAMES = ['James', 'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'William', 'Sophia', 'Benjamin', 'Isabella',
               'Mason', 'Mia', 'Ethan', 'Charlotte', 'Alexander', 'Amelia', 'Henry', 'Harper', 'Sebastian', 'Evelyn']
LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Martinez', 'Wilson']
SKILLS_POOL = ['Python', 'JavaScript', 'React', 'Django', 'SQL', 'Excel', 'PowerPoint', 'Salesforce', 'Project Management', 'Leadership']


class Command(BaseCommand):
    help = 'Seed HR portal with sample data'

    def handle(self, *args, **kwargs):
        admin_user, _ = User.objects.get_or_create(username='admin', defaults={'email': 'admin@example.com', 'is_staff': True, 'is_superuser': True})
        if not admin_user.check_password('admin123'):
            admin_user.set_password('admin123'); admin_user.save()

        depts = {}
        for name in DEPARTMENTS:
            dept, _ = Department.objects.get_or_create(name=name, defaults={'budget': random.randint(100000, 1000000)})
            depts[name] = dept

        # Create CEO first
        ceo = Employee.objects.filter(job_title='CEO').first()
        if not ceo:
            ceo = Employee.objects.create(
                first_name='Robert', last_name='CEO', email='ceo@company.com',
                job_title='CEO', department=depts['Operations'], hire_date=date.today() - timedelta(days=2000),
                employment_type='Full-time', status='Active', salary=300000, skills=['Leadership', 'Strategy']
            )

        # Create 50 employees with hierarchy
        employees = [ceo]
        for i in range(49):
            dept_name = random.choice(DEPARTMENTS)
            dept = depts[dept_name]
            titles = TITLES[dept_name]
            title = random.choice(titles)
            first = random.choice(FIRST_NAMES)
            last = random.choice(LAST_NAMES)
            emp = Employee(
                first_name=first, last_name=last,
                email=f'{first.lower()}.{last.lower()}{i}@company.com',
                phone=f'555-{random.randint(1000,9999)}',
                date_of_birth=date(random.randint(1970, 1998), random.randint(1,12), random.randint(1,28)),
                hire_date=date.today() - timedelta(days=random.randint(30, 1500)),
                job_title=title, department=dept,
                manager=random.choice(employees[:max(1, i)]),
                employment_type=random.choice(['Full-time', 'Full-time', 'Full-time', 'Part-time', 'Contract']),
                status=random.choice(['Active', 'Active', 'Active', 'On Leave']),
                salary=random.randint(60000, 180000),
                skills=random.sample(SKILLS_POOL, random.randint(2, 5)),
            )
            emp.save()
            employees.append(emp)

        # Leave requests
        for _ in range(30):
            emp = random.choice(employees[1:])
            start = date.today() - timedelta(days=random.randint(0, 60))
            end = start + timedelta(days=random.randint(1, 10))
            LeaveRequest.objects.create(
                employee=emp, leave_type=random.choice(['Annual', 'Sick', 'Personal']),
                start_date=start, end_date=end, days_count=(end - start).days,
                reason='Personal reasons', status=random.choice(['Pending', 'Approved', 'Approved', 'Rejected'])
            )

        # Announcements
        for i, (title, priority) in enumerate([
            ('Q3 All Hands Meeting', 'Important'), ('Office Closed on July 4th', 'Normal'),
            ('New Health Benefits Package', 'Important'), ('Server Maintenance Friday', 'Urgent'),
            ('Welcome New Team Members', 'Normal'), ('Company Picnic July 15th', 'Normal'),
            ('Performance Review Season', 'Important'), ('IT Security Training Required', 'Urgent'),
            ('New PTO Policy Effective Aug 1', 'Important'), ('Parking Lot Renovation', 'Normal'),
        ]):
            Announcement.objects.get_or_create(title=title, defaults={
                'content': f'Details about {title}',
                'author': employees[0],
                'priority': priority,
            })

        self.stdout.write(self.style.SUCCESS('HR portal seeded successfully'))
