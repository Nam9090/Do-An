from fastapi import APIRouter

router = APIRouter()


@router.post("/extract")
def extract_document():
    return {"message": "AI/OCR extraction endpoint"}
