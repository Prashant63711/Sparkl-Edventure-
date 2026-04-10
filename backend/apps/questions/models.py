from django.db import models
from apps.accounts.models import CMSUser


class Question(models.Model):
    """
    Master question bank. Options stored as JSON:
    {"A": "...", "B": "...", "C": "...", "D": "..."}
    correct_option stores one of "A", "B", "C", "D".
    """
    OPTION_CHOICES = [
        ('A', 'A'), ('B', 'B'), ('C', 'C'), ('D', 'D'),
    ]

    question_text = models.TextField()
    options = models.JSONField(
        help_text='JSON object: {"A": "...", "B": "...", "C": "...", "D": "..."}'
    )
    correct_option = models.CharField(max_length=1, choices=OPTION_CHOICES)
    solution_text = models.TextField(
        blank=True, default='',
        help_text='Explanation shown after the quiz ends.'
    )
    default_marks = models.DecimalField(
        max_digits=5, decimal_places=2, default=1.00,
        help_text='Default marks awarded — can be overridden per quiz.'
    )
    created_by = models.ForeignKey(
        CMSUser, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='created_questions'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'questions'
        ordering = ['-created_at']

    def __str__(self):
        return f"Q#{self.id}: {self.question_text[:60]}"
