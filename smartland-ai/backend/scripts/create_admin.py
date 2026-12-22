import getpass
import re
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.core import security
from app.core.database import SessionLocal
from app.models.user import User


def get_password_hash(password: str) -> str:
    for fn_name in ("hash_password", "get_password_hash"):
        fn = getattr(security, fn_name, None)
        if callable(fn):
            return fn(password)
    raise RuntimeError("Không tìm thấy hàm hash_password hoặc get_password_hash trong app/core/security.py")


def validate_password(password: str) -> None:
    if len(password) < 12:
        raise ValueError("Mật khẩu phải có ít nhất 12 ký tự.")
    if not re.search(r"[A-Z]", password) or not re.search(r"[a-z]", password) or not re.search(r"\d", password):
        raise ValueError("Mật khẩu phải gồm chữ hoa, chữ thường và chữ số.")


def main() -> None:
    print("=== KHỞI TẠO TÀI KHOẢN QUẢN TRỊ (ADMIN) ===")
    username = input("Tên đăng nhập Admin: ").strip()
    email = input("Email quản trị: ").strip().lower()
    full_name = input("Họ và tên: ").strip() or "Quản trị hệ thống"

    password = getpass.getpass("Nhập mật khẩu (ẩn): ")
    confirm = getpass.getpass("Nhập lại mật khẩu: ")

    if password != confirm:
        print("Lỗi: Mật khẩu xác nhận không khớp.")
        sys.exit(1)

    try:
        validate_password(password)
    except ValueError as err:
        print(f"Lỗi: {err}")
        sys.exit(1)

    db = SessionLocal()
    try:
        existing = db.query(User).filter(
            (User.username == username) | (User.email == email)
        ).first()
        if existing:
            print("Lỗi: Username hoặc email đã tồn tại. Hãy dùng tài khoản khác.")
            sys.exit(1)

        admin_user = User(
            username=username,
            email=email,
            full_name=full_name,
            password_hash=get_password_hash(password),
            role="ADMIN",
            is_active=True,
        )
        db.add(admin_user)
        db.commit()
        print(f"Đã tạo thành công tài khoản ADMIN: {username}")
    finally:
        db.close()


if __name__ == "__main__":
    main()