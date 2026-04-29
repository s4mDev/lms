from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import Course, Group, User, UserRole
from app.schemas.schemas import CourseCreate, CourseUpdate, CourseOut
from app.core.deps import get_current_user, require_teacher_or_admin

router = APIRouter(prefix="/api/courses", tags=["courses"])


def _filter_courses_for_user(q, user: User):
    if user.role == UserRole.student and user.group_id:
        q = q.filter(Course.groups.any(Group.id == user.group_id))
    elif user.role == UserRole.teacher:
        q = q.filter(Course.teacher_id == user.id)
    return q


@router.get("", response_model=List[CourseOut])
def list_courses(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    q = db.query(Course)
    q = _filter_courses_for_user(q, current_user)
    return [CourseOut.model_validate(c) for c in q.order_by(Course.title).all()]


@router.post("", response_model=CourseOut)
def create_course(data: CourseCreate, db: Session = Depends(get_db), current_user: User = Depends(require_teacher_or_admin)):
    teacher_id = current_user.id if current_user.role == UserRole.teacher else current_user.id
    course = Course(title=data.title, description=data.description, teacher_id=teacher_id)
    if data.group_ids:
        course.groups = db.query(Group).filter(Group.id.in_(data.group_ids)).all()
    db.add(course)
    db.commit()
    db.refresh(course)
    return CourseOut.model_validate(course)


@router.get("/{course_id}", response_model=CourseOut)
def get_course(course_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return CourseOut.model_validate(course)


@router.patch("/{course_id}", response_model=CourseOut)
def update_course(course_id: int, data: CourseUpdate, db: Session = Depends(get_db), _: User = Depends(require_teacher_or_admin)):
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    update_data = data.model_dump(exclude_unset=True)
    group_ids = update_data.pop("group_ids", None)
    for k, v in update_data.items():
        setattr(course, k, v)
    if group_ids is not None:
        course.groups = db.query(Group).filter(Group.id.in_(group_ids)).all()
    db.commit()
    db.refresh(course)
    return CourseOut.model_validate(course)


@router.delete("/{course_id}")
def delete_course(course_id: int, db: Session = Depends(get_db), _: User = Depends(require_teacher_or_admin)):
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    db.delete(course)
    db.commit()
    return {"ok": True}
