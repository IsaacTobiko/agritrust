import numpy as np
from fastapi import FastAPI
from pydantic import BaseModel, Field
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(42)
n = 2000
months = rng.integers(12, 120, n)
turnover = rng.integers(300_000, 1_500_000, n)
amount = rng.integers(10_000, 1_000_000, n)
X = np.column_stack([months, turnover, amount])
y = (months / 120 + turnover / 1_500_000 - amount / 1_000_000 + rng.normal(0, 0.3, n) > 0.5).astype(int)
model = make_pipeline(StandardScaler(), LogisticRegression()).fit(X, y)

app = FastAPI()


class Application(BaseModel):
    months: int = Field(ge=12)
    turnover: float = Field(gt=0)
    amount: float = Field(gt=0)


@app.post("/score")
def score(a: Application):
    p = model.predict_proba([[a.months, a.turnover, a.amount]])[0][1]
    return {"score": round(float(p), 2)}