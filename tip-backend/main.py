from models import Indicator, Evidence, Source, ConfidenceSnapshot
from fastapi import FastAPI
from database import SessionLocal
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "TIP Backend Running"}

@app.post("/indicator")
def add_indicator(type: str, value: str):
    db = SessionLocal()

    indicator = Indicator(type=type, value=value)
    existing = db.query(Indicator).filter(
        Indicator.type == type,
        Indicator.value == value
    ).first()

    if existing:
        return {"error": "Indicator already exists"}

    db.add(indicator)
    db.commit()
    db.close()

    return {"message": "Indicator added"}


@app.post("/evidence")
def add_evidence(indicator_value: str, source_name: str, delta: int):
    db = SessionLocal()

    # find indicator
    indicator = db.query(Indicator).filter(Indicator.value == indicator_value).first()

    if not indicator:
        return {"error": "Indicator not found"}

    # find source
    source = db.query(Source).filter(Source.name == source_name).first()
    if not source:
        return {"error": "Source not found"}

    evidence = Evidence(
        indicator_id=indicator.id,
        source_id=source.id,
        confidence_delta=delta,
        raw_data={"reason": "manual entry"}
    )

    db.add(evidence)
    db.commit()
    db.close()

    return {"message": "Evidence added"}


@app.get("/score/{indicator_value}")
def get_score(indicator_value: str):
    db = SessionLocal()

    # find indicator
    indicator = db.query(Indicator).filter(Indicator.value == indicator_value).first()

    if not indicator:
        return {"error": "Indicator not found"}

    # get all evidence
    evidence_list = db.query(Evidence).filter(Evidence.indicator_id == indicator.id).all()

    if not evidence_list:
        return {"score": 0, "message": "No evidence"}

    # compute score
    score = sum(e.confidence_delta for e in evidence_list)

    # clamp score (0–100)
    score = max(0, min(score, 100))

    snapshot = ConfidenceSnapshot(
        indicator_id=indicator.id,
        score=score
    )

    db.add(snapshot)
    db.commit()
    db.close()

    return {
        "indicator": indicator_value,
        "score": score,
        "evidence_count": len(evidence_list)
    }


@app.get("/indicators")
def get_all_indicators():
    db = SessionLocal()

    indicators = db.query(Indicator).all()
    db.close()

    return indicators

@app.get("/evidence/{indicator_value}")
def get_indicator_evidence(indicator_value: str):
    db = SessionLocal()

    indicator = db.query(Indicator).filter(
        Indicator.value == indicator_value
    ).first()

    if not indicator:
        return {"error": "Indicator not found"}

    evidence = db.query(Evidence).filter(
        Evidence.indicator_id == indicator.id
    ).all()
    db.close()

    return evidence



@app.get("/timeline/{indicator_value}")
def get_score_timeline(indicator_value: str):
    db = SessionLocal()

    indicator = db.query(Indicator).filter(
        Indicator.value == indicator_value
    ).first()

    snapshots = db.query(ConfidenceSnapshot).filter(
        ConfidenceSnapshot.indicator_id == indicator.id
    ).all()
    db.close()
    return [
        {
            "id": str(s.id),
            "score": s.score,
            "created_at": s.created_at.isoformat()
        }
        for s in snapshots
    ]

