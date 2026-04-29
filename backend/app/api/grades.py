from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import Grade, User, UserRole
from app.schemas.schemas import GradeCreate, GradeUpdate, GradeOut
from app.core.deps import get_current_user, require_teacher_or_admin

router = APIRouter(prefix="/api/grades", tags=["grades"])


@router.get("", response_model=List[GradeOut])
def list_grades(
    student_id: Optional[int] = None,
    course_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Grade)
    if current_user.role == UserRole.student:
        q = q.filter(Grade.student_id == current_user.id)
    elif student_id:
        q = q.filter(Grade.student_id == student_id)
    if course_id:
        q = q.filter(Grade.course_id == course_id)
    return [GradeOut.model_validate(g) for g in q.order_by(Grade.date.desc()).all()]


@router.post("", response_model=GradeOut)
def create_grade(data: GradeCreate, db: Session = Depends(get_db), current_user: User = Depends(require_teacher_or_admin)):
    grade = Grade(**data.model_dump(), teacher_id=current_user.id)
    db.add(grade)
    db.commit()
    db.refresh(grade)
    return GradeOut.model_validate(grade)


@router.patch("/{grade_id}", response_model=GradeOut)
def update_grade(grade_id: int, data: GradeUpdate, db: Session = Depends(get_db), _: User = Depends(require_teacher_or_admin)):
    grade = db.query(Grade).filter(Grade.id == grade_id).first()
    if not grade:
        raise HTTPException(status_code=404, detail="Grade not found")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(grade, k, v)
    db.commit()
    db.refresh(grade)
    return GradeOut.model_validate(grade)


@router.delete("/{grade_id}")
def delete_grade(grade_id: int, db: Session = Depends(get_db), _: User = Depends(require_teacher_or_admin)):
    grade = db.query(Grade).filter(Grade.id == grade_id).first()
    if not grade:
        raise HTTPException(status_code=404, detail="Grade not found")
    db.delete(grade)
    db.commit()
    return {"ok": True}
