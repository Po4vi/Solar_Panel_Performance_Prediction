import csv
import math
import random
import statistics
from pathlib import Path


DATA_DIR = Path(__file__).resolve().parent
SOURCE_FILE = DATA_DIR / "sample_solar_data.csv"
OUTPUT_FILE = DATA_DIR / "sample_solar_data_100k_synthetic.csv"
ROW_COUNT = 100_000
RANDOM_SEED = 42


def clamp(value: float, lower: float, upper: float) -> float:
    return min(max(value, lower), upper)


def main() -> None:
    if OUTPUT_FILE.exists():
        raise FileExistsError(f"Refusing to overwrite existing dataset: {OUTPUT_FILE}")

    with SOURCE_FILE.open(newline="", encoding="utf-8") as source:
        reader = csv.DictReader(source)
        rows = list(reader)
        fieldnames = reader.fieldnames

    if not fieldnames or not rows:
        raise ValueError(f"Source dataset is empty or missing a header: {SOURCE_FILE}")

    irradiance_values = [float(row["solar_irradiance"]) for row in rows]
    power_values = [float(row["power_output"]) for row in rows]
    mean_irradiance = statistics.mean(irradiance_values)
    mean_power = statistics.mean(power_values)
    variance = statistics.mean((value - mean_irradiance) ** 2 for value in irradiance_values)
    slope = sum(
        (irradiance - mean_irradiance) * (power - mean_power)
        for irradiance, power in zip(irradiance_values, power_values)
    ) / (len(rows) * variance)
    intercept = mean_power - slope * mean_irradiance
    residuals = [
        power - (slope * irradiance + intercept)
        for irradiance, power in zip(irradiance_values, power_values)
    ]
    noise_sd = max(statistics.stdev(residuals), 1.0)

    rng = random.Random(RANDOM_SEED)
    with OUTPUT_FILE.open("w", newline="", encoding="utf-8") as output:
        writer = csv.DictWriter(output, fieldnames=fieldnames)
        writer.writeheader()

        for _ in range(ROW_COUNT):
            if rng.random() < 0.12:
                irradiance = 0.0
            else:
                daylight_fraction = rng.random()
                cloud_factor = rng.betavariate(3.0, 1.3)
                irradiance = clamp(
                    1080 * math.sin(math.pi * daylight_fraction) * cloud_factor
                    + rng.gauss(0, 22),
                    0,
                    1100,
                )

            ambient_temperature = clamp(
                rng.gauss(17 + 0.019 * irradiance, 3.8),
                8,
                42,
            )
            wind_speed = clamp(
                rng.gauss(2.1 + 0.0012 * irradiance, 0.85),
                0.1,
                9,
            )
            panel_temperature = clamp(
                ambient_temperature
                + 0.0045 * irradiance
                - 0.2 * wind_speed
                + rng.gauss(0, 1.6),
                5,
                75,
            )
            humidity = clamp(
                rng.gauss(35 + 0.022 * irradiance, 7),
                15,
                98,
            )
            power_output = clamp(
                slope * irradiance
                + intercept
                - 0.35 * max(panel_temperature - 25, 0)
                + rng.gauss(0, noise_sd),
                0,
                1100,
            )

            writer.writerow(
                {
                    "solar_irradiance": f"{irradiance:.2f}",
                    "panel_temperature": f"{panel_temperature:.2f}",
                    "ambient_temperature": f"{ambient_temperature:.2f}",
                    "humidity": f"{humidity:.2f}",
                    "wind_speed": f"{wind_speed:.2f}",
                    "power_output": f"{power_output:.2f}",
                }
            )

    print(f"Generated {ROW_COUNT:,} synthetic rows: {OUTPUT_FILE}")
    print(f"Power/irradiance calibration from original sample: slope={slope:.4f}, intercept={intercept:.2f}")


if __name__ == "__main__":
    main()
