from typing import List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import Announcement, User, UserRole
from app.schemas.schemas import AnnouncementCreate, AnnouncementOut
from app.core.deps import get_current_user, require_teacher_or_admin

router = APIRouter(prefix="/api/announcements", tags=["announcements"])


@router.get("", response_model=List[AnnouncementOut])
def list_announcements(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    q = db.query(Announcement)
    if current_user.role == UserRole.student and current_user.group_id:
        q = q.filter(
            (Announcement.group_id == current_user.group_id) | (Announcement.group_id == None)
        )
    return [AnnouncementOut.model_validate(a) for a in q.order_by(Announcement.created_at.desc()).limit(50).all()]


@router.post("", response_model=AnnouncementOut)
def create_announcement(data: AnnouncementCreate, db: Session = Depends(get_db), current_user: User = Depends(require_teacher_or_admin)):
    ann = Announcement(**data.model_dump(), author_id=current_user.id)
    db.add(ann)
    db.commit()
    db.refresh(ann)
    return AnnouncementOut.model_validate(ann)


@router.delete("/{ann_id}")
def delete_announcement(ann_id: int, db: Session = Depends(get_db), _: User = Depends(require_teacher_or_admin)):
    ann = db.query(Announcement).filter(Announcement.id == ann_id).first()
    if ann:
        db.delete(ann)
        db.commit()
    return {"ok": True}
