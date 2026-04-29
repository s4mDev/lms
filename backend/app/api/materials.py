from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import Material, User
from app.schemas.schemas import MaterialCreate, MaterialOut
from app.core.deps import get_current_user, require_teacher_or_admin

router = APIRouter(prefix="/api", tags=["materials"])


@router.get("/courses/{course_id}/materials", response_model=List[MaterialOut])
def list_materials(course_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return [MaterialOut.model_validate(m) for m in
            db.query(Material).filter(Material.course_id == course_id).order_by(Material.created_at).all()]


@router.post("/materials", response_model=MaterialOut)
def create_material(data: MaterialCreate, db: Session = Depends(get_db), _: User = Depends(require_teacher_or_admin)):
    mat = Material(**data.model_dump())
    db.add(mat)
    db.commit()
    db.refresh(mat)
    return MaterialOut.model_validate(mat)


@router.delete("/materials/{mat_id}")
def delete_material(mat_id: int, db: Session = Depends(get_db), _: User = Depends(require_teacher_or_admin)):
    mat = db.query(Material).filter(Material.id == mat_id).first()
    if not mat:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(mat)
    db.commit()
    return {"ok": True}
