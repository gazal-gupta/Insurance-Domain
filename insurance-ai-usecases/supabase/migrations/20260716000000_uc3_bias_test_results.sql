-- Mandatory bias-testing protocol (UC3_Fraud_Detection.docx Step 10):
-- postcode/age/gender disparate impact + score calibration, computed
-- alongside every backtest run and stored with it.

alter table fraud_backtest_runs
  add column if not exists bias_test_results jsonb;
