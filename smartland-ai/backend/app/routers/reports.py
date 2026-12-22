from fastapi import APIRouter

router = APIRouter()


@router.get("/audit")
def audit_parcels():
    return {"message": "Audit & Excel export endpoint"}
