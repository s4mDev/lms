from datetime import date as Date, datetime
from typing import Optional, List
from pydantic import BaseModel
from app.models.models import UserRole, LessonType


# ── Auth ──────────────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


# ── Group ─────────────────────────────────────────────────────────────────────

class GroupBase(BaseModel):
    name: str
    description: Optional[str] = None
    year: Optional[int] = None


class GroupCreate(GroupBase):
    pass


class GroupUpdate(GroupBase):
    pass


class GroupOut(GroupBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class GroupShort(BaseModel):
    id: int
    name: str

    model_config = {"from_attributes": True}


# ── User ──────────────────────────────────────────────────────────────────────

class UserBase(BaseModel):
    email: str
    first_name: str
    last_name: str
    middle_name: Optional[str] = None
    role: UserRole
    group_id: Optional[int] = None


class UserCreate(UserBase):
    password: str


class UserUpdate(BaseModel):
    email: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    middle_name: Optional[str] = None
    role: Optional[UserRole] = None
    group_id: Optional[int] = None
    password: Optional[str] = None
    is_active: Optional[bool] = None


class UserOut(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    group: Optional[GroupShort] = None

    model_config = {"from_attributes": True}


# ── Course ────────────────────────────────────────────────────────────────────

class CourseBase(BaseModel):
    title: str
    description: Optional[str] = None


class CourseCreate(CourseBase):
    group_ids: List[int] = []


class CourseUpdate(CourseBase):
    group_ids: Optional[List[int]] = None


class CourseOut(CourseBase):
    id: int
    teacher_id: int
    teacher: Optional[UserOut] = None
    groups: List[GroupShort] = []
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Lesson ────────────────────────────────────────────────────────────────────

class LessonBase(BaseModel):
    title: str
    lesson_type: LessonType
    course_id: Optional[int] = None
    teacher_id: Optional[int] = None
    date: Date
    start_time: str
    end_time: str
    room: Optional[str] = None
    notes: Optional[str] = None


class LessonCreate(LessonBase):
    group_ids: List[int] = []


class LessonUpdate(BaseModel):
    title: Optional[str] = None
    lesson_type: Optional[LessonType] = None
    course_id: Optional[int] = None
    teacher_id: Optional[int] = None
    date: Optional[Date] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    room: Optional[str] = None
    notes: Optional[str] = None
    group_ids: Optional[List[int]] = None


class LessonOut(LessonBase):
    id: int
    groups: List[GroupShort] = []
    teacher: Optional[UserOut] = None
    course: Optional[CourseOut] = None
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Material ──────────────────────────────────────────────────────────────────

class MaterialCreate(BaseModel):
    title: str
    content: Optional[str] = None
    file_url: Optional[str] = None
    material_type: str = "text"
    course_id: int


class MaterialOut(MaterialCreate):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Grade ─────────────────────────────────────────────────────────────────────

class GradeCreate(BaseModel):
    student_id: int
    course_id: int
    lesson_id: Optional[int] = None
    value: float
    grade_type: str = "work"
    comment: Optional[str] = None
    date: Optional[Date] = None


class GradeUpdate(BaseModel):
    value: Optional[float] = None
    grade_type: Optional[str] = None
    comment: Optional[str] = None


class GradeOut(GradeCreate):
    id: int
    teacher_id: int
    student: Optional[UserOut] = None
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Announcement ──────────────────────────────────────────────────────────────

class AnnouncementCreate(BaseModel):
    title: str
    content: str
    group_id: Optional[int] = None


class AnnouncementOut(AnnouncementCreate):
    id: int
    author_id: int
    author: Optional[UserOut] = None
    group: Optional[GroupShort] = None
    created_at: datetime

    model_config = {"from_attributes": True}


# Resolve forward references
TokenResponse.model_rebuild()
CourseOut.model_rebuild()
LessonOut.model_rebuild()
