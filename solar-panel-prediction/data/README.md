# Dataset Folder

- `sample_solar_data.csv` is the original 20-row sample and remains unchanged.
- `sample_solar_data_100k_synthetic.csv` contains 100,000 simulated rows and is the dataset loaded by the backend.
- These rows are synthetic demonstrations, not measured experimental results. The generator is deterministic and uses seed 42; its power/irradiance trend is calibrated from the small original sample.
- Regenerate the expanded file with `python dataset/generate_synthetic_dataset.py`. The script refuses to overwrite an existing output file.
- For academic reporting as measured results, replace the configured dataset with real experimental data. Cleaned exports are written separately and do not overwrite either source CSV.
