from datetime import date, timedelta
from sqlalchemy.orm import Session
from app.models.models import User, Group, Course, Lesson, Grade, Announcement, UserRole, LessonType
from app.core.security import get_password_hash


def seed_database(db: Session):
    if db.query(User).count() > 0:
        return

    # ── Groups ────────────────────────────────────────────────────────────────
    groups_data = [
        {"name": "ИКБ-11", "description": "1 курс, группа 1", "year": 1},
        {"name": "ИКБ-12", "description": "1 курс, группа 2", "year": 1},
        {"name": "ИКБ-21", "description": "2 курс, группа 1", "year": 2},
        {"name": "ИКБ-22", "description": "2 курс, группа 2", "year": 2},
    ]
    groups = []
    for g in groups_data:
        group = Group(**g)
        db.add(group)
        groups.append(group)
    db.flush()

    g11, g12, g21, g22 = groups

    # ── Admin ─────────────────────────────────────────────────────────────────
    admin = User(
        email="admin@mtuci.ru",
        password_hash=get_password_hash("admin123"),
        first_name="Администратор",
        last_name="Системный",
        role=UserRole.admin,
    )
    db.add(admin)

    # ── Teachers ──────────────────────────────────────────────────────────────
    teacher1 = User(
        email="petrov@mtuci.ru",
        password_hash=get_password_hash("teacher123"),
        first_name="Пётр",
        last_name="Петров",
        middle_name="Сергеевич",
        role=UserRole.teacher,
    )
    teacher2 = User(
        email="smirnova@mtuci.ru",
        password_hash=get_password_hash("teacher123"),
        first_name="Мария",
        last_name="Смирнова",
        middle_name="Александровна",
        role=UserRole.teacher,
    )
    db.add_all([teacher1, teacher2])
    db.flush()

    # ── Students ──────────────────────────────────────────────────────────────
    students_data = [
        ("Алексей", "Иванов", "Николаевич", g11.id),
        ("Елена", "Козлова", "Дмитриевна", g11.id),
        ("Дмитрий", "Сидоров", "Игоревич", g11.id),
        ("Анна", "Морозова", "Владимировна", g12.id),
        ("Михаил", "Волков", "Андреевич", g12.id),
        ("Ольга", "Новикова", "Сергеевна", g21.id),
        ("Иван", "Попов", "Михайлович", g21.id),
        ("Наталья", "Соколова", "Евгеньевна", g22.id),
    ]
    students = []
    for i, (first, last, mid, gid) in enumerate(students_data):
        s = User(
            email=f"student{i+1}@mtuci.ru",
            password_hash=get_password_hash("student123"),
            first_name=first,
            last_name=last,
            middle_name=mid,
            role=UserRole.student,
            group_id=gid,
        )
        db.add(s)
        students.append(s)
    db.flush()

    # ── Courses ───────────────────────────────────────────────────────────────
    c1 = Course(title="Программирование на Python", description="Основы языка Python и ООП", teacher_id=teacher1.id)
    c1.groups = [g11, g12]

    c2 = Course(title="Высшая математика", description="Линейная алгебра, математический анализ", teacher_id=teacher2.id)
    c2.groups = [g11, g12, g21, g22]

    c3 = Course(title="Базы данных", description="SQL, проектирование БД, PostgreSQL", teacher_id=teacher1.id)
    c3.groups = [g21, g22]

    c4 = Course(title="Программно-конфигурируемые архитектуры", description="Архитектурные паттерны, микросервисы, REST API", teacher_id=teacher2.id)
    c4.groups = [g11, g12]

    db.add_all([c1, c2, c3, c4])
    db.flush()

    # ── Lessons (schedule) ────────────────────────────────────────────────────
    today = date.today()
    monday = today - timedelta(days=today.weekday())  # current week Monday

    def mk_lesson(title, ltype, course, teacher, d, st, et, room, group_list, notes=None):
        l = Lesson(
            title=title, lesson_type=ltype, course_id=course.id,
            teacher_id=teacher.id, date=d,
            start_time=st, end_time=et, room=room, notes=notes
        )
        l.groups = group_list
        return l

    lessons = [
        # Week 0 (current)
        mk_lesson("Python: введение в язык", LessonType.lecture, c1, teacher1, monday, "09:00", "10:30", "А-101", [g11, g12]),
        mk_lesson("Python: практика списки", LessonType.practice, c1, teacher1, monday + timedelta(1), "10:45", "12:15", "Б-202", [g11]),
        mk_lesson("Матанализ: пределы", LessonType.lecture, c2, teacher2, monday + timedelta(1), "09:00", "10:30", "А-301", [g11, g12]),
        mk_lesson("Python: лаб. работа №1", LessonType.lab, c1, teacher1, monday + timedelta(2), "09:00", "10:30", "Лаб-1", [g12]),
        mk_lesson("Матанализ: производные", LessonType.practice, c2, teacher2, monday + timedelta(2), "10:45", "12:15", "А-301", [g21, g22]),
        mk_lesson("БД: реляционные модели", LessonType.lecture, c3, teacher1, monday + timedelta(3), "09:00", "10:30", "А-101", [g21, g22]),
        mk_lesson("Архитектуры ПО: REST API", LessonType.lecture, c4, teacher2, monday + timedelta(3), "10:45", "12:15", "А-201", [g11, g12]),
        mk_lesson("Python: лаб. работа №2", LessonType.lab, c1, teacher1, monday + timedelta(4), "09:00", "10:30", "Лаб-1", [g11]),
        mk_lesson("БД: SQL-запросы", LessonType.practice, c3, teacher1, monday + timedelta(4), "13:00", "14:30", "Б-202", [g21]),

        # Week +1
        mk_lesson("Python: ООП", LessonType.lecture, c1, teacher1, monday + timedelta(7), "09:00", "10:30", "А-101", [g11, g12]),
        mk_lesson("Матанализ: интегралы", LessonType.lecture, c2, teacher2, monday + timedelta(8), "09:00", "10:30", "А-301", [g11, g12]),
        mk_lesson("Python: зачёт", LessonType.credit, c1, teacher1, monday + timedelta(9), "09:00", "10:30", "А-101", [g11, g12],
                  "Зачёт по темам: списки, словари, ООП"),
        mk_lesson("БД: лаб. работа №1", LessonType.lab, c3, teacher1, monday + timedelta(10), "09:00", "10:30", "Лаб-2", [g21, g22]),
        mk_lesson("Архитектуры ПО: микросервисы", LessonType.lecture, c4, teacher2, monday + timedelta(11), "10:45", "12:15", "А-201", [g11, g12]),

        # Week +2 — exams
        mk_lesson("Высшая математика: экзамен", LessonType.exam, c2, teacher2, monday + timedelta(14), "09:00", "12:00", "А-301", [g11, g12],
                  "Письменный экзамен. Иметь при себе: ручку, листы А4"),
        mk_lesson("Высшая математика: экзамен", LessonType.exam, c2, teacher2, monday + timedelta(15), "09:00", "12:00", "А-301", [g21, g22]),
        mk_lesson("БД: экзамен", LessonType.exam, c3, teacher1, monday + timedelta(16), "09:00", "12:00", "А-101", [g21, g22]),
        mk_lesson("Python: пересдача", LessonType.retake, c1, teacher1, monday + timedelta(17), "14:00", "16:00", "А-101", [g11, g12],
                  "Пересдача для не получивших зачёт"),
        mk_lesson("Комиссия по математике", LessonType.commission, c2, teacher2, monday + timedelta(18), "10:00", "13:00", "А-301", [g11],
                  "Апелляционная комиссия"),

        # Past week
        mk_lesson("Python: вводная лекция", LessonType.lecture, c1, teacher1, monday - timedelta(7), "09:00", "10:30", "А-101", [g11, g12]),
        mk_lesson("Матанализ: числа и множества", LessonType.lecture, c2, teacher2, monday - timedelta(6), "09:00", "10:30", "А-301", [g11, g12]),
        mk_lesson("БД: введение", LessonType.lecture, c3, teacher1, monday - timedelta(5), "09:00", "10:30", "А-101", [g21, g22]),
    ]

    for l in lessons:
        db.add(l)
    db.flush()

    # ── Grades ────────────────────────────────────────────────────────────────
    grades_data = [
        (students[0], c1, 5, "work", "Отличная работа"),
        (students[0], c2, 4, "work", None),
        (students[1], c1, 4, "work", "Хорошо"),
        (students[1], c2, 5, "work", "Молодец"),
        (students[2], c1, 3, "work", "Нужно улучшить"),
        (students[2], c2, 4, "work", None),
        (students[3], c1, 5, "work", None),
        (students[4], c2, 3, "work", "Слабая работа"),
        (students[5], c3, 5, "work", "Отлично"),
        (students[6], c3, 4, "work", None),
        (students[7], c3, 5, "work", "Превосходно"),
    ]
    for student, course, value, gtype, comment in grades_data:
        g = Grade(
            student_id=student.id,
            course_id=course.id,
            value=value,
            grade_type=gtype,
            comment=comment,
            teacher_id=teacher1.id,
            date=today - timedelta(days=3),
        )
        db.add(g)

    # ── Announcements ─────────────────────────────────────────────────────────
    announcements = [
        Announcement(
            title="Добро пожаловать в MTUCI V2!",
            content="Уважаемые студенты и преподаватели! Образовательная платформа MTUCI V2 запущена. Здесь вы найдёте расписание, материалы курсов и журнал оценок.",
            author_id=admin.id,
            group_id=None,
        ),
        Announcement(
            title="Изменение расписания ИКБ-11",
            content="Занятие по Python в пятницу перенесено в аудиторию Лаб-2. Приносим извинения за неудобства.",
            author_id=teacher1.id,
            group_id=g11.id,
        ),
        Announcement(
            title="Зачёт по Python — подготовка",
            content="Напоминаю: зачёт состоится на следующей неделе. Повторите темы: списки, словари, функции, ООП. Разрешены конспекты.",
            author_id=teacher1.id,
            group_id=None,
        ),
    ]
    for ann in announcements:
        db.add(ann)

    db.commit()
    print("✅ Database seeded successfully")
