from fastapi import APIRouter, Depends, Header, HTTPException, status
from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)
from app.schemas.auth import (
    AuthResponse,
    LoginRequest,
    RegisterRequest,
    UpdateRoleRequest,
    UserOut,
)

router = APIRouter()

USERS_DB: dict[str, dict] = {
    "admin": {
        "username": "admin",
        "full_name": "Quản trị hệ thống",
        "email": "admin@smartland.local",
        "role": "ADMIN",
        "is_active": True,
        "password_hash": hash_password("Admin@123"),
    },
    "canbo_dc": {
        "username": "canbo_dc",
        "full_name": "Cán bộ địa chính",
        "email": "canbo@smartland.local",
        "role": "CADASTRE_OFFICER",
        "is_active": True,
        "password_hash": hash_password("Canbo@123"),
    },
    "tracuu": {
        "username": "tracuu",
        "full_name": "Người tra cứu",
        "email": "viewer@smartland.local",
        "role": "VIEWER",
        "is_active": True,
        "password_hash": hash_password("Viewer@123"),
    },
}


def get_current_user(authorization: str | None = Header(default=None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Thiếu token xác thực.")
    token = authorization.removeprefix("Bearer ").strip()
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token không hợp lệ hoặc hết hạn.")
    user = USERS_DB.get(payload["sub"])
    if not user or not user.get("is_active", True):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Tài khoản không tồn tại hoặc bị khóa.")
    return user


def require_roles(*allowed_roles: str):
    def _checker(current_user: dict = Depends(get_current_user)) -> dict:
        if current_user["role"] not in allowed_roles:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Không đủ quyền truy cập.")
        return current_user

    return _checker


def _to_user_out(user: dict) -> UserOut:
    return UserOut(
        username=user["username"],
        full_name=user["full_name"],
        email=user.get("email", ""),
        role=user["role"],
        is_active=user.get("is_active", True),
    )


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest):
    key = payload.username.strip().lower()
    if key in USERS_DB:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Tên đăng nhập đã tồn tại.")
    assigned_role = "VIEWER" if payload.role == "VIEWER" else "CADASTRE_OFFICER"
    user = {
        "username": key,
        "full_name": payload.full_name.strip(),
        "email": payload.email.strip(),
        "role": assigned_role,
        "is_active": True,
        "password_hash": hash_password(payload.password),
    }
    USERS_DB[key] = user
    token = create_access_token(subject=user["username"], role=user["role"])
    return AuthResponse(access_token=token, user=_to_user_out(user))


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest):
    key = payload.username.strip().lower()
    user = USERS_DB.get(key)
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Sai tài khoản hoặc mật khẩu.")
    if not user.get("is_active", True):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Tài khoản đang bị khóa.")
    token = create_access_token(subject=user["username"], role=user["role"])
    return AuthResponse(access_token=token, user=_to_user_out(user))


@router.get("/me", response_model=UserOut)
def get_me(current_user: dict = Depends(get_current_user)):
    return _to_user_out(current_user)


@router.get("/users", response_model=list[UserOut])
def list_users(_: dict = Depends(require_roles("ADMIN"))):
    return [_to_user_out(u) for u in USERS_DB.values()]


@router.patch("/users/{username}/role", response_model=UserOut)
def update_user_role(
    username: str,
    payload: UpdateRoleRequest,
    _: dict = Depends(require_roles("ADMIN")),
):
    key = username.strip().lower()
    if key not in USERS_DB:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy người dùng.")
    USERS_DB[key]["role"] = payload.role
    USERS_DB[key]["is_active"] = payload.is_active
    return _to_user_out(USERS_DB[key])