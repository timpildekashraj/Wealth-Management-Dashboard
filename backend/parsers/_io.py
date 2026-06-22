import io
import re
import warnings
import pandas as pd

def _read_raw(content: bytes) -> pd.DataFrame:
    """Read CSV or Excel (xlsx/xls) into a header-less DataFrame of strings."""
    if content[:2] == b"PK" or content[:4] == b"\xd0\xcf\x11\xe0":
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            return pd.read_excel(io.BytesIO(content), header=None, dtype=str)
    return pd.read_csv(io.BytesIO(content), header=None, dtype=str)

def read_table(content: bytes, expected_cols: list[str]) -> pd.DataFrame:
    """Locate the real header row (Groww/INDmoney exports prepend title rows),
    then return a DataFrame with those columns and the data below it."""
    raw = _read_raw(content)
    wanted = {c.strip().lower() for c in expected_cols}

    best_idx, best_score = 0, -1
    for i in range(len(raw)):
        cells = {str(v).strip().lower() for v in raw.iloc[i].values}
        score = len(wanted & cells)
        if score > best_score:
            best_idx, best_score = i, score

    df = raw.iloc[best_idx + 1:].copy()
    df.columns = [str(c).strip() for c in raw.iloc[best_idx]]
    return df.dropna(how="all").reset_index(drop=True)

def to_float(value) -> float | None:
    """Parse numbers that may carry commas, currency symbols, or %."""
    if value is None:
        return None
    s = re.sub(r"[^\d.\-]", "", str(value))
    return float(s) if s not in ("", "-", ".") else None

def find_value(content: bytes, label: str) -> float | None:
    """Find the numeric cell sitting next to a label cell (e.g. 'XIRR' -> 6.72)."""
    raw = _read_raw(content)
    target = label.strip().lower()
    for i in range(len(raw)):
        for j in range(len(raw.columns)):
            if str(raw.iat[i, j]).strip().lower() == target:
                for nxt in (raw.iat[i, j + 1] if j + 1 < len(raw.columns) else None,
                            raw.iat[i + 1, j] if i + 1 < len(raw) else None):
                    v = to_float(nxt)
                    if v is not None:
                        return v
    return None
