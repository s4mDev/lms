from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import Lesson, Group, User, UserRole
from app.schemas.schemas import LessonCreate, LessonUpdate, LessonOut
from app.core.deps import get_current_user, require_teacher_or_admin

router = APIRouter(prefix="/api/lessons", tags=["lessons"])


@router.get("", response_model=List[LessonOut])
def list_lessons(
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    lesson_type: Optional[str] = None,
    group_id: Optional[int] = None,
    course_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Lesson)

    if current_user.role == UserRole.student and current_user.group_id:
        q = q.filter(Lesson.groups.any(Group.id == current_user.group_id))
    elif group_id:
        q = q.filter(Lesson.groups.any(Group.id == group_id))

    if date_from:
        q = q.filter(Lesson.date >= date_from)
    if date_to:
        q = q.filter(Lesson.date <= date_to)
    if lesson_type:
        q = q.filter(Lesson.lesson_type == lesson_type)
    if course_id:
        q = q.filter(Lesson.course_id == course_id)

    return [LessonOut.model_validate(l) for l in q.order_by(Lesson.date, Lesson.start_time).all()]


@router.post("", response_model=LessonOut)
def create_lesson(data: LessonCreate, db: Session = Depends(get_db), current_user: User = Depends(require_teacher_or_admin)):
    lesson_data = data.model_dump(exclude={"group_ids"})
    if not lesson_data.get("teacher_id"):
        lesson_data["teacher_id"] = current_user.id
    lesson = Lesson(**lesson_data)
    if data.group_ids:
        lesson.groups = db.query(Group).filter(Group.id.in_(data.group_ids)).all()
    db.add(lesson)
    db.commit()
    db.refresh(lesson)
    return LessonOut.model_validate(lesson)


@router.get("/{lesson_id}", response_model=LessonOut)
def get_lesson(lesson_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    return LessonOut.model_validate(lesson)


@router.patch("/{lesson_id}", response_model=LessonOut)
def update_lesson(lesson_id: int, data: LessonUpdate, db: Session = Depends(get_db), _: User = Depends(require_teacher_or_admin)):
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    update_data = data.model_dump(exclude_unset=True)
    group_ids = update_data.pop("group_ids", None)
    for k, v in update_data.items():
        setattr(lesson, k, v)
    if group_ids is not None:
        lesson.groups = db.query(Group).filter(Group.id.in_(group_ids)).all()
    db.commit()
    db.refresh(lesson)
    return LessonOut.model_validate(lesson)


@router.delete("/{lesson_id}")
def delete_lesson(lesson_id: int, db: Session = Depends(get_db), _: User = Depends(require_teacher_or_admin)):
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    db.delete(lesson)
    db.commit()
    return {"ok": True}
