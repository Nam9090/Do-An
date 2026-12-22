from fastapi import APIRouter

router = APIRouter()


@router.get("/")
def list_parcels():
    return {"type": "FeatureCollection", "features": []}
