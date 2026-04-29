from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import Group, User
from app.schemas.schemas import GroupCreate, GroupUpdate, GroupOut
from app.core.deps import get_current_user, require_teacher_or_admin

router = APIRouter(prefix="/api/groups", tags=["groups"])


@router.get("", response_model=List[GroupOut])
def list_groups(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return [GroupOut.model_validate(g) for g in db.query(Group).order_by(Group.name).all()]


@router.post("", response_model=GroupOut)
def create_group(data: GroupCreate, db: Session = Depends(get_db), _: User = Depends(require_teacher_or_admin)):
    if db.query(Group).filter(Group.name == data.name).first():
        raise HTTPException(status_code=400, detail="Group name already exists")
    group = Group(**data.model_dump())
    db.add(group)
    db.commit()
    db.refresh(group)
    return GroupOut.model_validate(group)


@router.get("/{group_id}", response_model=GroupOut)
def get_group(group_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    group = db.query(Group).filter(Group.id == group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    return GroupOut.model_validate(group)


@router.patch("/{group_id}", response_model=GroupOut)
def update_group(group_id: int, data: GroupUpdate, db: Session = Depends(get_db), _: User = Depends(require_teacher_or_admin)):
    group = db.query(Group).filter(Group.id == group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(group, k, v)
    db.commit()
    db.refresh(group)
    return GroupOut.model_validate(group)


@router.delete("/{group_id}")
def delete_group(group_id: int, db: Session = Depends(get_db), _: User = Depends(require_teacher_or_admin)):
    group = db.query(Group).filter(Group.id == group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    db.delete(group)
    db.commit()
    return {"ok": True}
