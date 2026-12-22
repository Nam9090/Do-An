# Pydantic schemas for Auth & RBAC
from typing import Literal
from pydantic import BaseModel, Field

RoleType = Literal["ADMIN", "CADASTRE_OFFICER", "VIEWER"]


class RegisterRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    full_name: str = Field(min_length=2, max_length=120)
    email: str = ""
    password: str = Field(min_length=6, max_length=128)
    role: Literal["CADASTRE_OFFICER", "VIEWER"] = "VIEWER"


class LoginRequest(BaseModel):
    username: str
    password: str


class UserOut(BaseModel):
    username: str
    full_name: str
    email: str = ""
    role: RoleType
    is_active: bool = True


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class UpdateRoleRequest(BaseModel):
    role: RoleType
    is_active: bool = True