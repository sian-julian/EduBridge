"""
Seed script: creates categories and sample courses.
Usage: python manage.py shell < apps/courses/seed.py
"""
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.courses.models import Category, Course, Lesson
from apps.accounts.models import User

# --- Create a faculty user if not exists ---
faculty, created = User.objects.get_or_create(
    username='professor',
    defaults={
        'email': 'professor@edubridge.com',
        'first_name': 'Sarah',
        'last_name': 'Johnson',
        'role': 'faculty',
        'bio': 'Full-stack developer with 10+ years of experience in web technologies.',
    }
)
if created:
    faculty.set_password('Faculty123!')
    faculty.save()
    print("✅ Created faculty user: professor / Faculty123!")
else:
    print("ℹ️  Faculty user already exists")

# --- Categories ---
categories_data = [
    {'name': 'Web Development', 'slug': 'web-development', 'icon': '🌐', 'description': 'HTML, CSS, JavaScript, React, Node.js and more'},
    {'name': 'Data Science', 'slug': 'data-science', 'icon': '📊', 'description': 'Python, Machine Learning, Statistics, and Data Analysis'},
    {'name': 'Mobile Development', 'slug': 'mobile-development', 'icon': '📱', 'description': 'iOS, Android, Flutter, React Native'},
    {'name': 'Cloud Computing', 'slug': 'cloud-computing', 'icon': '☁️', 'description': 'AWS, Azure, GCP, Docker, Kubernetes'},
    {'name': 'Cybersecurity', 'slug': 'cybersecurity', 'icon': '🔒', 'description': 'Network Security, Ethical Hacking, Cryptography'},
    {'name': 'AI & Machine Learning', 'slug': 'ai-ml', 'icon': '🤖', 'description': 'TensorFlow, PyTorch, NLP, Computer Vision'},
]

for cat_data in categories_data:
    cat, created = Category.objects.get_or_create(slug=cat_data['slug'], defaults=cat_data)
    if created:
        print(f"✅ Created category: {cat.name}")

# --- Courses ---
courses_data = [
    {
        'title': 'Complete Web Development Bootcamp 2026',
        'slug': 'complete-web-development-bootcamp-2026',
        'short_description': 'Learn HTML, CSS, JavaScript, React, Node.js and build real-world projects from scratch.',
        'description': 'This comprehensive bootcamp takes you from zero to hero in web development. You will learn front-end and back-end technologies including HTML5, CSS3, JavaScript ES6+, React, Node.js, Express, and MongoDB. Build 15+ real-world projects and deploy them live.',
        'category_slug': 'web-development',
        'level': 'beginner',
        'duration_hours': 60,
        'price': 0,
        'is_featured': True,
        'lessons': [
            {'title': 'Introduction to Web Development', 'order': 1, 'duration_minutes': 25, 'content': 'Overview of how the web works, HTTP protocol, and development tools.'},
            {'title': 'HTML Fundamentals', 'order': 2, 'duration_minutes': 45, 'content': 'Learn HTML elements, attributes, forms, and semantic markup.'},
            {'title': 'CSS Styling & Layouts', 'order': 3, 'duration_minutes': 50, 'content': 'CSS selectors, box model, Flexbox, Grid, and responsive design.'},
            {'title': 'JavaScript Basics', 'order': 4, 'duration_minutes': 60, 'content': 'Variables, data types, functions, loops, DOM manipulation.'},
            {'title': 'Building a Portfolio Website', 'order': 5, 'duration_minutes': 40, 'content': 'Put it all together by building a responsive portfolio site.'},
        ],
    },
    {
        'title': 'Python for Data Science & Analytics',
        'slug': 'python-data-science-analytics',
        'short_description': 'Master Python, Pandas, NumPy, Matplotlib, and real-world data analysis techniques.',
        'description': 'Dive deep into data science with Python. Learn data manipulation with Pandas, numerical computing with NumPy, visualization with Matplotlib and Seaborn, and statistical analysis. Work with real datasets and build a capstone project.',
        'category_slug': 'data-science',
        'level': 'intermediate',
        'duration_hours': 45,
        'price': 0,
        'is_featured': True,
        'lessons': [
            {'title': 'Python Refresher for Data Science', 'order': 1, 'duration_minutes': 30, 'content': 'Python essentials: lists, dicts, comprehensions, and functions.'},
            {'title': 'NumPy for Numerical Computing', 'order': 2, 'duration_minutes': 40, 'content': 'Arrays, linear algebra, and vectorized operations.'},
            {'title': 'Pandas for Data Analysis', 'order': 3, 'duration_minutes': 55, 'content': 'DataFrames, filtering, groupby, merging, and time series.'},
            {'title': 'Data Visualization with Matplotlib', 'order': 4, 'duration_minutes': 35, 'content': 'Line charts, bar plots, scatter plots, and customization.'},
        ],
    },
    {
        'title': 'React & Next.js — Build Modern Web Apps',
        'slug': 'react-nextjs-modern-web-apps',
        'short_description': 'Build lightning-fast web applications with React 19, Next.js 15, and TypeScript.',
        'description': 'Learn to build production-ready web applications using React and Next.js. Cover components, hooks, state management, server-side rendering, API routes, authentication, and deployment. Build 5 real projects.',
        'category_slug': 'web-development',
        'level': 'intermediate',
        'duration_hours': 40,
        'price': 0,
        'is_featured': True,
        'lessons': [
            {'title': 'React Fundamentals & JSX', 'order': 1, 'duration_minutes': 35, 'content': 'Components, props, JSX syntax, and rendering.'},
            {'title': 'State & Hooks Deep Dive', 'order': 2, 'duration_minutes': 45, 'content': 'useState, useEffect, useContext, and custom hooks.'},
            {'title': 'Next.js App Router & SSR', 'order': 3, 'duration_minutes': 50, 'content': 'File-based routing, server components, and data fetching.'},
        ],
    },
    {
        'title': 'Cloud Architecture with AWS',
        'slug': 'cloud-architecture-aws',
        'short_description': 'Design and deploy scalable cloud solutions using Amazon Web Services.',
        'description': 'Master AWS cloud services including EC2, S3, Lambda, DynamoDB, and more. Learn cloud architecture patterns, security best practices, cost optimization, and prepare for the AWS Solutions Architect certification.',
        'category_slug': 'cloud-computing',
        'level': 'advanced',
        'duration_hours': 35,
        'price': 0,
        'is_featured': False,
        'lessons': [
            {'title': 'AWS Core Services Overview', 'order': 1, 'duration_minutes': 30, 'content': 'EC2, S3, IAM, VPC, and high-level architecture.'},
            {'title': 'Serverless with Lambda', 'order': 2, 'duration_minutes': 40, 'content': 'Event-driven computing, API Gateway, and DynamoDB integration.'},
            {'title': 'DevOps on AWS', 'order': 3, 'duration_minutes': 50, 'content': 'CI/CD pipelines, CodePipeline, and Infrastructure as Code.'},
        ],
    },
    {
        'title': 'Machine Learning Fundamentals with TensorFlow',
        'slug': 'machine-learning-tensorflow',
        'short_description': 'Build and deploy ML models using TensorFlow and Keras from the ground up.',
        'description': 'Understand the mathematical foundations and practical implementation of machine learning. Cover supervised and unsupervised learning, neural networks, CNNs, RNNs, and model deployment with TensorFlow Serving.',
        'category_slug': 'ai-ml',
        'level': 'intermediate',
        'duration_hours': 50,
        'price': 0,
        'is_featured': False,
        'lessons': [
            {'title': 'What is Machine Learning?', 'order': 1, 'duration_minutes': 25, 'content': 'Types of ML, supervised vs unsupervised, model lifecycle.'},
            {'title': 'Linear Regression & Gradient Descent', 'order': 2, 'duration_minutes': 40, 'content': 'Mathematical foundations and TensorFlow implementation.'},
            {'title': 'Neural Networks from Scratch', 'order': 3, 'duration_minutes': 55, 'content': 'Perceptrons, activation functions, backpropagation.'},
            {'title': 'Convolutional Neural Networks', 'order': 4, 'duration_minutes': 50, 'content': 'Image classification with CNNs and transfer learning.'},
        ],
    },
    {
        'title': 'Ethical Hacking & Penetration Testing',
        'slug': 'ethical-hacking-penetration-testing',
        'short_description': 'Learn to think like a hacker to protect systems and networks from cyberattacks.',
        'description': 'Master ethical hacking techniques including reconnaissance, scanning, exploitation, and post-exploitation. Learn to use industry tools like Nmap, Metasploit, Burp Suite, and Wireshark. Covers OWASP Top 10 and secure coding practices.',
        'category_slug': 'cybersecurity',
        'level': 'advanced',
        'duration_hours': 55,
        'price': 0,
        'is_featured': False,
        'lessons': [
            {'title': 'Introduction to Cybersecurity', 'order': 1, 'duration_minutes': 20, 'content': 'Threat landscape, attack vectors, and security mindset.'},
            {'title': 'Reconnaissance & Scanning', 'order': 2, 'duration_minutes': 45, 'content': 'Nmap, Shodan, WHOIS, and passive information gathering.'},
            {'title': 'Web Application Security', 'order': 3, 'duration_minutes': 50, 'content': 'SQL injection, XSS, CSRF, and OWASP Top 10.'},
        ],
    },
]

for course_data in courses_data:
    cat_slug = course_data.pop('category_slug')
    lessons_data = course_data.pop('lessons')
    category = Category.objects.get(slug=cat_slug)

    course, created = Course.objects.get_or_create(
        slug=course_data['slug'],
        defaults={**course_data, 'instructor': faculty, 'category': category, 'is_published': True}
    )
    if created:
        print(f"✅ Created course: {course.title}")
        for lesson_data in lessons_data:
            Lesson.objects.create(course=course, **lesson_data)
        print(f"   ↳ Added {len(lessons_data)} lessons")
    else:
        print(f"ℹ️  Course already exists: {course.title}")

print("\n🎉 Seeding complete!")
