from django.db import models
from apps.accounts.models import CMSUser, Student
from apps.questions.models import Question


class Quiz(models.Model):
    """A quiz created by a CMS admin."""
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, default='')
    no_of_questions = models.PositiveIntegerField(default=0)
    total_score = models.DecimalField(max_digits=7, decimal_places=2, default=0)
    duration_minutes = models.PositiveIntegerField(help_text='Duration of the quiz in minutes.')
    is_published = models.BooleanField(default=False, help_text='Published quizzes are visible to students.')
    created_by = models.ForeignKey(
        CMSUser, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='created_quizzes'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'quizzes'
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class QuizQuestionMapping(models.Model):
    """
    Junction table linking a Quiz to Questions.
    - `order` defines display sequence.
    - `marks` allows per-question marks to differ from Question.default_marks.
    """
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='question_mappings')
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='quiz_mappings')
    order = models.PositiveIntegerField(help_text='Display order of the question within this quiz.')
    marks = models.DecimalField(max_digits=5, decimal_places=2, help_text='Marks for this question in this quiz.')

    class Meta:
        db_table = 'quiz_question_mappings'
        unique_together = [
            ('quiz', 'question'),   # A question appears at most once per quiz
            ('quiz', 'order'),      # Each order slot is unique within a quiz
        ]
        ordering = ['order']

    def __str__(self):
        return f"Quiz#{self.quiz_id} | Q#{self.question_id} | Order {self.order}"


class QuizAttempt(models.Model):
    """Tracks a student's attempt at a quiz."""

    class Status(models.TextChoices):
        IN_PROGRESS = 'in_progress', 'In Progress'
        COMPLETED = 'completed', 'Completed'

    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='attempts')
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='attempts')
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.IN_PROGRESS
    )
    score = models.DecimalField(
        max_digits=7, decimal_places=2, null=True, blank=True,
        help_text='Populated once the attempt is completed.'
    )
    time_remaining_seconds = models.IntegerField(
        help_text='Seconds left when the student last saved progress.'
    )
    started_at = models.DateTimeField(auto_now_add=True)
    submitted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'quiz_attempts'
        unique_together = [('quiz', 'student')]  # One attempt per student per quiz
        ordering = ['-started_at']

    def __str__(self):
        return f"Attempt: {self.student} on {self.quiz} [{self.status}]"


class AttemptAnswer(models.Model):
    """Records a student's selected answer for each question in an attempt."""
    attempt = models.ForeignKey(QuizAttempt, on_delete=models.CASCADE, related_name='answers')
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='attempt_answers')
    selected_option = models.CharField(
        max_length=1, null=True, blank=True,
        help_text='The option chosen by the student (A/B/C/D). Null = not yet answered.'
    )
    is_correct = models.BooleanField(null=True, blank=True)
    marks_awarded = models.DecimalField(max_digits=5, decimal_places=2, default=0)

    class Meta:
        db_table = 'attempt_answers'
        unique_together = [('attempt', 'question')]

    def __str__(self):
        return f"Answer: Attempt#{self.attempt_id} Q#{self.question_id} → {self.selected_option}"
