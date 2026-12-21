
import csv
import io
import re
import urllib.request
from datetime import datetime
from pathlib import Path

ONS_URL = (
    "https://www.ons.gov.uk/generator?format=csv&uri="
    "%2Feconomy%2Finflationandpriceindices%2Ftimeseries%2Fd7g7%2Fmm23"
)

PROJECT_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = PROJECT_DIR / "data" / "uk_cpi.csv"
SITE_DATA_FILE = PROJECT_DIR / "site" / "uk_cpi.csv"

DATE_PATTERN = re.compile(r"^\d{4} (JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)$")


def main():
    request = urllib.request.Request(
        ONS_URL,
        headers={"User-Agent": "UK-Macro-Markets/1.0"},
    )

    with urllib.request.urlopen(request, timeout=30) as response:
        csv_text = response.read().decode("utf-8-sig")

    rows = csv.reader(io.StringIO(csv_text))
    observations = []

    for row in rows:
        if len(row) != 2:
            continue

        period = row[0].strip()
        value = row[1].strip()

        if not DATE_PATTERN.match(period):
            continue

        try:
            inflation_rate = float(value)
            datetime.strptime(period, "%Y %b")
        except ValueError:
            continue

        observations.append((period, inflation_rate))

    if not observations:
        raise ValueError("No valid CPI observations were found in the ONS data.")

    observations.sort(
        key=lambda observation: datetime.strptime(observation[0], "%Y %b")
    )

    with DATA_FILE.open("w", newline="", encoding="utf-8") as csv_file:
        writer = csv.writer(csv_file)
        writer.writerow(["period", "cpi_annual_rate_percent"])
        writer.writerows(observations)

    SITE_DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    with SITE_DATA_FILE.open("w", newline="", encoding="utf-8") as csv_file:
        writer = csv.writer(csv_file)
        writer.writerow(["period", "cpi_annual_rate_percent"])
        writer.writerows(observations)

    print("CPI data updated successfully.")
    print("Observations saved:", len(observations))
    print("Latest observation:", observations[-1][0], observations[-1][1], "%")
    print("Saved to:", DATA_FILE)


if __name__ == "__main__":
    main()
