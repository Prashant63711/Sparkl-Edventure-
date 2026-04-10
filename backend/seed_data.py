"""
Seed script — run once to populate sample CMS users, students, questions, and a published quiz.
Usage:  .\venv\Scripts\python.exe seed_data.py
"""
import os
import sys
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'sparkl.settings')
django.setup()

from apps.accounts.models import CMSUser, Student
from apps.questions.models import Question
from apps.quizzes.models import Quiz, QuizQuestionMapping

# ── 1. CMS Admin ──────────────────────────────────────────────────────────────
admin, created = CMSUser.objects.get_or_create(
    username='admin',
    defaults={'email': 'admin@sparkl.com', 'full_name': 'Admin User'},
)
if created or True:
    admin.set_password('admin123')
    admin.save()
print(f"[OK] CMS Admin: username=admin  password=admin123")

# ── 2. Sample Student ─────────────────────────────────────────────────────────
student, created = Student.objects.get_or_create(
    username='student1',
    defaults={'email': 'student1@sparkl.com', 'full_name': 'Alice Johnson'},
)
if created or True:
    student.set_password('student123')
    student.save()
print(f"[OK] Student:   username=student1  password=student123")

# ── 3. Questions ──────────────────────────────────────────────────────────────
questions_data = [
    {
        "question_text": "What is 2 + 2?",
        "options": {"A": "3", "B": "4", "C": "5", "D": "6"},
        "correct_option": "B",
        "solution_text": "Basic arithmetic: 2 + 2 = 4.",
        "default_marks": 1,
    },
    {
        "question_text": "Which planet is closest to the Sun?",
        "options": {"A": "Earth", "B": "Venus", "C": "Mercury", "D": "Mars"},
        "correct_option": "C",
        "solution_text": "Mercury is the innermost planet of the Solar System.",
        "default_marks": 1,
    },
    {
        "question_text": "What is the capital of France?",
        "options": {"A": "London", "B": "Berlin", "C": "Madrid", "D": "Paris"},
        "correct_option": "D",
        "solution_text": "Paris has been the capital of France since the 10th century.",
        "default_marks": 1,
    },
    {
        "question_text": "Which data structure uses LIFO (Last In, First Out)?",
        "options": {"A": "Queue", "B": "Stack", "C": "Array", "D": "Linked List"},
        "correct_option": "B",
        "solution_text": "A Stack processes the most recently added element first.",
        "default_marks": 2,
    },
    {
        "question_text": "What does HTTP stand for?",
        "options": {
            "A": "HyperText Transfer Protocol",
            "B": "High Transfer Text Protocol",
            "C": "HyperText Transmission Protocol",
            "D": "None of the above",
        },
        "correct_option": "A",
        "solution_text": "HTTP = HyperText Transfer Protocol, the foundation of the Web.",
        "default_marks": 1,
    },
    {
        "question_text": "Which keyword is used to define a function in Python?",
        "options": {"A": "function", "B": "func", "C": "def", "D": "define"},
        "correct_option": "C",
        "solution_text": "In Python, 'def' is used to declare a function.",
        "default_marks": 1,
    },
    {
        "question_text": "What is the time complexity of Binary Search?",
        "options": {"A": "O(n)", "B": "O(n log n)", "C": "O(log n)", "D": "O(1)"},
        "correct_option": "C",
        "solution_text": "Binary Search halves the search space each step: O(log n).",
        "default_marks": 2,
    },
    {
        "question_text": "Which of the following is NOT a JavaScript data type?",
        "options": {"A": "String", "B": "Boolean", "C": "Integer", "D": "Symbol"},
        "correct_option": "C",
        "solution_text": "JavaScript has 'Number' but not a distinct 'Integer' type.",
        "default_marks": 1,
    },
    {
        "question_text": "What does SQL stand for?",
        "options": {
            "A": "Structured Query Language",
            "B": "Simple Query Language",
            "C": "Standard Query Logic",
            "D": "Structured Question Language",
        },
        "correct_option": "A",
        "solution_text": "SQL = Structured Query Language, used to manage relational databases.",
        "default_marks": 1,
    },
    {
        "question_text": "Which HTML tag is used to create a hyperlink?",
        "options": {"A": "<link>", "B": "<a>", "C": "<href>", "D": "<url>"},
        "correct_option": "B",
        "solution_text": "The <a> (anchor) tag with href attribute creates hyperlinks in HTML.",
        "default_marks": 1,
    },
]

created_questions = []
for i, q in enumerate(questions_data, 1):
    if not Question.objects.filter(question_text=q['question_text']).exists():
        obj = Question.objects.create(created_by=admin, **q)
    else:
        obj = Question.objects.get(question_text=q['question_text'])
    created_questions.append(obj)
    print(f"[OK] Question #{obj.id}: {q['question_text'][:55]}...")

# ── 4. Sample Quiz ────────────────────────────────────────────────────────────
quiz, _ = Quiz.objects.get_or_create(
    title='General Knowledge Quiz',
    defaults={
        'description': 'A mixed quiz covering math, science, and technology.',
        'duration_minutes': 15,
        'is_published': True,
        'created_by': admin,
    },
)

# Map first 5 questions to the quiz
if not QuizQuestionMapping.objects.filter(quiz=quiz).exists():
    total = 0
    for order, q_obj in enumerate(created_questions[:5], 1):
        marks = float(q_obj.default_marks)
        QuizQuestionMapping.objects.create(quiz=quiz, question=q_obj, order=order, marks=marks)
        total += marks

    quiz.no_of_questions = 5
    quiz.total_score = total
    quiz.save(update_fields=['no_of_questions', 'total_score'])

print(f"[OK] Quiz: '{quiz.title}' | {quiz.no_of_questions} questions | {quiz.total_score} pts | Published={quiz.is_published}")

print("")
print("=" * 55)
print("  Seed data loaded successfully!")
print("=" * 55)
print("  CMS Portal  :  http://localhost:5173/cms/login")
print("    Username  :  admin")
print("    Password  :  admin123")
print("")
print("  Student Portal:  http://localhost:5173/student/login")
print("    Username  :  student1")
print("    Password  :  student123")
print("=" * 55)
